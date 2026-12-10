let isActive = false;

chrome.storage.local.get(['isActive'], (res) => { isActive = !!res.isActive; });
chrome.storage.onChanged.addListener((changes) => {
    if (changes.isActive) isActive = changes.isActive.newValue;
});

function getGoogleSearchQuery() {
    // 1. The URL's q is the search the visible results came from; the box may hold a new, unsubmitted search
    const fromUrl = new URLSearchParams(window.location.search).get('q');
    if (fromUrl && fromUrl.trim()) return fromUrl.trim();
    // 2. Fallback: the search box (Google uses a textarea, most other sites an input)
    const searchInput = document.querySelector('[name="q"]');
    return searchInput && searchInput.value ? searchInput.value.trim() : '';
}

function findImageUrl(event) {
    const element = event.target;
    const img = element.tagName.toLowerCase() === 'img' ? element
        // Google lays overlays on top of results: take the image under the cursor, not any image nearby
        : document.elementsFromPoint(event.clientX, event.clientY).find(el => el.tagName.toLowerCase() === 'img');
    // An image that hasn't loaded is a 1x1 placeholder on Google: saving it would add a fake instance
    return img && img.src && img.complete && img.naturalWidth > 1 ? img.src : null;
}

document.addEventListener('contextmenu', (event) => {
    // chrome.runtime.id is gone in tabs opened before the extension was (re)loaded; leave the menu alone there
    if (!isActive || !chrome.runtime?.id) return;

    const imageUrl = findImageUrl(event);
    if (imageUrl) {
        event.preventDefault();
        event.stopPropagation();

        // Get the search query (e.g., "golden retriever")
        const searchQuery = getGoogleSearchQuery();

        chrome.runtime.sendMessage({
            action: 'downloadImage',
            url: imageUrl,
            query: searchQuery
        });
    }
}, true);