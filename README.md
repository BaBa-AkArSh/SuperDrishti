# Super दृष्टि

Reverse Image Suite by Drishti Vision Securities. Open a picture, edit it, and search for it across several engines. Built for OSINT work with plain HTML, CSS and JavaScript.

**Live:** https://superdrishti.kumarakarsh513.workers.dev/

## Screenshots

**Main Workspace & Public URL Panel**  
![Main workspace with editor toolbar and public URL panel](Screenshot_Super%20दृष्टि.png)

**Built-in Image Editor**  
![Image loaded into the built-in editor](Screenshot_Super%20दृष्टि2.png)

**Reverse Image Search Directory**  
![Filterable directory of reverse image search tools](Screenshot_Super%20दृष्टि3.png)

## Features
- Open, drop or paste an image, or load one from a URL
- Crop, cut, copy, paste, flip, rotate and undo
- No account or API key needed to search
- Optional ImgBB key, with uploads that expire after 1 to 24 hours
- Upload history with countdowns, kept in your browser until each upload expires
- A directory of search tools, labelled by cost and API, with a filter

## How searching works
| Your situation | What happens |
|---|---|
| You pasted a public image URL | Search tools receive that URL |
| No key, Google Lens, Yandex, SauceNAO or IQDB, no usable URL yet | Your browser sends the image straight to that site |
| No key, **Create public URL** or another link-based tool | The image goes to tmpfiles.org for 3 hours |
| Your own ImgBB key | The image goes to ImgBB |

tmpfiles.org returns a preview page, so a small Cloudflare Worker (`worker.js`) reads that page and returns the direct image link. The image itself does not pass through the Worker.

## Privacy
- Images redrawn by the editor lose their EXIF data, including GPS. A URL you paste points to the original file, metadata included.
- Anyone with a public URL can see the image.
- Removing a history entry does not delete the uploaded image.
- Your ImgBB key and history are stored in your browser. Clear them on shared computers.
- Images that sites do not allow the editor to read are loaded through images.weserv.nl.
- Only search images you have the right to use.

## Run it
Open `index.html` in a modern browser. No install or build.

A local copy uses the live Worker to get direct links. If you fork the project, change the `RELAY` address in `app.js` to your own.

## Deploy
```
npx wrangler deploy
```
This needs Node.js and a Cloudflare account. `.assetsignore` keeps non-website files from being published.

## Add a search tool
In `app.js`, find `const groups=` and add one line under a group:

```
Name|Free or Paid|API note|https://site.example/search?url={u}
```

`{u}` is replaced by the image URL. Leave it out if the site only accepts uploads on its own page.

## Limitations
- Search sites and upload hosts are third-party services and can change or stop working.
- Editor images are resized to 2400 px at most.

## Credits
Built by **Akarsh** with ♥

## License
Copyright (C) 2026 BaBa-AkArSh

This project is licensed under the **GNU General Public License v3.0 (GPLv3)** — see the [LICENSE](LICENSE) file for the full text.

In short:
- **Free & Open Source only (Copyleft):** You are free to use, modify, and share this tool, **provided that** any modified version or project incorporating its code, if you distribute it, is also released as free and open-source software under **GPLv3** with its source code made available.
- **No proprietary use:** You cannot incorporate this code into closed-source or proprietary software.
- **Who can use it:** Built in the spirit of community/individual free software; under GPLv3, any user (individual or organization) who distributes or builds upon this code must follow the same GPLv3 open-source terms.
- **No warranty:** This software is provided as-is, without any warranty.
