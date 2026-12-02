<div align="center">

# X Video Link

### Share the video. Not the whole post.

A lightweight Chrome extension that copies a direct video link from X's **Share** menu.

![Version 1.2.1](https://img.shields.io/badge/version-1.2.1-1d9bf0?style=flat-square)
![Chrome Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=flat-square&logo=googlechrome&logoColor=white)
![No external services](https://img.shields.io/badge/privacy-no%20external%20services-20a779?style=flat-square)

<img src="docs/preview.svg" alt="Illustrative X share menu with the Get video link option" width="820">

</div>

## What it does

Adds **Get video link** to the **Share** menu on posts with native X videos. Select it to copy a `video.twimg.com` URL and share the video without sending the link to the entire post.

| ✨ | Feature |
| --- | --- |
| 🔗 | Copies a direct link to the X video CDN. |
| 🎞️ | Prefers the highest-bitrate MP4 variant when available. |
| 💬 | Shows an animated confirmation after copying. |
| 🔒 | Processes data in the page; it is not sent to external services. |

## Installation

The extension can currently be installed as an unpacked extension:

1. Download or clone this repository.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. Select **Load unpacked** and choose the project folder.
5. Open or reload [x.com](https://x.com).

## Usage

1. Find a post with a video uploaded directly to X.
2. Open the post's **Share** menu.
3. Select **Get video link**.
4. Paste the link wherever you want to share it.

If X has not loaded the video yet, play it and try again.

## Scope and privacy

The extension works with native videos on `x.com` and `twitter.com`. It does not extract videos from external sites linked in a post. CDN links may expire, and the extension may need updates if X changes its player or internal responses.

The extension does not include analytics, accounts, server permissions, or external services. It only observes data that X already loads in the tab to find video variants.

## Project structure

```text
├── manifest.json   # Manifest V3 configuration
├── page-bridge.js  # Reads video responses loaded by X
├── content.js      # Adds the menu option and confirmation
├── icons/          # SVG source and Chrome PNG icon sizes
└── docs/
    └── preview.svg # Illustrative preview for this README
```

## Development

After changing the code, return to `chrome://extensions`, click **Reload** on the extension, and reload the X tab.

