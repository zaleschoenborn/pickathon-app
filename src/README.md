# Pickathon site: how the code is laid out

This is the source of the Pickathon website and app (a single-page web app with offline support). Visitors download `index.html`,
`data.rt.json` and the files under `pages/`. **You edit `src/`; the build makes `index.html`.** Never edit `index.html` by hand: the
next build overwrites it, and `check` refuses to deploy a hand-edited one.

## Map

| Path | What it is | Who edits it |
|---|---|---|
| `src/shell.html` | The page: `<head>`, the app's HTML templates (`<template id="tpl">`, `{{...}}` bindings) and one tag per code or style block, in load order | Site Build, page design chats for their templates |
| `src/blocks/NNNN-name.js` / `.css` / `.json` | One file per feature block (about 180). The number is the original load order; the order in `shell.html` is what counts | The owning chat (the block's first comment says which page or feature) |
| `src/pages.json` | Which blocks load only when their page opens (per-page groups) | Site Build |
| `src/blocks/1990-pk-pages-loader.js` | Loads a page group the first time its page opens, then re-renders | Site Build |
| `index.html`, `pages/*.js`, `pages/*.css` | **Built output.** Minified. Do not edit | (the build) |
| `pages/places.*` | The Farm (map and neighborhood pages); made by `tools/places_r1/build.py`, minified by the build | Design: Neighborhoods |
| `data.json` → `data.rt.json` | Site data. `data.json` is the master; `tools/data_runtime.py` writes the trimmed public copy | Data owners per CURRENT.md |
| `sw.js` | Service worker: offline copy, update rules | Site Build |
| `tools/` | Build, data and check scripts | per script header |
| `tests/` | Site QA's test kit | Site QA only |

## How the app works (one paragraph)

`src/blocks/0710-years-package.js` holds the core app: a small component (`DCLogic`) with `state`, a `renderVals()` that turns state into the
values the templates need, and `window.__render()`, which builds the templates with those values and morphs the result into `#root`.
`setState()` always calls `__render()`. Since Dec 8 2026 each non-Home page's part of `renderVals()` is its own block (`19NN-rv-<page>.js`, incl. the Neighborhood page, called through
`RVX()` only on that page) and loads with its page group; `0135-pk-shared.js` holds the few pieces Home and the router need from
page code that now loads later (see docs/ARCHITECTURE.md). Feature blocks hook in by wrapping `window.__render` (draw their own island after each render)
or by reading `window.__pkApp.state`. Routes are `state.stack` entries (`{r: 'tickets', ...}`); `src/blocks/0390-pk-route-js.js` maps them
to web addresses (`#/tickets`, `#/2019/artist/big-thief`).

## Build and deploy

```
python3 tools/site_src.py build          # src/ -> index.html + pages/<group>.* (minified; --no-min for a readable build)
python3 tools/site_src.py check          # index.html is exactly what src/ builds
python3 tools/check_images.py            # every picture the site names exists and is a real image
node tools/check_images.js 8765          # pages in a browser: no broken, empty or blank pictures (serve the repo on :8765 first)
python3 tools/check_video_thumbs.py      # every video's thumbnail exists (YouTube sizes; Vimeo needs i.vimeocdn.com allowed)
python3 tools/stamp_build.py NNNN        # stamps the build number into src/, runs the build, sw.js, version.json, data.rt.json
git push origin HEAD:gh-pages            # Site Build deploys
```

An older tool (`tools/*/build.py`, `splice.py`) that still writes a block into `index.html`: run it, then
`python3 tools/site_src.py absorb` (copies each changed block back into `src/blocks`), then `build`.
A branch that still edits `index.html`: `python3 tools/site_src.py extract --from index.html` on that branch, and `git diff src/` shows
the change in the right block file.

## Per-page groups (speed)

A group in `src/pages.json` has `routes` (opens with these pages), `when` (a selector whose appearance also loads it, such as a sheet
another page opens), `hide` (kept invisible while it loads) and `blocks`.

- **Style blocks** move rule by rule: only rules whose every selector needs one of the group's `scope` tokens leave `index.html`.
  Every other rule stays, so moving a block can never unstyle another page.
- **Code blocks** move whole. Before adding one, run `python3 tools/site_src_deps.py <block>`: nothing outside the group may call it
  unguarded, or depend on it at start-up.
- Once the first screen has finished downloading, all style groups are applied and all code groups fetched, so later taps don't wait.

## Errors and updates (what a visitor sees)

- Data slow: a calm loading card after 1.2 s. Data fails or offline: "Couldn't load" with Try again, plus automatic retries (and on reconnect).
- A render error keeps the last good screen (the DOM is only changed after `renderVals()` succeeds).
- New builds never reload a page someone is looking at: only before the first draw, or after 15+ minutes away (`0230-w-__pkBip.js`).

## Rules that keep it clean

1. One feature, one block file; its first comment says what it is, who owns it and the ruling behind it.
2. New page code goes in a page group unless Home needs it on the first screen.
3. No layout timers (`setInterval` that measures or styles): use CSS, or run on render, resize or a real event.
4. New styles start with the page's own root (`#tk7 ...`, `.pl2 ...`); no `html:root:root` or `#g1#g1...` specificity chains: fix the rule it fights instead.
5. Photos and video posters come from Photo Catalog and the Video Ledger; the site never picks its own.
