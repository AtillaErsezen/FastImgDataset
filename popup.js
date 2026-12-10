document.addEventListener('DOMContentLoaded', () => {
    const folderInput = document.getElementById('folderName');
    const fileInput = document.getElementById('fileName');
    const activeCheckbox = document.getElementById('isActive');
    const resetBtn = document.getElementById('resetBtn');
    const statusDiv = document.getElementById('status');

    // 1. Load existing settings
    chrome.storage.local.get(['folderName', 'fileName', 'isActive'], (res) => {
        folderInput.value = res.folderName || '';
        fileInput.value = res.fileName || '';
        activeCheckbox.checked = !!res.isActive;
    });

    let statusTimer;
    const flash = (text, color) => {
        statusDiv.textContent = text;
        statusDiv.style.color = color;
        statusDiv.style.display = 'block';
        clearTimeout(statusTimer);
        statusTimer = setTimeout(() => statusDiv.style.display = 'none', 2000);
    };

    // 2. Every change saves itself, so there is no Save button (badge is set by background.js)
    const save = () => chrome.storage.local.set({
        folderName: folderInput.value.trim(),
        fileName: fileInput.value.trim(),
        isActive: activeCheckbox.checked
    });
    activeCheckbox.addEventListener('change', () => save().then(() => activeCheckbox.checked
        ? flash('Downloader ON · saved', 'green')
        : flash('Downloader OFF · saved', '#5f6368')));
    folderInput.addEventListener('input', () => save().then(() => flash('Saved', 'green')));
    fileInput.addEventListener('input', () => save().then(() => flash('Saved', 'green')));

    // The report gets a full tab: it doesn't fit the popup
    document.getElementById('analyzeBtn').addEventListener('click', () => chrome.tabs.create({ url: 'analyze.html' }));

    // 3. Reset counters logic
    resetBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to restart all image numbering at 001?")) {
            chrome.storage.local.set({ counters: {} }, () => {
                flash('Counters reset to 001!', '#dc3545');
            });
        }
    });
});