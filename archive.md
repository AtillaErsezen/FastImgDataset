# Archive

The **complete history** of FastImgDataset (One-Click Image Downloader). This file is never trimmed: [changelog.md](changelog.md) keeps only the last 30 changes, and everything stays here. For the reasons behind changes, see [Decisions.md](Decisions.md).

## How to maintain

- Add every change at the **top** of the History section, in the same push as the code.
- Never delete or rewrite old entries. If one was wrong, add a correction entry.
- Add a row to the Releases table when `manifest.json`'s `version` changes.

---

## Project summary

| | |
|---|---|
| Name | One-Click Image Downloader (repo: `FastImgDataset`) |
| What | Chrome extension (Manifest V3) that downloads an image on right-click, sorted into a per-class folder named after the Google search query |
| Stack | Vanilla JavaScript, no build step, no dependencies; Python 3 standard library for the analysis script |
| Files | `manifest.json`, `background.js` (service worker), `content.js` (content script), `popup.html` / `popup.js` (settings), `analyze.html` / `analyze.js` (analysis page), `analyze_dataset.py` + `test_analyze_dataset.py` (analysis script), `assets/` (demo media) |
| Permissions | `downloads`, `storage` |
| Storage keys (`chrome.storage.local`) | `isActive`, `folderName`, `fileName`, `counters` |
| Output | `<Chrome downloads>/<folder>/<base>_<NNN>.<ext>` |
| License | MIT |
| Started | 2026-03-21 |

## Releases

| Version | Date | Notes |
|---|---|---|
| 1.0 | 2026-03-21 | Set in the first commit; not bumped since (see Decisions Q-007). |

## Timeline

| Phase | Dates | Commits |
|---|---|---|
| Prototype | 2026-03-21 | 1 |
| Dataset features | 2026-03-24 | 4 |
| Docs & release prep | 2026-09-20 → 2026-10-27 | 3 |
| Project docs | 2026-12-08 → 2026-12-10 | 3 |
| Toggle fixes | 2026-12-10 | 1 |
| Dataset analysis | 2026-12-10 → 2026-12-11 | 3 |
| Counter fixes | 2026-12-10 | 2 |

---

## History

### #19 · 2026-12-11 · `c1f3cd2` · Changed
**Off on first install; refresh reminder in the popup.**
- Asked for: downloader off by default on first install, and a note to refresh the page (the user had thought the downloader stopped working; the page just needed a refresh).
- Checked first: a fresh install was already off in practice (box unticked, badge `OFF`, right-click not taken over) but no value was stored.
- `background.js`: `onInstalled` stores `isActive: false` when nothing is stored, then sets the badge. A first try keyed on `reason === 'install'` switched the downloader off after every browser restart in testing, because Chrome reports `install` on each launch for `--load-extension`.
- `popup.html`: grey hint under the checkbox.
- Checked in Chromium: fresh install stores off, badge `OFF`, box unticked, right-click left alone; after turning it on and restarting, still on with badge `ON`; hint shown. The previous commit lacks the hint and the stored value. The 27-case suite and the end-to-end download/analysis test still pass.
- Decisions D-034, D-035.

### #18 · 2026-12-11 · `382d1e1` · Changed / Fixed
**Analysis without a folder picker; popup without a Save button.**
- Reported: "Couldn't open the folder: window.showDirectoryPicker is not a function"; the user asked to use the browser's download path instead, and for the Enable Downloader checkbox not to need Save Settings.
- `analyze.js` / `analyze.html`: no picker. The download folder and class folders come from the extension's own downloads (`chrome.downloads.search`, `byExtensionId`); folders are listed and files read through `file://` with `XMLHttpRequest`, then counted with the D-030 rules. **Refresh** replaces Choose/Rescan. If file access is off, the page explains how to turn it on.
- Tried first and dropped: counting from the download list's `exists` flag. In Chromium it stayed `true` for a deleted file, even after a restart.
- `background.js`: a completed download that is empty or `text/*` (an error page, which Chrome saves as `.html`) is deleted, erased from the list and its number reused (D-033).
- `popup.html` / `popup.js`: Save Settings removed; each change shows "Downloader ON · saved", "Downloader OFF · saved" or "Saved". Added `<meta charset="utf-8">`: without it the `·` showed as `Â·`.
- Checked end to end with Chromium started on a real download folder: the extension downloaded into `cat/` and `dog/` (with a repeat, an image in both classes, a data: image and an error page). Then a file was deleted, an own image and a broken file added. The page's rows, stats and problem lines equal `analyze_dataset.py` on that folder; Refresh counts a new download and ignores an unrelated folder; the error page was removed with its number reused; the file-access message shows when reading fails. The 27-case suite still passes.
- Decisions D-031 to D-033; D-025 superseded.

