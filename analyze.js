// Report on the dataset in the browser's download folder, with the same rules as analyze_dataset.py.
// The download folder and the class folders come from this extension's own downloads; the files are then
// read from disk through file:// URLs (unpacked extensions may read local files when "Allow access to
// file URLs" is on). A file is one instance only if its content really is an image; identical files count once.
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif', '.tif', '.tiff', '.jfif', '.svg']);
const LIST_MAX = 5; // file names shown per problem line

const $ = (id) => document.getElementById(id);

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
        || ascii(0, Math.min(h.length, 512)).toLowerCase().includes('<svg'); // SVG
}

// fetch() refuses file:// URLs, XMLHttpRequest reads them
function read(url, type) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', url);
        xhr.responseType = type;
        xhr.onload = () => (xhr.response === null ? reject(new Error('no access')) : resolve(xhr.response));
        xhr.onerror = () => reject(new Error('no access'));
        xhr.send();
    });
}

// "C:\Users\me\Downloads" or "/home/me/Downloads" → file:///…/ with each part encoded
const fileUrl = (dir) => 'file://' + (dir.startsWith('/') ? '' : '/') +
    dir.split(/[\\/]/).map(encodeURIComponent).join('/') + '/';

// Chrome lists a folder as HTML with one addRow("name", "url", isDir, …) call per entry
async function listFolder(url) {
    const html = await read(url, 'text');
    return [...html.matchAll(/addRow\("((?:[^"\\]|\\.)*)","((?:[^"\\]|\\.)*)",(\d)/g)]
        .map(([, name, href, isDir]) => ({ name: JSON.parse(`"${name}"`), href: JSON.parse(`"${href}"`), isDir: isDir === '1' }))
        .filter(e => e.name !== '.' && e.name !== '..');
}

// The download folder (newest download's) and the class folders this extension has saved into there
async function datasetFolder() {
    const items = (await chrome.downloads.search({ orderBy: ['-startTime'], limit: 0 }))
        .filter(d => d.byExtensionId === chrome.runtime.id && d.filename);
    if (!items.length) return null;
    const rootOf = (f) => f.split(/[\\/]/).slice(0, -2).join(f.includes('\\') ? '\\' : '/');
    const root = rootOf(items[0].filename);
    const classes = new Set(items.filter(d => rootOf(d.filename) === root).map(d => d.filename.split(/[\\/]/).at(-2)));
    return { root, classes: [...classes].sort() };
}

async function listImageFiles(url, prefix, out) {
    for (const e of await listFolder(url)) {
        if (e.isDir) {
            await listImageFiles(url + e.href.replace(/\/?$/, '/'), `${prefix}${e.name}/`, out);
            continue;
        }
        const dot = e.name.lastIndexOf('.');
        if (dot > 0 && IMAGE_EXTS.has(e.name.slice(dot).toLowerCase())) out.push([`${prefix}${e.name}`, url + e.href]);
    }
}

async function sha256(bytes) {
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

// { class: { count, duplicates, broken: [paths], hashes: Map(sha256 → first path) } }, like scan() in Python
async function scanClasses(root, names) {
    const top = new Map((await listFolder(fileUrl(root))).filter(e => e.isDir).map(e => [e.name, e]));
    const classes = {};
    for (const name of names) {
        if (!top.has(name) || name.startsWith('.')) continue; // folder deleted or renamed since
        const files = [];
        await listImageFiles(fileUrl(root) + top.get(name).href.replace(/\/?$/, '/'), `${name}/`, files);
        if (!files.length) continue;
        files.sort((a, b) => (a[0] < b[0] ? -1 : 1));
        const stats = { count: 0, duplicates: 0, broken: [], hashes: new Map() };
        for (const [path, url] of files) {
            const bytes = await read(url, 'arraybuffer');
            if (!isImage(new Uint8Array(bytes, 0, Math.min(bytes.byteLength, 512)))) {
                stats.broken.push(path);
                continue;
            }
            const digest = await sha256(bytes);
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

function render(classes) {
    const counted = Object.entries(classes).filter(([, s]) => s.count)
        .sort((a, b) => b[1].count - a[1].count || (a[0] < b[0] ? -1 : 1));
    const counts = counted.map(([, s]) => s.count);
    const total = counts.reduce((a, b) => a + b, 0);

    show('summary', `${counted.length} classes, ${total} images`);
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
        show('stats', 'No images in the class folders yet.');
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

async function refresh() {
    ['error', 'folder', 'table', 'stats', 'dups', 'broken', 'shared'].forEach(id => $(id).hidden = true);
    $('rows').replaceChildren();
    show('summary', 'Counting…');
    const dataset = await datasetFolder();
    if (!dataset) {
        show('summary', 'No images yet');
        show('stats', 'Turn the downloader on and right-click images on Google Images; they will be counted here.');
        return;
    }
    show('folder', `Download folder: ${dataset.root}`);
    try {
        render(await scanClasses(dataset.root, dataset.classes));
    } catch (e) {
        $('summary').hidden = true;
        show('error', "Can't read the download folder. Open chrome://extensions, click Details on this extension, " +
            'turn on "Allow access to file URLs", then click Refresh.');
    }
}

$('refreshBtn').addEventListener('click', refresh);
refresh();
