# mlwithjames-redirect

GitHub Pages site for **mlwithjames.com**. Every URL forwards to the same path on
https://jamesquantai.com (for example `mlwithjames.com/projects.html` -> `jamesquantai.com/projects.html`).

- Each real page on the main site has a small page here with the same title, description and link
  preview, so it answers 200 and shared links look right.
- `404.html` catches everything else and forwards it too.
- After adding or renaming a page on the main site, run `node _build.mjs "/path/to/main site folder"`.
