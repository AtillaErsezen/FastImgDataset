# Tests

Checks to run **before every push**. The project has no automated test suite yet (see [Decisions.md](Decisions.md) D-001), so this is a short static check plus a manual smoke test in Chrome.

List the tests that cover your current change in [related tests.md](related%20tests.md), and run them before each push.

**Every fix you make becomes a test in this file.** When you fix a bug, add a case to §2 or §3 that fails before the fix and passes after it, so the bug can't come back unnoticed.

| When you changed… | Run |
|---|---|
| Only docs (`*.md`, `assets/`) | §1 and §4 |
| Any `.js`, `.html` or `manifest.json` | §1, §2 and §4 (≈5 min) |
| Naming, counter or download logic (`background.js`) | §1, §2, §3 and §4 |
| `analyze_dataset.py` | §1 and §4 |
| `analyze.html` / `analyze.js` | §1, §2 S18 and §4 |

---

## 1. Static checks (≈10 s)

Run from the repo root. Every command must finish without errors.

```bash
for f in background.js content.js popup.js analyze.js; do node --check "$f" || exit 1; done && echo "JS syntax OK"
```

```bash
python3 -m json.tool manifest.json > /dev/null && echo "manifest.json OK"
```

```bash
python3 -m unittest -v test_analyze_dataset
```

```bash
git status --short
```

- [ ] JS syntax OK
- [ ] `manifest.json` is valid JSON
- [ ] `test_analyze_dataset` passes: counts only real images (by content), identical files once; reports duplicates, broken files and images shared between classes; shares and imbalance; skips hidden and empty folders
- [ ] `git status` shows only the files you meant to change. No `.DS_Store`, downloaded test images or secrets.
- [ ] No leftover `console.log` / `debugger` you didn't mean to ship: `grep -n "console.log\|debugger" *.js`

## 2. Smoke test in Chrome (≈5 min)

### Setup

1. Open `chrome://extensions`, turn on **Developer mode**, then **Load unpacked** this folder. If it is already loaded, click the reload ↻ icon on its card. Then refresh any tab you will test in.
2. The card must show **no "Errors" button**. Click **service worker** → Console; it should be empty.
3. In `chrome://settings/downloads`, turn **Ask where to save each file** off.
4. Open the popup, leave both text fields blank, and click **Reset All Counters** → OK.

### Cases