### #17 · 2026-12-10 · `358e66b` · Fixed / Changed
**Accuracy pass against the product goal.**
- Goal recorded at the top of `Decisions.md`: fast downloads from Google Images, quick multi-class datasets, accurate files and counts.
- `background.js`: `safeName()` / `label()` replace characters Chrome rejects (D-026); `extensionFor()` uses the data type or the path's extension, known image types only (D-027).
- `content.js`: class from the URL's `q` first, then `[name="q"]` (D-028); only loaded images wider than 1 px are downloaded (D-029).
- `analyze_dataset.py` / `analyze.js` / `analyze.html`: count by content signature, identical files once; report duplicates, broken files and images shared between classes; drop the Chrome `(1)` line (D-030). The two produce the same lines on the same files.
- Tests: `test_analyze_dataset.py` rewritten around a shared fixture (3 tests). `tests.md`: new S19–S21, E10; E4, E6, E7 now expect fixed behaviour; S18 compares every line with the script.
- Checked: 16 helper cases for names and extensions; Python unit tests; the Chromium suite; the analysis page against `analyze_dataset.py` on the shared fixture.
- Decisions D-026 to D-030; D-014 superseded; Q-004, Q-005 answered.

### #16 · 2026-12-10 · `83a79b1` · Added
**Added the Analyze Dataset button.**
- Asked for: the user expected an Analyze Dataset button in the popup; the analysis only existed as `analyze_dataset.py`.
- `popup.html` / `popup.js`: grey **Analyze Dataset** button between Save and Reset; opens `analyze.html` with `chrome.tabs.create`.
- `analyze.html` / `analyze.js`: **Choose dataset folder** (`showDirectoryPicker`), then a table of class, count, share and bar (largest first), min / max / mean / imbalance, and Chrome `(1)` duplicates. **Rescan** re-reads the folder. Cancelling the picker shows nothing; other errors show in red. Same counting rules as the Python script.
- Checked with Playwright in Chromium: the button opens the page; a cancelled picker shows no error; the Python test's fixture (in the browser's private file system, passed in as the picked folder) gives the same rows, stats and duplicates; Rescan picks up a new file. The full 21-case suite still passes.
- README "Analyze your dataset" now starts with the button; `tests.md` S18; Decisions D-025.

