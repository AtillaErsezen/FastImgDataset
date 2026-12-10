# One-Click Image Downloader

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

<p align="center">
  <a href="https://github.com/AtillaErsezen/FastImgDataset/blob/main/assets/demo.mp4"><img src="https://raw.githubusercontent.com/AtillaErsezen/FastImgDataset/main/assets/demo.jpg" alt="Watch the demo video" width="720"></a>
  <br><sub>▶ Click to watch the 22s demo</sub>
</p>

A Chrome extension for quickly building image classification datasets from Google Images. Toggle it on, right-click any image, and it downloads instantly — auto-sorted into a folder and numbered by your search query, no save dialog required.

## Why

Building an image dataset by hand (right-click → "Save image as" → pick a folder → rename) is slow when you need hundreds of labeled examples. This extension skips the dialog entirely: right-click an image while browsing Google Images and it's saved straight into a per-class subfolder with a sequential filename, ready to feed into a classifier.

## Features

- **One-click download** — right-click an image to save it immediately, no context menu or save dialog
- **Auto-folder naming** — subfolder defaults to your Google search query (lowercased, spaces → underscores, characters that aren't allowed in file names → underscores), so each class gets its own folder automatically. The query comes from the address bar (or the search box if the address has none), so it matches the results you see
- **Auto-file naming** — files are named `<query>_001.jpg`, `<query>_002.jpg`, etc., with the counter tracked per class. The extension comes from the image's address (`.png`, `.webp`, …), or `.jpg` when it has none
- **No placeholders** — thumbnails that haven't loaded yet are skipped (the normal menu shows), so no empty images get into the dataset
- **Manual overrides** — set a custom subfolder and/or filename from the popup when you don't want the search query used
- **Counter reset** — reset all numbering back to `001` from the popup
- **On/off toggle** — off when first installed; enable only when you want it. The badge shows ON/OFF at a glance, and your choice is kept across restarts and reloads

## Installation

1. Clone or download this repository
2. Open `chrome://extensions` in Chrome
3. Enable **Developer mode** (top right)
4. Click **Load unpacked** and select this project folder
5. Refresh any tabs that were already open. Chrome only adds the extension to pages loaded after it, so do this again after every reload of the extension

## Usage

1. Click the extension icon and check **Enable Downloader** (it starts off). If right-click doesn't download, refresh the page: the popup reminds you too
2. Optionally set a custom **Download Subfolder** or **Custom Filename**; leave either blank to auto-derive it from your search query
   Every change saves itself (the popup says "saved"), so there is no Save button; just close the popup
3. Go to [Google Images](https://images.google.com), search for a class (e.g. `golden retriever`), and right-click any result to download it instantly
4. Click **Analyze Dataset** to see how many images each class has (see below)
5. Use **Reset All Counters** in the popup to restart numbering at `001`

Downloads land in `<folder>/<filename>_<counter>.<ext>`, relative to Chrome's configured download location (`chrome://settings/downloads`) — the extension can't choose an arbitrary path, only a subfolder under that root. You can change the default download directory from browser settings. Also make sure **Ask where to save each file** is turned off there, otherwise Chrome will still prompt on every download.

## Analyze your dataset

Click **Analyze Dataset** in the popup. A page opens in a new tab and counts your dataset straight away: it finds your download folder from the images this extension saved, and reads the class folders it created there from disk, including images you added yourself. It shows each class's image count, its share with a bar, min / max / mean and the imbalance ratio. A file counts as one image only if its content really is an image, and identical files count once. It also lists duplicates, broken downloads (files named like images that aren't), and images that appear in more than one class. **Refresh** updates it after you download more. Everything is counted in your browser; nothing is uploaded.

To read the folder, the extension needs **Allow access to file URLs**, which Chrome turns on by default for extensions loaded with **Load unpacked**. If the page says it can't read the folder, turn it on in `chrome://extensions` → **Details**. Other folders in your download folder are ignored. A download that turns out to be an error page instead of an image is deleted at once and its number reused, so it never lands in the dataset.

The same report is available from the command line with `analyze_dataset.py`, which needs Python 3 and nothing else.

```bash
python3 analyze_dataset.py ~/Downloads/my_dataset
```

```
Dataset: /home/you/Downloads/my_dataset  (3 classes, 112 images)

class              count   share
golden_retriever      60   53.6%  ██████████████████████████████
cat                   40   35.7%  ████████████████████
red_apple             12   10.7%  ██████

min 12 · max 60 · mean 37.3 · imbalance (max/min) 5.0x
Duplicates (same content, counted once): 1 in cat
Not images (broken downloads, not counted): 1: red_apple/red_apple_007.jpg
Same image in more than one class: 1: cat/cat_012.jpg = red_apple/red_apple_003.jpg
```

Point it at the folder that holds your class folders. Every subfolder with at least one image counts as a class, so a folder that also holds unrelated downloads will list those too. Set Chrome's download location to a dedicated dataset folder to keep them apart. It counts the files actually on disk, so deleted images are reflected, unlike the extension's counters. Delete the broken files it lists, and decide which class a shared image belongs to.

## How it works

- `content.js` listens for right-clicks on images on any page, and when the extension is active, intercepts the default context menu and locates the clicked image's URL
- It reads the current Google search query from the search box (or the URL's `q` parameter) and messages the background script
- `background.js` resolves the folder/filename (manual settings take priority, otherwise the search query), increments a per-class counter in `chrome.storage.local`, and triggers the download via the `chrome.downloads` API
- `popup.js`/`popup.html` provide the settings UI for the on/off toggle, folder/filename overrides, counter reset, and the **Analyze Dataset** button
- `analyze.html`/`analyze.js` find the download folder from the extension's downloads and read the class folders through `file://` URLs

## Permissions

- `downloads` — to save images directly without a save dialog
- `storage` — to persist settings and per-class counters

## License

[MIT](LICENSE)
