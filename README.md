# Super Drishti
A lightweight reverse image search front end with a built-in editor. Plain HTML, CSS and JavaScript: no install, build or server.

## Run
Unzip and open `index.html` in Chrome, Firefox, Edge or Safari (macOS, Linux, Windows).
For public links, paste a free key from https://api.imgbb.com/

## Features
Crop, cut, copy, paste, flip, rotate, undo, download; dark theme; ImgBB upload with expiry; search by public link.
Editing stays in your browser. Images are resized to 2400 px at most. The ImgBB key is stored in your browser only.

Search buttons upload local images to ImgBB first. Links that block editing are loaded through images.weserv.nl, which then sees the link. Tool links are not live-tested.

## Add or update a tool
Open `app.js`, find `const groups=` and add one line under a group:

    Name|Free or Paid|API note|https://site.example/search?url={u}

`{u}` is replaced by your image link. Leave it out if the site only takes uploads.
To find the pattern, search by link on the site and copy the result address.
If a dead tool works again, also delete it from the "Not working" list in `index.html`.