### #15 · 2026-12-10 · `83a79b1` · Fixed
**Fixed two bugs found by an automated run of tests.md.**
- Ran S1–S16 and E1, E2, E5, E6, E8, E9 against the unpacked extension in Playwright's Chromium, using a local test page with a `q` search box, plain images, an overlaid image and a download that stalls (for cancels).
- E5 failed: five fast right-clicks all requested `fast_001`. `background.js` now runs counter updates through one promise queue (`serial()`), including `releaseNumber()`.
- S12 failed: right-clicking text downloaded an image, because `findImageUrl` took the first `<img>` in the parent. `content.js` now uses the `<img>` under the cursor (`document.elementsFromPoint`), which still covers overlays.
- After the fix: 21/21 pass. The previous code fails S12, E5 and the overlay case.
- `tests.md`: E5 is no longer a known issue; S12 includes text next to images; new S17 for overlays.
- Decisions: D-023 (answers Q-003), D-024 (replaces D-009's parent lookup).

### #14 · 2026-12-10 · `8355710` · Fixed
**Cancelled downloads no longer skip a number.**
- Reported: right-click image (becomes 2) → cancel the download → right-click another → it became 3 instead of 2.
- Cause: the counter was raised when the download started and never lowered.
- `background.js`: each download's `{baseName, count}` is kept in `chrome.storage.session`; `downloads.onChanged` gives the number back via `releaseNumber()` when the download ends `interrupted`, if it is still the newest for that class. A download that cannot start at all gives it back at once.
- `tests.md`: new S16 (cancel → number reused) and E9 (cancelling an older download leaves a gap).
- Checked with a Playwright script in Chromium: download → cancel a stalled download → download gives `cat_001`, `cat_002`, `cat_002`; counter ends at 2. The old code gives `cat_003`. The toggle test from #12 still passes.
- Decision: D-022.

### #13 · 2026-12-10 · `fcd4843` · Added
**Added dataset analysis script.**
- Asked for: code showing each class's item count and the distribution. It had never been written; the user chose a script that scans the folder over a popup panel.
- `analyze_dataset.py <folder>`: one class per subfolder with images; counts image files only (`.jpg .jpeg .png .gif .webp .bmp .avif .tif .tiff .jfif .svg`, any case), skips hidden folders. Prints count, share and a 30-wide bar per class (largest first), then min, max, mean and the max/min imbalance ratio, and Chrome `name (1).ext` duplicates per class.
- `test_analyze_dataset.py`: 2 `unittest` cases on a temp folder. Added to `tests.md` §1.
- README: "Analyze your dataset" section with an example. `.gitignore`: `__pycache__/`.
- Decision: D-021.

### #12 · 2026-12-10 · `5c9b304` · Fixed
**Fixed the Enable Downloader toggle and settings being lost when the popup closes.**
- Reported: the toggle "doesn't work" after loading the unpacked extension in developer mode, and is not saved when the popup closes.
- `popup.html`: the "Enable Downloader" label now has `for="isActive"`; before, clicking the text did nothing.
- `popup.js`: the checkbox saves on `change`, the text fields on `input`. **Save Settings** still saves and shows "Saved successfully!". Badge code moved out.
- `background.js`: new `updateBadge()`; set on `onInstalled`, `onStartup`, and on `isActive` changes in storage.
- `content.js`: the right-click is ignored when `chrome.runtime.id` is missing (script from before an extension reload), so the menu is no longer swallowed with no download.
- README: refresh open tabs after loading or reloading; Save is no longer required.
- `tests.md`: S1/S2 no longer need Save; new S13–S15; E8 now expects the badge after restart.
- `tests.md` and `related tests.md`: added the rule "Every fix you make becomes a test in this file".
- Checked with a Playwright script that loads the unpacked extension in Chromium: label click, save on close, badge on install and on toggle, download path `golden_retriever/golden_retriever_001.png`, no download when off. The old code fails it.
- Decisions: D-018, D-019, D-020 (answer Q-001, Q-002).

### #11 · 2026-12-10 · `6fd3c98` · Docs
**Renamed `related-tests.md` → `related tests.md`.**
- Renamed at the user's request.
- Updated the link in `tests.md` (now `related%20tests.md`) and the mentions in Decisions D-017.
- Entry #10 keeps the old name, since it records what happened then.
- No code changed. Decision: D-017.

### #10 · 2026-12-10 · `ed18212` · Docs
**Added `related-tests.md`.**
- Lists the tests from `tests.md` that cover the change being worked on; all of them must pass before each push.
- Rewritten at the start of every change. The first entry covers this docs-only change (§1, §4).
- `tests.md` intro and Decisions D-017 now point to it.
- No code changed. Decision: D-017.

### #9 · 2026-12-08 · `730b8d0` · Docs
**Added project docs.**
- `Decisions.md`: 17 decisions rebuilt from the commit history and code, plus 7 open questions (badge state, counter race, name sanitization, extension detection, etc.).
- `changelog.md`: rolling list of the last 30 changes.
- `archive.md`: this file, the full history.
- `tests.md`: static checks and a manual smoke test to run before every push.
- No code changed. Decision: D-017.

### #8 · 2026-10-27 22:21 +0100 · `8120918` · Docs
**Add demo video and link it from README.**
- Added `assets/demo.mp4` (≈3.8 MB, 22 s) and `assets/demo.jpg` (poster, ≈240 KB).
- The README top shows the poster image, which links to the video on GitHub.
- Co-authored with Claude Sonnet 5.5.

### #7 · 2026-09-20 14:00 +0200 · `db11e3b` · Docs
**Update README to clarify download path and settings for Chrome.**
- The extension cannot pick an arbitrary path, only a subfolder under Chrome's download location.
- Users should turn off "Ask where to save each file" in `chrome://settings/downloads`.

### #6 · 2026-09-20 13:57 +0200 · `6fe6fe2` · Docs
**Add LICENSE and README.**
- MIT license, © 2026 Atilla Ersezen.
- README: badges, purpose, features, installation (Load unpacked), usage, how it works, permissions.

### #5 · 2026-03-24 13:50 +0100 · `38eb0f6` · Added / Changed
**Added reset counter button.**
- Replaced timestamp naming with a per-base-name counter stored in `chrome.storage.local.counters`, padded to 3 digits: `folder/base_001.jpg`.
- Popup: added a red **Reset All Counters** button; it asks for confirmation, then sets `counters: {}`. The status line shows "Counters reset to 001!".
- Fallback folder `Unsorted` → `unsorted`.
- Popup styles reworked (shared button style, save/reset colors).
- Decisions: D-012, D-013; D-011 superseded.

### #4 · 2026-03-24 13:42 +0100 · `c57d2fe` · Added
**Added manual image name setting with name_timestamp.**
- Popup: added a **Custom Filename** field ("If blank, uses Search Query + Counter").
- Background: base name = manual filename, else the sanitized query, else `image`.
- Filename = `<base>_<unix seconds><ext>`; the code comment says timestamps are "Crucial for CV datasets" for uniqueness.
- Extension parsed from the URL (≤ 4 chars after the last `.`), else `.jpg`. The old "keep the original filename from the URL" logic was dropped.
- Decisions: D-010, D-011, D-014.

### #3 · 2026-03-24 13:36 +0100 · `03cc821` · Added / Removed
**Automatic subfolder from the search query; folder name sanitization.**
- Content script: new `getGoogleSearchQuery()` reads `input[name="q"]`, falling back to the URL's `?q=`, and sends it with the download message.
- Background: folder = manual folder, else the query lowercased with whitespace → `_`, else `Unsorted`. Filename = original name from the URL path; `data:` thumbnails get `img_<ms>.jpg`.
- Removed: the `onInstalled` handler (defaults `isActive: false`, `folderName: 'QuickSaves'`, OFF badge).
- Removed: CSS `background-image` detection in `findImageUrl`.
- Popup placeholder updated for auto-folder.
- Commit message rationale: the class label is assumed to equal the search query; sanitizing makes names friendly to classification tools.
- Decisions: D-006, D-007, D-008, D-009.

### #2 · 2026-03-24 13:27 +0100 · `cb1e375` · Added / Changed
**Added custom subdirectory feature.**
- New `popup.html` / `popup.js`: **Enable Downloader** checkbox, **Download Subfolder** field, **Save Settings** button. Saving updates the ON/OFF badge.
- `manifest.json`: the action now opens the popup (`default_popup`); title changed to "Downloader Settings".
- Removed the toggle-on-icon-click handler.
- Background: files saved to `<folder>/<original filename>` (fallback `quick_save_image.jpg`). Default folder `QuickSaves` set on install.
- Decision: D-005.

### #1 · 2026-03-21 01:14 +0100 · `427279e` · Added
**Init commit.**
- `manifest.json`: MV3, name "One-Click Image Downloader", version 1.0, permissions `downloads` + `storage`, content script on `<all_urls>`, action title "Toggle Quick Downloader".
- `background.js`: on install sets `isActive: false` and the OFF badge. Clicking the icon toggles `isActive` and the badge (green ON / grey OFF). Downloads with `saveAs: false`.
- `content.js`: capture-phase `contextmenu` listener. When active, finds the image (direct `<img>`, then `<img>` in the parent for overlays, then CSS `background-image`), blocks the menu and page handlers, and messages the background.
- Decisions: D-001, D-002, D-003, D-004, D-015.
