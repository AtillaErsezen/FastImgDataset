function updateBadge(on) {
    chrome.action.setBadgeText({ text: on ? 'ON' : 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: on ? '#0a0' : '#888' });
}
const restoreBadge = () => chrome.storage.local.get('isActive', (res) => updateBadge(!!res.isActive));
chrome.runtime.onInstalled.addListener(restoreBadge);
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
    chrome.storage.session.get(key, (res) => {
        if (!res[key]) return;
        chrome.storage.session.remove(key);
        if (state.current === 'interrupted') releaseNumber(res[key].baseName, res[key].count);
    });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'downloadImage') {
        // Fetch settings AND the current counters from storage
        serial(async () => {
            const res = await chrome.storage.local.get(['folderName', 'fileName', 'counters']);

            // 1. Determine Folder Name (Manual or Search Query)
            let folder = (res.folderName && res.folderName.trim() !== '')
                ? res.folderName.trim()
                : (request.query ? request.query.toLowerCase().replace(/\s+/g, '_') : 'unsorted');

            // 2. Determine Base Filename (Manual or Search Query)
            let baseName = (res.fileName && res.fileName.trim() !== '')
                ? res.fileName.trim()
                : (request.query ? request.query.toLowerCase().replace(/\s+/g, '_') : 'image');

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
            let extension = '.jpg';
            if (!request.url.startsWith('data:')) {
                const parts = request.url.split('.');
                if (parts.length > 1) {
                    const ext = parts.pop().split(/[#?]/)[0];
                    if (ext.length <= 4) extension = '.' + ext;
                }
            }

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