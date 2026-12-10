let isActive = false;

chrome.storage.local.get(['isActive'], (res) => { isActive = !!res.isActive; });
chrome.storage.onChanged.addListener((changes) => {
    if (changes.isActive) isActive = changes.isActive.newValue;
});

function getGoogleSearchQuery() {
    // 1. Try to get it from the search input box directly
    const searchInput = document.querySelector('input[name="q"]');
    if (searchInput && searchInput.value) {
        return searchInput.value.trim();
    }
    // 2. Fallback: Try to get it from the URL parameters
    const params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
}

function findImageUrl(event) {
    const element = event.target;
    if (element.tagName.toLowerCase() === 'img' && element.src) return element.src;
    // Google lays overlays on top of results: take the image under the cursor, not any image nearby
    const under = document.elementsFromPoint(event.clientX, event.clientY)
        .find(el => el.tagName.toLowerCase() === 'img' && el.src);
    return under ? under.src : null;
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