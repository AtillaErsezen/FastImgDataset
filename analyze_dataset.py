#!/usr/bin/env python3
"""Show how many images each class folder holds and how the dataset is distributed.

Usage: python3 analyze_dataset.py <dataset folder>

The folder should hold one subfolder per class, as the extension saves them
(e.g. golden_retriever/golden_retriever_001.jpg). Only image files are counted.
"""
import re
import sys
from pathlib import Path

IMAGE_EXTS = {'.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif', '.tif', '.tiff', '.jfif', '.svg'}
# Chrome saves "name_001 (1).jpg" when the file already exists, e.g. after a counter reset
DUPLICATE = re.compile(r' \(\d+\)$')
BAR_WIDTH = 30


def count_classes(root):
    """Return {class name: (images, chrome duplicates)} for every subfolder with at least one image."""
    classes = {}
    for folder in sorted(p for p in Path(root).iterdir() if p.is_dir() and not p.name.startswith('.')):
        images = [f for f in folder.rglob('*') if f.is_file() and f.suffix.lower() in IMAGE_EXTS]
        if images:
            classes[folder.name] = (len(images), sum(bool(DUPLICATE.search(f.stem)) for f in images))
    return classes


def report(root, classes):
    total = sum(n for n, _ in classes.values())
    lines = [f'Dataset: {root}  ({len(classes)} classes, {total} images)', '']
    if not classes:
        return '\n'.join(lines + ['No class folders with images found.'])

    counts = [n for n, _ in classes.values()]
    biggest = max(counts)
    width = max(len('class'), *(len(c) for c in classes))
    lines.append(f'{"class":<{width}}  {"count":>6}  {"share":>6}')
    for name, (n, _) in sorted(classes.items(), key=lambda kv: (-kv[1][0], kv[0])):
        bar = '█' * max(1, round(n / biggest * BAR_WIDTH))
        lines.append(f'{name:<{width}}  {n:>6}  {n / total:>6.1%}  {bar}')

    lines += ['', f'min {min(counts)} · max {biggest} · mean {total / len(counts):.1f} · '
                  f'imbalance (max/min) {biggest / min(counts):.1f}x']
    dups = {name: d for name, (_, d) in classes.items() if d}
    if dups:
        lines.append('Chrome duplicates ("name (1).jpg"): ' + ', '.join(f'{d} in {name}' for name, d in dups.items()))
    return '\n'.join(lines)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__.strip())
    root = Path(sys.argv[1]).expanduser()
    if not root.is_dir():
        sys.exit(f'Not a folder: {root}')
    print(report(root, count_classes(root)))


if __name__ == '__main__':
    main()
