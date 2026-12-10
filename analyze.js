// Counts images per class folder, like analyze_dataset.py, in a folder the user picks
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif', '.tif', '.tiff', '.jfif', '.svg']);
// Chrome saves "name_001 (1).jpg" when the file already exists, e.g. after a counter reset
const DUPLICATE = / \(\d+\)$/;

const $ = (id) => document.getElementById(id);
let folder = null;

async function countImages(dir, totals) {
    for await (const [name, handle] of dir.entries()) {
        if (handle.kind === 'directory') {
            await countImages(handle, totals);
            continue;
        }
        const dot = name.lastIndexOf('.');
        if (dot > 0 && IMAGE_EXTS.has(name.slice(dot).toLowerCase())) {
            totals.images++;
            if (DUPLICATE.test(name.slice(0, dot))) totals.dups++;
        }
    }
}

// Returns { class name: { images, dups } } for every subfolder with at least one image
async function countClasses(root) {
    const classes = {};
    for await (const [name, handle] of root.entries()) {
        if (handle.kind !== 'directory' || name.startsWith('.')) continue;
        const totals = { images: 0, dups: 0 };
        await countImages(handle, totals);
        if (totals.images) classes[name] = totals;
    }
    return classes;
}

function show(id, text) {
    $(id).textContent = text;
    $(id).hidden = false;
}

function render(name, classes) {
    const entries = Object.entries(classes).sort((a, b) => b[1].images - a[1].images || a[0].localeCompare(b[0]));
    const counts = entries.map(([, c]) => c.images);
    const total = counts.reduce((a, b) => a + b, 0);
    ['table', 'stats', 'dups'].forEach(id => $(id).hidden = true);
    $('rows').replaceChildren();

    show('summary', `${name ? name + ': ' : ''}${entries.length} classes, ${total} images`);
    if (!entries.length) {
        show('stats', 'No class folders with images found. Choose the folder that contains your class folders.');
        return;
    }

    const biggest = Math.max(...counts);
    for (const [cls, c] of entries) {
        const row = $('rows').insertRow();
        row.insertCell().textContent = cls;
        const count = row.insertCell();
        count.className = 'num';
        count.textContent = c.images;
        const share = row.insertCell();
        share.className = 'num';
        share.textContent = (c.images / total * 100).toFixed(1) + '%';
        const barCell = row.insertCell();
        barCell.className = 'bar-cell';
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.width = (c.images / biggest * 100) + '%';
        barCell.append(bar);
    }
    $('table').hidden = false;

    const smallest = Math.min(...counts);
    show('stats', `min ${smallest} · max ${biggest} · mean ${(total / counts.length).toFixed(1)} · ` +
        `imbalance (max/min) ${(biggest / smallest).toFixed(1)}x`);
    const dups = entries.filter(([, c]) => c.dups).map(([cls, c]) => `${c.dups} in ${cls}`);
    if (dups.length) show('dups', 'Chrome duplicates ("name (1).jpg"): ' + dups.join(', '));
}

async function scan() {
    $('error').hidden = true;
    try {
        render(folder.name, await countClasses(folder));
    } catch (e) {
        show('error', `Couldn't read the folder: ${e.message}`);
    }
}

$('chooseBtn').addEventListener('click', async () => {
    try {
        folder = await window.showDirectoryPicker();
    } catch (e) {
        if (e.name !== 'AbortError') show('error', `Couldn't open the folder: ${e.message}`);
        return;
    }
    $('rescanBtn').hidden = false;
    await scan();
});

$('rescanBtn').addEventListener('click', scan);
