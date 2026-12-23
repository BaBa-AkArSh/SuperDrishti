# Super Drishti
A lightweight reverse image search front end with a built-in editor. Plain HTML, CSS and JavaScript: no install, build or server.

## Screenshots

**Main Workspace & Public Link Panel**  
![Main workspace with editor toolbar and ImgBB public link panel](Screenshot_Super%20दृष्टि.png)

**Built-in Image Editor**  
![Image loaded into the built-in editor](Screenshot_Super%20दृष्टि2.png)

**Reverse Image Search Directory**  
![Filterable directory of reverse image search tools](Screenshot_Super%20दृष्टि3.png)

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

## License
Copyright (C) 2026 BaBa-AkArSh

This project is licensed under the **GNU General Public License v3.0 (GPLv3)** — see the [LICENSE](LICENSE) file for the full text.

In short:
- **Free & Open Source only (Copyleft):** You are free to use, modify, and share this tool, **provided that** any modified version or project incorporating its code is also released as free and open-source software under **GPLv3** with its source code made available.
- **No proprietary use:** You cannot incorporate this code into closed-source or proprietary software.
- **Who can use it:** Built in the spirit of community/individual free software; under GPLv3, any user (individual or organization) who distributes or builds upon this code must follow the same GPLv3 open-source terms.
- **No warranty:** This software is provided as-is, without any warranty.
