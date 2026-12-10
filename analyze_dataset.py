#!/usr/bin/env python3
"""Show how many images each class folder holds and how the dataset is distributed.

Usage: python3 analyze_dataset.py <dataset folder>

The folder should hold one subfolder per class, as the extension saves them
(e.g. golden_retriever/golden_retriever_001.jpg). A file counts as one instance
only if its content really is an image; identical files count once.
"""
import hashlib
import sys
from pathlib import Path

IMAGE_EXTS = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif', '.tif', '.tiff', '.jfif', '.svg'}
BAR_WIDTH = 30
LIST_MAX = 5  # file names shown per problem line


def is_image(head):
    """True if the first bytes of a file are an image signature (keep in step with analyze.js)."""
    return (head.startswith(b'\xff\xd8\xff')                              # JPEG
            or head.startswith(b'\x89PNG\r\n\x1a\n')                      # PNG
            or head[:6] in (b'GIF87a', b'GIF89a')                         # GIF
            or (head[:4] == b'RIFF' and head[8:12] == b'WEBP')            # WebP
            or head[:2] == b'BM'                                          # BMP
            or (head[4:8] == b'ftyp' and head[8:12] in (b'avif', b'avis'))  # AVIF
            or head[:4] in (b'II*\x00', b'MM\x00*')                       # TIFF
            or b'<svg' in head.lower())                                   # SVG


def scan(root):
    """Return {class: {'count', 'duplicates', 'broken', 'hashes'}} for every subfolder holding image files.

    count: distinct real images (the instance count). duplicates: extra copies of an image already
    counted. broken: image-named files whose content is not an image. hashes: {sha256: first path}.
    """
    root = Path(root)
    classes = {}
    for folder in sorted(p for p in root.iterdir() if p.is_dir() and not p.name.startswith('.')):
        files = sorted(f for f in folder.rglob('*') if f.is_file() and f.suffix.lower() in IMAGE_EXTS)
        if not files:
            continue
        stats = {'count': 0, 'duplicates': 0, 'broken': [], 'hashes': {}}
        for f in files:
            data = f.read_bytes()
            rel = f.relative_to(root).as_posix()
            if not is_image(data[:512]):
                stats['broken'].append(rel)
                continue
            digest = hashlib.sha256(data).hexdigest()
            if digest in stats['hashes']:
                stats['duplicates'] += 1
            else:
                stats['hashes'][digest] = rel
                stats['count'] += 1
        classes[folder.name] = stats
    return classes


def shorten(items):
    return ', '.join(items[:LIST_MAX]) + (f', … {len(items) - LIST_MAX} more' if len(items) > LIST_MAX else '')


def report(root, classes):
    counted = {name: s for name, s in classes.items() if s['count']}
    total = sum(s['count'] for s in counted.values())
    lines = [f'Dataset: {root}  ({len(counted)} classes, {total} images)', '']
    if counted:
        counts = [s['count'] for s in counted.values()]
        biggest = max(counts)
        width = max(len('class'), *(len(c) for c in counted))
        lines.append(f'{"class":<{width}}  {"count":>6}  {"share":>6}')
        for name, s in sorted(counted.items(), key=lambda kv: (-kv[1]['count'], kv[0])):
            n = s['count']
            bar = '█' * max(1, round(n / biggest * BAR_WIDTH))
            lines.append(f'{name:<{width}}  {n:>6}  {n / total:>6.1%}  {bar}')
        lines += ['', f'min {min(counts)} · max {biggest} · mean {total / len(counts):.1f} · '
                      f'imbalance (max/min) {biggest / min(counts):.1f}x']
    else:
        lines.append('No class folders with images found.')

    dups = [f'{s["duplicates"]} in {name}' for name, s in classes.items() if s['duplicates']]
    if dups:
        lines.append('Duplicates (same content, counted once): ' + ', '.join(dups))
    broken = [path for s in classes.values() for path in s['broken']]
    if broken:
        lines.append(f'Not images (broken downloads, not counted): {len(broken)}: {shorten(broken)}')
    owners = {}
    for s in classes.values():
        for digest, path in s['hashes'].items():
            owners.setdefault(digest, []).append(path)
    shared = [' = '.join(paths) for paths in owners.values() if len(paths) > 1]
    if shared:
        lines.append(f'Same image in more than one class: {len(shared)}: {shorten(shared)}')
    return '\n'.join(lines)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__.strip())
    root = Path(sys.argv[1]).expanduser()
    if not root.is_dir():
        sys.exit(f'Not a folder: {root}')
    print(report(root, scan(root)))


if __name__ == '__main__':
    main()
