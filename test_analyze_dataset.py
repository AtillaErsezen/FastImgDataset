import tempfile
import unittest
from pathlib import Path

from analyze_dataset import is_image, report, scan

JPEG = b'\xff\xd8\xff\xe0'
PNG = b'\x89PNG\r\n\x1a\n'
WEBP = b'RIFF\x00\x00\x00\x00WEBPVP8 '

# The same fixture is used by the analysis page test, so both tools must agree on it
FIXTURE = {
    'cat/cat_001.jpg': JPEG + b'one',
    'cat/cat_002.PNG': PNG + b'two',
    'cat/cat_003.jpg': JPEG + b'one',          # same content as cat_001: counted once
    'cat/cat_004.jpg': b'<html>403</html>',     # saved error page: not an image
    'cat/cat_005.jpg': b'',                     # empty file: not an image
    'cat/notes.txt': b'text',
    'golden_retriever/golden_retriever_001.webp': WEBP + b'dog',
    'golden_retriever/golden_retriever_002 (1).jpg': JPEG + b'two-dog',
    'golden_retriever/golden_retriever_003.png': PNG + b'two',  # same image as cat_002, other class
    'empty/readme.md': b'',
    'broken_only/x.jpg': b'nope',              # no real images: not a class, but its file is reported
    '.hidden/x.jpg': JPEG + b'hidden',
    'loose.jpg': JPEG + b'loose',
}


def make(root, files):
    for name, data in files.items():
        path = Path(root) / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)


class AnalyzeDatasetTest(unittest.TestCase):
    def test_counts_real_unique_images(self):
        with tempfile.TemporaryDirectory() as d:
            make(d, FIXTURE)
            classes = scan(d)
            self.assertEqual({k: (v['count'], v['duplicates'], v['broken']) for k, v in classes.items()}, {
                'cat': (2, 1, ['cat/cat_004.jpg', 'cat/cat_005.jpg']),
                'golden_retriever': (3, 0, []),
                'broken_only': (0, 0, ['broken_only/x.jpg']),
            })

            out = report(d, classes)
            self.assertIn('(2 classes, 5 images)', out)
            self.assertIn('golden_retriever       3   60.0%', out)
            self.assertIn('cat                    2   40.0%', out)
            self.assertIn('min 2 · max 3 · mean 2.5 · imbalance (max/min) 1.5x', out)
            self.assertIn('Duplicates (same content, counted once): 1 in cat', out)
            self.assertIn('Not images (broken downloads, not counted): 3: broken_only/x.jpg, cat/cat_004.jpg, cat/cat_005.jpg', out)
            self.assertIn('Same image in more than one class: 1: cat/cat_002.PNG = golden_retriever/golden_retriever_003.png', out)

    def test_no_classes(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertIn('No class folders with images found.', report(d, scan(d)))

    def test_signatures(self):
        for head in (JPEG, PNG, WEBP, b'GIF89a', b'BM', b'\x00\x00\x00\x1cftypavif', b'II*\x00', b'<?xml?><SVG '):
            self.assertTrue(is_image(head), head)
        for head in (b'', b'<html>', b'RIFF\x00\x00\x00\x00WAVE', b'\x00\x00\x00\x1cftypmp42'):
            self.assertFalse(is_image(head), head)


if __name__ == '__main__':
    unittest.main()
