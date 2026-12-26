# Changelog
## 0.14
Split creating a URL and using it into two panels.
No-key upload to tmpfiles.org for 3 hours, with a Cloudflare Worker to get the direct link.
Direct search for Google Lens, Yandex, SauceNAO and IQDB when there is no URL.
ImgBB key is optional, with 1 to 24 hour expiry.

- this is done via claude code 
Upload history that lasts until expiry, with Copy and Clear.
Added Copy URL button and new fonts.

## 0.13
Cloudflare Worker turns tmpfiles pages into direct image links.
## 0.12
re-arrange header and footer
## 0.11
Ctrl+C in text boxes copies text again. Ctrl+V opens a new image unless an area is selected. No double uploads or stale links. Favicon.
## 0.10
Redesigned the image editor and modification buttons with inline SVG icons, rounded pill-card styling, tactile hover/active states, and tooltips. Regrouped the editor toolbar into three balanced sections: Image (Open image, Download, Clear image), Selection (Crop, Copy, Cut, Paste), and Transform & History (Flip horizontal, Flip vertical, Rotate, Undo), with distinct visual treatments for primary, export, and destructive actions.

## 0.9
Reorganised the image editor toolbar into Image, Selection, Transform, and History & export groups. Added clearer spacing, consistent button sizing, and a more distinct Download action. Existing editor action IDs and JavaScript behavior are unchanged.

## 0.8
Fixed clipboard copy/paste. Ctrl+C now copies the selected area to the clipboard; Ctrl+V pastes a copied image into the editor. Errors are shown in the status bar instead of being silently swallowed. Requires HTTPS or localhost in Firefox.
## 0.7
Centred header, background rings, toolbar under the canvas, click or drop or paste to open.
## 0.6
Softer red, original logo, "Not working" section, how to add tools.
## 0.5
Removed light theme, more contrast and red, no header line.
## 0.4
Full-width layout, more delete times, upload timer.
## 0.3
Fixed search buttons doing nothing (function name clash). Hindi in the header.
## 0.2
Full tool list, filter, auto-upload before search, link import.
## 0.1
First build: editor, ImgBB upload, search links, themes.
