# Architecture

A single-page web app served as static files. There is no server code: everything the visitor needs is built ahead of
time and published to GitHub Pages. Ticket prices and sign-in come from the Pickathon ticketing system (the FMS, a
separate repository) over its public endpoints.

## The four layers

```
 masters (outside this repo)          build scripts                  published files               browser
 lineup, class table, photo   --->   tools/  (data pipelines)  --->  data.json -> data.rt.json --->  app reads data
 and video catalogs, history         tools/site_src.py         --->  index.html, pages/*      --->  app code + styles
                                     page tools (tools/<page>)  --->  lx/, farmmap/, pages/places --> screens drawn on demand
                                                                      sw.js, version.json      --->  offline copy, updates
```

1. **Data.** `data.json` is the full site dataset, generated from the team's master lists (lineup, classifications,
   photo and video catalogs, history). `tools/data_runtime.py` writes `data.rt.json`, the trimmed copy visitors download
   (build-only and research keys removed). Content only reaches visitors through a rebuild; nothing is read from
   WordPress at runtime.
2. **Code and styles.** `src/shell.html` is the page: the `<head>`, the HTML templates and one tag per block. Each block
   is one file in `src/blocks/` (about 180), named `NNNN-name.js|css`, where the number is its original load order.
   `tools/site_src.py build` inlines and minifies the blocks into `index.html`, and moves page-only blocks into
   `pages/<group>.js|css` (listed in `src/pages.json`).
3. **Screens drawn on demand.** Three areas are built by their own tools and loaded only when opened:
   - Year pages, the 2027 lineup and artist pages: `lx/` (fragments drawn into a shadow root so their styles cannot clash
     with the app's), built by `tools/lineup_2027_r1/build/`.
   - The Farm (map, neighborhoods, guides): `pages/places.js|css`, built by `tools/places_r1/build.py`; the map image
     pipeline is `tools/map-pipeline/` and its output `farmmap/`.
   - Other page groups (Tickets, Plan, Build, About, Get involved, year styles): `pages/<group>.*` from `src/`.
4. **Offline and updates.** `sw.js` keeps the app shell, the data and the fonts for offline use, caches photos as they
   are seen, and keeps the map pack separately. Each deploy stamps a build number into `sw.js` and `version.json`, which
   is how open copies of the app learn there is an update.

## How the app runs

- `src/blocks/0710-years-package.js` holds the core: a small component (`Component`, built on `DCLogic`) with `state`, a `renderVals()` that
  turns state into the values the templates need, and `window.__render()`, which renders the templates (`{{...}}`
  bindings, `<sc-if>`, `<sc-for>`) and morphs the result into `#root`. `setState()` always re-renders.
- Routes are entries on `state.stack` (`{r: 'tickets'}`); `src/blocks/0390-pk-route-js.js` maps them to web addresses
  such as `#/tickets` or `#/2019/artist/big-thief`.
- Feature blocks hook in by wrapping `window.__render` (to draw their own island after each render) or by reading
  `window.__pkApp.state`.
- Page groups load the first time their route opens, when a selector they serve appears, or quietly after the first
  screen has finished downloading (`src/blocks/1990-pk-pages-loader.js`).
- Photos: on phones, the data loader swaps listed photos for lighter phone copies under `pf/` (block `0705`); tablets and
  desktops get the originals. Photo crops (where the subject sits in a tall or wide frame) come from `focus*.json`.

## Speed and safety checks

| Check | Command | Guards against |
|---|---|---|
| Build matches source | `python3 tools/site_src.py check` | hand edits to built files |
| Pictures exist and are real | `python3 tools/check_images.py`, `node tools/check_images.js 8765` | broken, empty or blank photos |
| No repeated moment in a photo set | `python3 tools/check_dup_photos.py` | the same photo twice in one gallery |
| Video thumbnails | `python3 tools/check_video_thumbs.py` | clips with no poster |
| Styling cost per tap | `node tools/style_cost.js` | slow style recalculation on phones |
| Layout, errors, speed, rotation, tickets | `tests/` (Site QA's kit) | regressions at every screen size |

## Known debts (phase 2 of the cleanup)

- Source and published output share one branch; the plan is to keep source on `main` and publish a built copy, with
  photos and icons consolidated under one `assets/` folder by a script that rewrites every path.
- Some live year-page images sit under `tools/lineup_2027_r1/img/`; they move with the assets.
- Older blocks style through long ID chains and `!important`; pages are moving onto the design-system layer
  (`0005-ds-tokens.css`, `0006-ds-components.css`) one at a time, and the old rules are deleted as each page moves.
