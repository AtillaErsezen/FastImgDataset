function updateBadge(on) {
    chrome.action.setBadgeText({ text: on ? 'ON' : 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: on ? '#0a0' : '#888' });
}
const restoreBadge = () => chrome.storage.local.get('isActive', (res) => updateBadge(!!res.isActive));
// Off on first install. Only when no choice is stored yet: Chrome reports "install" again for
// extensions loaded with --load-extension on every launch, and that must not switch the user's choice off
chrome.runtime.onInstalled.addListener(async () => {
    const { isActive } = await chrome.storage.local.get('isActive');
    if (isActive === undefined) await chrome.storage.local.set({ isActive: false });
    restoreBadge();
});
chrome.runtime.onStartup.addListener(restoreBadge);
chrome.storage.onChanged.addListener((changes) => {
    if (changes.isActive) updateBadge(!!changes.isActive.newValue);
});

// Counter reads and writes run one at a time, so fast right-clicks never get the same number
let counterQueue = Promise.resolve();
const serial = (fn) => (counterQueue = counterQueue.then(fn).catch(console.error));

// A cancelled or failed download gives its number back, so the next image reuses it
function releaseNumber(baseName, count) {
    serial(async () => {
        const { counters = {} } = await chrome.storage.local.get('counters');
        // Only the newest number can go back; reusing an older one would clash with files saved after it
        if (counters[baseName] === count) {
            counters[baseName] = count - 1;
            await chrome.storage.local.set({ counters });
        }
    });
}

// Session storage keeps which number each download used, since the service worker may sleep before it ends
chrome.downloads.onChanged.addListener(({ id, state }) => {
    if (!state || state.current === 'in_progress') return;
    const key = 'download_' + id;
    chrome.storage.session.get(key, async (res) => {
        if (!res[key]) return;
        chrome.storage.session.remove(key);
        if (state.current === 'interrupted') return releaseNumber(res[key].baseName, res[key].count);
        // A server can answer with an error page instead of the image: delete it so the dataset holds only images
        const [item] = await chrome.downloads.search({ id });
        if (item && (!item.fileSize || /^text\//.test(item.mime || ''))) {
            try {
                await chrome.downloads.removeFile(id);
                await chrome.downloads.erase({ id });
            } catch (e) { console.error(e); }
            releaseNumber(res[key].baseName, res[key].count);
        }
    });
});

// Chrome rejects these characters in file names, and "/" would nest folders inside a class
const safeName = (s) => s.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^[._\s]+|[._\s]+$/g, '');
// Class labels from the search query: lowercase, whitespace runs become "_"
const label = (q) => safeName(q.toLowerCase().replace(/\s+/g, '_'));

const IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'avif', 'svg', 'tif', 'tiff', 'jfif'];
// Extension from a data: URL's type or the URL path's last segment; anything else saves as .jpg
function extensionFor(url) {
    let ext = '';
    const data = url.match(/^data:image\/([\w+.-]+)/i);
    if (data) {
        ext = data[1].replace('svg+xml', 'svg');
    } else {
        try {
            const file = new URL(url).pathname.split('/').pop();
            if (file.includes('.')) ext = file.split('.').pop();
        } catch (e) { /* not a valid URL: keep .jpg */ }
    }
    ext = ext.toLowerCase();
    return IMAGE_EXTS.includes(ext) ? '.' + ext : '.jpg';
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'downloadImage') {
        // Fetch settings AND the current counters from storage
        serial(async () => {
            const res = await chrome.storage.local.get(['folderName', 'fileName', 'counters']);

            // 1. Determine Folder Name (Manual or Search Query)
            let folder = safeName(res.folderName || '') || label(request.query || '') || 'unsorted';

            // 2. Determine Base Filename (Manual or Search Query)
            let baseName = safeName(res.fileName || '') || label(request.query || '') || 'image';

            // 3. Handle Auto-Increment Counter
            let counters = res.counters || {};
            // We track counts per "baseName" so different classes have their own numbering
            let currentCount = (counters[baseName] || 0) + 1;

            // Update storage with the new count immediately
            counters[baseName] = currentCount;
            await chrome.storage.local.set({ counters: counters });

            // 4. Format the number with leading zeros (e.g., 001, 002)
            const paddedCount = String(currentCount).padStart(3, '0');

            // 5. Determine Extension
            const extension = extensionFor(request.url);

            // Final Path: folder/baseName_001.jpg
            const finalPath = `${folder}/${baseName}_${paddedCount}${extension}`;

            // shortcut: a download that fails before this callback stores its number keeps the number; track by URL if that shows up
            chrome.downloads.download({
                url: request.url,
                filename: finalPath,
                saveAs: false
            }, (downloadId) => {
                if (downloadId === undefined) return releaseNumber(baseName, currentCount);
                chrome.storage.session.set({ ['download_' + downloadId]: { baseName, count: currentCount } });
            });
        });
    }
});