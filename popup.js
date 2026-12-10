document.addEventListener('DOMContentLoaded', () => {
    const folderInput = document.getElementById('folderName');
    const fileInput = document.getElementById('fileName');
    const activeCheckbox = document.getElementById('isActive');
    const saveBtn = document.getElementById('saveBtn');
    const resetBtn = document.getElementById('resetBtn');
    const statusDiv = document.getElementById('status');

    // 1. Load existing settings
    chrome.storage.local.get(['folderName', 'fileName', 'isActive'], (res) => {
        folderInput.value = res.folderName || '';
        fileInput.value = res.fileName || '';
        activeCheckbox.checked = !!res.isActive;
    });

    // 2. Save settings: on every change, so closing the popup never loses them (badge is set by background.js)
    const save = () => chrome.storage.local.set({
        folderName: folderInput.value.trim(),
        fileName: fileInput.value.trim(),
        isActive: activeCheckbox.checked
    });
    activeCheckbox.addEventListener('change', save);
    folderInput.addEventListener('input', save);
    fileInput.addEventListener('input', save);

    saveBtn.addEventListener('click', () => {
        save().then(() => {
            statusDiv.textContent = "Saved successfully!";
            statusDiv.style.color = "green";
            statusDiv.style.display = 'block';
            setTimeout(() => statusDiv.style.display = 'none', 2000);
        });
    });

    // Analysis needs a full tab: the folder picker would close the popup
    document.getElementById('analyzeBtn').addEventListener('click', () => chrome.tabs.create({ url: 'analyze.html' }));

    // 3. Reset counters logic
    resetBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to restart all image numbering at 001?")) {
            chrome.storage.local.set({ counters: {} }, () => {
                statusDiv.textContent = "Counters reset to 001!";
                statusDiv.style.color = "#dc3545";
                statusDiv.style.display = 'block';
                setTimeout(() => statusDiv.style.display = 'none', 2000);
            });
        }
    });
});