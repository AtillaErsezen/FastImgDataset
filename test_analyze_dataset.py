import tempfile
import unittest
from pathlib import Path

from analyze_dataset import count_classes, report


class AnalyzeDatasetTest(unittest.TestCase):
    def test_counts_and_distribution(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            files = ['cat/cat_001.jpg', 'cat/cat_002.PNG', 'cat/cat_001 (1).jpg', 'cat/notes.txt',
                     'golden_retriever/golden_retriever_001.webp', 'empty/readme.md', '.hidden/x.jpg', 'loose.jpg']
            for f in files:
                (root / f).parent.mkdir(parents=True, exist_ok=True)
                (root / f).touch()

            classes = count_classes(root)
            self.assertEqual(classes, {'cat': (3, 1), 'golden_retriever': (1, 0)})

            out = report(root, classes)
            self.assertIn('(2 classes, 4 images)', out)
            self.assertIn('75.0%', out)
            self.assertIn('imbalance (max/min) 3.0x', out)
            self.assertIn('1 in cat', out)
            # biggest class first
            self.assertLess(out.index('cat '), out.index('golden_retriever '))

    def test_no_classes(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertIn('No class folders with images found.', report(d, count_classes(d)))


if __name__ == '__main__':
    unittest.main()
