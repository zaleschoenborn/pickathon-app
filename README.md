# Pickathon website and app

The public website for Pickathon, a music festival held every August at Pendarvis Farm in Happy Valley, Oregon.
It is one installable web app (a progressive web app): tickets, the lineup and 26 years of past lineups, artist pages,
the farm map and its neighborhoods, trip planning, and the festival's history.

- Live (prototype): https://zaleschoenborn.github.io/pickathon-app/
- Branch served: `gh-pages` (GitHub Pages serves the repository root as the site)
- No framework, no bundler at runtime: plain HTML, CSS and JavaScript, built from `src/` by a small Python script.

## Start here

| If you want to | Read |
|---|---|
| Understand how the app works | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| Know what every folder is, and who owns it | [docs/REPO_MAP.md](docs/REPO_MAP.md) |
| Change code the right way (names, blocks, branches) | [docs/CONVENTIONS.md](docs/CONVENTIONS.md) |
| Edit the page code itself | [src/README.md](src/README.md) |

## Run it locally

```sh
python3 -m http.server 8765        # from the repo root, then open http://127.0.0.1:8765/
```

The app reads `data.rt.json` and the files under `pages/`, so any static server works. The service worker caches the
site; open the page with the browser's cache disabled while you work, or bump the build number (below).

## Build, check, deploy

```sh
npm install esbuild@0.24.2 --prefix /tmp          # once; the build minifies with it (PK_ESBUILD overrides the path)
pip install tinycss2 pillow                       # once

python3 tools/site_src.py build                   # src/ -> index.html and pages/*  (minified)
python3 tools/site_src.py check                   # index.html is exactly what src/ builds
python3 tools/check_images.py                     # every picture the site names exists and is a real image
python3 tools/check_dup_photos.py                 # no photo set shows the same moment twice
node tests/run.js --quick                         # layout, errors and speed (Site QA's kit; see tests/README.md)

python3 tools/stamp_build.py NNNN                 # stamps build NNNN into src/, sw.js and version.json, rebuilds data.rt.json
git push origin HEAD:gh-pages                     # deploy (Site Build only, after the owner's OK)
```

Never edit `index.html` or `pages/*` by hand: they are build output, and `check` refuses a hand-edited one.

## How work is organized

Several people and AI-assisted work streams ("chats") build this site in parallel. Each page has one owner; shared code
(`sw.js`, the data files, sitewide styles, the core app block) belongs to Site Build, which merges branches and is the only
one that deploys. Owners are listed in [docs/REPO_MAP.md](docs/REPO_MAP.md). Planning notes and decision logs live outside
this repository (the team's shared project and Dropbox), so the repository holds code, data and assets only.
