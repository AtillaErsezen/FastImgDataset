// Counts images per class folder, like analyze_dataset.py, in a folder the user picks.
// A file is one instance only if its content really is an image; identical files count once.
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif', '.tif', '.tiff', '.jfif', '.svg']);
const LIST_MAX = 5; // file names shown per problem line

const $ = (id) => document.getElementById(id);
let folder = null;

// True if the first bytes are an image signature (keep in step with analyze_dataset.py)
function isImage(h) {
    const ascii = (from, to) => String.fromCharCode(...h.slice(from, to));
    return (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff)                 // JPEG
        || ascii(0, 8) === '\x89PNG\r\n\x1a\n'                                // PNG
        || ['GIF87a', 'GIF89a'].includes(ascii(0, 6))                         // GIF
        || (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP')                // WebP
        || ascii(0, 2) === 'BM'                                               // BMP
        || (ascii(4, 8) === 'ftyp' && ['avif', 'avis'].includes(ascii(8, 12))) // AVIF
        || ['II*\x00', 'MM\x00*'].includes(ascii(0, 4))                       // TIFF
        || ascii(0, h.length).toLowerCase().includes('<svg');                // SVG
}

async function sha256(file) {
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

async function listImageFiles(dir, prefix, out) {
    for await (const [name, handle] of dir.entries()) {
        if (handle.kind === 'directory') {
            await listImageFiles(handle, `${prefix}${name}/`, out);
            continue;
        }
        const dot = name.lastIndexOf('.');
        if (dot > 0 && IMAGE_EXTS.has(name.slice(dot).toLowerCase())) out.push([`${prefix}${name}`, handle]);
    }
}

// { class: { count, duplicates, broken: [paths], hashes: Map(sha256 → first path) } }, like scan() in Python
async function scanFolder(root) {
    const classes = {};
    const dirs = [];
    for await (const [name, handle] of root.entries()) {
        if (handle.kind === 'directory' && !name.startsWith('.')) dirs.push([name, handle]);
    }
    dirs.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    for (const [name, handle] of dirs) {
        const files = [];
        await listImageFiles(handle, `${name}/`, files);
        if (!files.length) continue;
        files.sort((a, b) => (a[0] < b[0] ? -1 : 1));
        const stats = { count: 0, duplicates: 0, broken: [], hashes: new Map() };
        for (const [path, fileHandle] of files) {
            const file = await fileHandle.getFile();
            if (!isImage(new Uint8Array(await file.slice(0, 512).arrayBuffer()))) {
                stats.broken.push(path);
                continue;
            }
            const digest = await sha256(file);
            if (stats.hashes.has(digest)) {
                stats.duplicates++;
            } else {
                stats.hashes.set(digest, path);
                stats.count++;
            }
        }
        classes[name] = stats;
    }
    return classes;
}

function show(id, text) {
    $(id).textContent = text;
    $(id).hidden = false;
}

const shorten = (items) => items.slice(0, LIST_MAX).join(', ') + (items.length > LIST_MAX ? `, … ${items.length - LIST_MAX} more` : '');

function render(name, classes) {
    const counted = Object.entries(classes).filter(([, s]) => s.count)
        .sort((a, b) => b[1].count - a[1].count || (a[0] < b[0] ? -1 : 1));
    const counts = counted.map(([, s]) => s.count);
    const total = counts.reduce((a, b) => a + b, 0);
    ['table', 'stats', 'dups', 'broken', 'shared'].forEach(id => $(id).hidden = true);
    $('rows').replaceChildren();

    show('summary', `${name ? name + ': ' : ''}${counted.length} classes, ${total} images`);
    if (counted.length) {
        const biggest = Math.max(...counts);
        for (const [cls, s] of counted) {
            const row = $('rows').insertRow();
            row.insertCell().textContent = cls;
            const count = row.insertCell();
            count.className = 'num';
            count.textContent = s.count;
            const share = row.insertCell();
            share.className = 'num';
            share.textContent = (s.count / total * 100).toFixed(1) + '%';
            const barCell = row.insertCell();
            barCell.className = 'bar-cell';
            const bar = document.createElement('div');
            bar.className = 'bar';
            bar.style.width = (s.count / biggest * 100) + '%';
            barCell.append(bar);
        }
        $('table').hidden = false;
        const smallest = Math.min(...counts);
        show('stats', `min ${smallest} · max ${biggest} · mean ${(total / counts.length).toFixed(1)} · ` +
            `imbalance (max/min) ${(biggest / smallest).toFixed(1)}x`);
    } else {
        show('stats', 'No class folders with images found. Choose the folder that contains your class folders.');
    }

    const all = Object.entries(classes);
    const dups = all.filter(([, s]) => s.duplicates).map(([cls, s]) => `${s.duplicates} in ${cls}`);
    if (dups.length) show('dups', 'Duplicates (same content, counted once): ' + dups.join(', '));
    const broken = all.flatMap(([, s]) => s.broken);
    if (broken.length) show('broken', `Not images (broken downloads, not counted): ${broken.length}: ${shorten(broken)}`);
    const owners = new Map();
    for (const [, s] of all) {
        for (const [digest, path] of s.hashes) owners.set(digest, [...(owners.get(digest) || []), path]);
    }
    const shared = [...owners.values()].filter(paths => paths.length > 1).map(paths => paths.join(' = '));
    if (shared.length) show('shared', `Same image in more than one class: ${shared.length}: ${shorten(shared)}`);
}

async function scan() {
    $('error').hidden = true;
    $('summary').hidden = false;
    $('summary').textContent = 'Counting…';
    try {
        render(folder.name, await scanFolder(folder));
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