| # | Steps | Expected |
|---|---|---|
| S1 | Popup: untick **Enable Downloader**, close the popup. On Google Images, right-click an image. | Normal context menu shows. Nothing downloads. Badge `OFF` (grey). |
| S2 | Popup: click the words **Enable Downloader** (not the box). | Box gets ticked. "Downloader ON · saved" shows. Badge `ON` (green) straight away. |
| S3 | Search `Golden Retriever` on Google Images. Right-click 3 results, one at a time. | No menu, no dialog. Three files: `golden_retriever/golden_retriever_001.<ext>`, `_002`, `_003`. |
| S4 | Search `cat`. Right-click 1 result. | `cat/cat_001.<ext>`. Numbering is separate per class. |
| S5 | Back to `golden retriever`. Right-click 1 result. | `golden_retriever_004`: the counter continued. |
| S6 | Popup: **Download Subfolder** `pets`, **Custom Filename** blank → Save. Right-click on the `cat` search. | `pets/cat_002.<ext>` |
| S7 | Popup: **Custom Filename** `kitty` → Save. Right-click. | `pets/kitty_001.<ext>` |
| S8 | Clear both fields → Save. Open a page with no `q` (e.g. `https://en.wikipedia.org/wiki/Cat`). Right-click an image. | `unsorted/image_001.<ext>` |
| S9 | Popup: **Reset All Counters** → **Cancel**. | Nothing changes. Next `cat` download continues the count. |
| S10 | Popup: **Reset All Counters** → **OK**. | "Counters reset to 001!" (red). Next download is `_001` again; if that file exists, Chrome saves `_001 (1)`. |
| S11 | Close and reopen the popup. | The checkbox and both fields show the saved values. |
| S12 | Enabled. Right-click on text or a link (not an image), including text right next to images. | Normal context menu shows. Nothing downloads. |
| S13 | Popup: type `pets` in **Download Subfolder**, close the popup without Save, reopen it. | `pets` is still there. Clear it again. |
| S14 | Popup: untick, tick, then type a letter in **Custom Filename** (clear it after). | There is no Save button. Each change shows "Downloader OFF · saved", "Downloader ON · saved", "Saved", with a proper `·` (not `Â·`). |
| S15 | Enabled. Open a Google Images tab, reload the extension in `chrome://extensions`, go back to the tab without refreshing and right-click an image. | Normal context menu shows; nothing downloads, no error. After refreshing the tab, right-click downloads again. |
| S16 | Search `cat`, right-click 1 result (`cat_001`). Right-click a 2nd and cancel it straight away (in the download bubble, or the Save As dialog if it shows). Right-click a 3rd. | The 3rd is `cat_002`: the cancelled download gave its number back. |
| S17 | Enabled. On Google Images, right-click a result where the cursor is on the result's overlay (hover first so it shows). | The image under the cursor downloads, not a neighbouring one. |
| S18 | Popup: **Analyze Dataset**. Then add an image of your own to a class folder, put an unrelated folder with images in the download folder, download 1 more image, and click **Refresh**. | Tab opens and counts at once, no folder picker. "Download folder:" is your Chrome download location. Every line matches `python3 analyze_dataset.py <download folder>` for the class folders. After Refresh, the new download and your own image are counted; the unrelated folder is not. With **Allow access to file URLs** off, the page says to turn it on. |
| S19 | Enabled. Scroll Google Images fast and right-click a result that is still grey (not loaded). | Normal context menu shows; nothing downloads. Once it has loaded, right-click downloads it. |
| S20 | Search `tiger`. Type `lion` in the search box but don't press Enter. Right-click a result. | Saved under `tiger/`: the class comes from the search you see, not the box. |
| S21 | On a page whose address has no `q` but has a search box (e.g. a site's own search after editing the address), right-click an image. | The class comes from the search box. |
| S22 | Right-click an image whose server answers with an error page instead of the image (some sites block direct downloads; open the full-size preview first). | No `.html` file is left in the class folder, and the next image reuses the number. |
| S23 | Remove the extension in `chrome://extensions`, then **Load unpacked** it again (a first install). Open the popup; right-click an image on a refreshed page. | Box unticked, badge `OFF`, normal context menu. Turn it on, restart Chrome: still on, badge `ON`. |
| S24 | Open the popup. | Under **Enable Downloader**: "Right-click not downloading? Refresh the page. …" |

Check results in `chrome://downloads` (the full path is shown under each file) or in the download folder.

- [ ] S1–S24 pass
- [ ] Service worker console and page console have no new errors

## 3. Naming and counter edge cases

Run these when you touch naming, counters or extension detection. Rows marked **known issue** fail today on purpose and are tracked in Decisions.md. If you fix one, change its row to the new expected result and log the change.

| # | Steps | Expected today |
|---|---|---|
| E1 | Search `  red   apple  ` (extra spaces). Right-click. | `red_apple/red_apple_001`: trimmed, spaces collapsed to one `_`. |
| E2 | Search `RED Apple`. | Same folder as E1 (lowercased). |
| E3 | A `.png` or `.webp` image with a direct URL (open the full-size preview, then right-click). | Extension kept (`.png` / `.webp`). |
| E4 | A Google thumbnail: `encrypted-tbn0.gstatic.com/images?q=…`, and a `data:image/png` or `data:image/webp` one. | No extension in the URL → `.jpg`. `data:` URLs keep their type (`.png`, `.webp`). |
| E5 | Right-click 5 images as fast as possible. | Five different numbers, `_001` to `_005`. No `(1)` duplicates. |
| E6 | Search `cats/dogs`. Right-click. | One folder: `cats_dogs/cats_dogs_001.<ext>`. |
| E7 | Search `what is a "cat"?`. Right-click. | Downloads as `what_is_a__cat/what_is_a__cat_001.<ext>` (each unsafe character → `_`, trailing ones dropped). |
| E8 | Fully quit and restart Chrome with the downloader enabled. | Badge shows `ON`. Right-click download still works. |
| E9 | Right-click 2 images that download slowly, cancel the **first** after the second has started. | The gap stays (`_002` missing, next is `_004`): only the newest number can be given back without clashing with a saved file. |
| E10 | Popup: **Download Subfolder** `pets/cats`. Right-click. Then clear it. | One folder `pets_cats/`, not nested folders. |

## 4. Docs check

- [ ] Added an entry at the top of [changelog.md](changelog.md); if it now has more than 30 entries, removed the oldest. Updated the "Entries: N / 30" count.
- [ ] Added the same entry at the top of [archive.md](archive.md).
- [ ] Any product or behaviour change has an entry in [Decisions.md](Decisions.md). Any open question it answers is updated.
- [ ] README still matches the behaviour (features, usage, file naming).
- [ ] If the release changes, bumped `version` in `manifest.json` and added a row to the Releases table in `archive.md`.
- [ ] After committing: replaced `—` with the commit hash in `changelog.md` and `archive.md`.
