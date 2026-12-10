# Changelog

The **last 30 changes**, newest first. For the full history, see [archive.md](archive.md). For the reasons behind changes, see [Decisions.md](Decisions.md).

## How to maintain

1. For every change you push, add one entry at the **top** of the list below.
2. Add the same entry, with more detail if useful, to the top of [archive.md](archive.md).
3. If this file now has more than 30 entries, delete the oldest one at the bottom. It stays in `archive.md`.
4. Fill in the commit hash after committing. Use `—` until then.

Entry format:

```
### YYYY-MM-DD · `hash` · Type
Short summary. Files touched. Related decision (D-xxx), if any.
```

Types: **Added** · **Changed** · **Fixed** · **Removed** · **Docs** · **Chore**

Entries: 19 / 30

---

### 2026-12-11 · `c1f3cd2` · Changed
The downloader stores "off" on first install (a stored choice is never overwritten), and the popup reminds you to refresh the page if right-click doesn't download. `background.js`, `popup.html`, README; tests S23, S24 (D-034, D-035).

### 2026-12-11 · `382d1e1` · Changed / Fixed
Analysis page needs no folder picker: it finds the download folder from the extension's downloads and reads the class folders from disk. Popup has no Save button; each change shows it saved (and `·` displays correctly). Error-page downloads are deleted and their number reused. `analyze.html`, `analyze.js`, `popup.html`, `popup.js`, `background.js`, README; tests S2, S14, S18, S22 (D-031 to D-033).

### 2026-12-10 · `358e66b` · Fixed / Changed
Accuracy pass for the product goal: safe class names (no nested folders or failed downloads), extensions from the URL path or data type, class from the URL before the search box, unloaded placeholders skipped. Analysis counts only real, distinct images and lists duplicates, broken files and images in several classes. `background.js`, `content.js`, `analyze_dataset.py`, `analyze.js`, `analyze.html`; tests S19–S21, E4, E6, E7, E10 (D-026 to D-030).

### 2026-12-10 · `83a79b1` · Added
**Analyze Dataset** button in the popup: opens a page that counts the images per class in a folder you pick, with shares, bars, min/max/mean, imbalance and duplicates. `analyze.html`, `analyze.js`, `popup.html`, `popup.js`, README; `tests.md` S18 (D-025).

### 2026-12-10 · `83a79b1` · Fixed
Fast right-clicks no longer share a number (all were `_001`), and right-clicking text near images no longer downloads one. Found by running tests.md S1–S16 and E1–E9 in Chromium with Playwright. `background.js`, `content.js`; `tests.md` S12, S17, E5 (D-023, D-024).

### 2026-12-10 · `8355710` · Fixed
Cancelling or failing a download no longer skips a number: download 2, cancel it, and the next image is 2 again, not 3. `background.js`; `tests.md` S16, E9 (D-022).

### 2026-12-10 · `fcd4843` · Added
`analyze_dataset.py`: per-class image counts and distribution (share, bars, imbalance, Chrome duplicates) from the dataset folder. Tests in `test_analyze_dataset.py`; README section; `.gitignore` (D-021).

### 2026-12-10 · `5c9b304` · Fixed
**Enable Downloader** toggle: clicking its text now ticks the box, and all popup settings save as they change, so closing the popup keeps them. The badge is restored on install and browser start. Tabs open before a reload keep the normal right-click instead of swallowing it. `popup.html`, `popup.js`, `background.js`, `content.js`, README, `tests.md` (D-018, D-019, D-020). Added the rule "every fix you make becomes a test" to `tests.md` and `related tests.md`.

### 2026-12-10 · `6fd3c98` · Docs
Renamed `related-tests.md` → `related tests.md`; links in `tests.md` and `Decisions.md` updated (D-017).

### 2026-12-10 · `ed18212` · Docs
Added `related-tests.md`: the tests from `tests.md` that cover the current change, run before each push. Linked from `tests.md` (D-017).

### 2026-12-08 · `730b8d0` · Docs
Added `Decisions.md`, `changelog.md`, `archive.md` and `tests.md` (D-017).

### 2026-10-27 · `8120918` · Docs
Added the demo video (`assets/demo.mp4`) and poster image (`assets/demo.jpg`), linked from the top of the README (D-016).

### 2026-09-20 · `db11e3b` · Docs
README: downloads are saved relative to Chrome's download folder; turn off "Ask where to save each file" (D-003).

### 2026-09-20 · `6fe6fe2` · Docs
Added the MIT `LICENSE` and the `README.md` (features, install, usage, how it works, permissions) (D-016).

### 2026-03-24 · `38eb0f6` · Added / Changed
Files are now named with a zero-padded per-class counter (`name_001.jpg`) instead of a timestamp. Added the **Reset All Counters** button with a confirm prompt. Fallback folder renamed `Unsorted` → `unsorted`. `background.js`, `popup.html`, `popup.js` (D-012, D-013, D-011 superseded).

### 2026-03-24 · `c57d2fe` · Added
**Custom Filename** setting. Files named `<base>_<unix timestamp><ext>`; the extension is detected from the URL, defaulting to `.jpg`. `background.js`, `popup.html`, `popup.js` (D-010, D-011, D-014).

### 2026-03-24 · `03cc821` · Added / Removed
Auto subfolder from the Google search query, lowercased with spaces → `_`. Removed the `QuickSaves` default folder, the install-time defaults/badge, and CSS `background-image` detection. `background.js`, `content.js`, `popup.html` (D-006, D-007, D-008, D-009).

### 2026-03-24 · `cb1e375` · Added / Changed
Settings popup with a custom **Download Subfolder** field; the icon now opens the popup instead of toggling. Default folder `QuickSaves`. `background.js`, `manifest.json`, `popup.html`, `popup.js` (D-005).

### 2026-03-21 · `427279e` · Added
First version: MV3 extension that downloads an image on right-click with no Save As dialog. Toggle by clicking the toolbar icon (ON/OFF badge), off by default. `manifest.json`, `background.js`, `content.js` (D-001 to D-004, D-015).
