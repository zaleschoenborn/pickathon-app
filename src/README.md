# Pickathon site: how the code is laid out

The Pickathon website and app is a single-page web app served as static files. Visitors download `index.html`,
`data.rt.json` and the files under `pages/`. **You edit `src/`, and the build makes `index.html`.** Never edit `index.html` by hand:
the next build overwrites it, and `check` refuses to deploy a hand-edited one. The whole system is described in `docs/ARCHITECTURE.md`.

## Map

```
src/
  shell.html            the page: <head>, the HTML templates ({{...}} bindings) and one tag per block, in load order
  pages.json            page groups: which blocks load only with their page, and the likely-next-page table (_next)
  blocks/
    INDEX.md            every block, when it loads and what it is (written by the build)
    start/              runs before the first screen draws (build mode, loading screen, ticket feed, small lookup lists)
    app/                the app: state and rendering, routes, shared helpers, page loader, video player, stars
    home/               Home: the only page whose code is all in the first download
    farm/               the small loader for the Farm map (the map itself is pages/places.*, from tools/places_r1)
    touchups/           small features that adjust the page after each render
    styles/             sitewide styles in load order: design tokens, the base look, then dated fixes (later files win)
    pages/<group>/      one folder per page group: Tickets, My Pickathon, Plan, Lineup and years, the Farm, Build, More...
```

Blocks are named `NNNN-name.js|css`. The number was the original load order; `shell.html` decides the real order. Everything names a
block by its file name alone (`shell.html`, `pages.json`, the tools), and `tools/blocks.py` finds the folder, so a file can move
between folders with no other edit. A tool that still writes the old flat place (`src/blocks/NAME`) is fine: the next build moves
that file into its folder.

## How the app works

`app/0710-years-package.js` is the core: one component with `state`, a `renderVals()` that turns state into the values the templates
need, and `window.__render()`, which fills the templates and morphs the result into `#root`. `setState()` always re-renders.

Each page's own values live in its own block (`pages/<group>/19NN-rv-<page>.js`). The core calls one only while that page is open,
through `RVX('<page>', { the locals it reads })`, and the block arrives with its page group. Routes are entries on `state.stack`
(`{r: 'tickets'}`); `app/0390-pk-route-js.js` maps them to web addresses (`#/tickets`, `#/2019/artist/big-thief`).

## Loading: first screen, then the likely next pages

1. **First screen.** `index.html` carries only what Home needs, plus the shared app.
2. **The page you open.** A group in `src/pages.json` loads when one of its `routes` opens, when its `when` selector appears (a sheet
   another page opens), or when the address carries its `param` (`?gift=...`).
3. **The likely next pages.** Once the first screen has stopped downloading, the loader (`app/1990-pk-pages-loader.js`) warms the groups
   listed for the current page in `_next` (Home: Tickets, then Lineup and years, then the Farm map...), then every other group. Each
   later page change warms its own list first. Code of `idle` groups runs ahead, one per quiet moment, so the first tap has nothing
   left to set up. Data-saver mode skips this.

To add page code: put the block in that page's folder and group. Check with `python3 tools/site_src_deps.py <block>` that nothing
outside the group calls it unguarded.

## Commands

```
python3 tools/site_src.py build          # src/ -> index.html + pages/<group>.* (minified; --no-min for a readable build); also writes blocks/INDEX.md
python3 tools/site_src.py check          # index.html is exactly what src/ builds
python3 tools/site_src.py test           # before a push: check, every flow and every page against the live site, first-visit speed
python3 tools/site_src.py states         # the static site modes in dist/<mode>/ (src/modes/*.json)
python3 tools/stamp_build.py NNNN        # stamp the build number (build, sw.js, version.json, data), then commit
git push origin HEAD:gh-pages            # Site Build deploys, with Zale's OK
```

Other checks: `python3 tools/check_images.py` (every picture exists), `python3 tools/check_video_thumbs.py`, `node tools/style_cost.js`,
and Site QA's kit in `tests/`.

An older tool that still writes into `index.html`: run it, then `python3 tools/site_src.py absorb` (copies each changed block back
into `src/blocks`), then `build`.

## Errors and updates (what a visitor sees)

- Data slow: a calm loading card after 1.2 s. Data fails or offline: "Couldn't load" with Try again, plus automatic retries.
- A render error keeps the last good screen (the page only changes after `renderVals()` succeeds).
- New builds never reload a page someone is reading: only before the first draw, or after 15+ minutes away (`start/0230-update-bar.js`).

## Rules that keep it clean

1. One feature, one block file, in the folder for its job; its first comment says what it is (INDEX.md shows it).
2. New page code goes in its page's group unless Home needs it on the first screen.
3. No layout timers (`setInterval` that measures or styles): use CSS, or run on render, resize or a real event.
4. New styles start with the page's own root (`#tk7 ...`, `.pl2 ...`). No `html:root:root` or `#g1#g1...` specificity chains: fix the
   rule it fights instead.
5. Photos and video posters come from Photo Catalog and the Video Ledger; the site never picks its own.
