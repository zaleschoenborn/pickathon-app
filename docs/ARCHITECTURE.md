# Architecture

A single-page web app served as static files. There is no server code: everything the visitor needs is built ahead of
time and published by Cloudflare (a static-assets Worker). The source is on `main`; `tools/publish/release.py` puts the finished site, and nothing else, on `gh-pages`, which Cloudflare serves; `tools/publish/site_manifest.json` lists what is published.
Ticket prices and sign-in come from the Pickathon ticketing system (the FMS, a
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
   is one file under `src/blocks/<folder>/` (about 190, in folders by job: start, app, home, farm, touchups, styles,
   pages/<group>; `src/blocks/INDEX.md` lists them), named `NNNN-name.js|css`, where the number is its original load order.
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

- `src/blocks/app/0710-years-package.js` holds the core: a small component (`Component`, built on `DCLogic`) with `state`, a `renderVals()` that
  turns state into the values the templates need, and `window.__render()`, which renders the templates (`{{...}}`
  bindings, `<sc-if>`, `<sc-for>`) and morphs the result into `#root`. `setState()` always re-renders.
- **Per-page values (code split, Dec 8 2026).** `renderVals()` keeps the shared setup and Home. Each other page's section lives in
  its own block, `src/blocks/pages/<group>/19NN-rv-<page>.js` (Lineup, Artist, year pages, Watch, Schedule, My Pickathon, Tickets, Build,
  Plan, Neighborhood), registered as `window.__pkRV[<page>]`. The core calls it through `RVX('<page>', { the locals it reads })` only while that
  page is open, and the block loads with its page group. Until it has loaded the page renders empty and the loader re-renders when
  it arrives. Build 5673 moved every remaining section that is guarded by its own route (Search, the Farm, Presents, Press, Stories,
  Story, info pages, About, Account, Build stories, My Pickathon's schedule-season parts); the core keeps what every page shares. The Neighborhood page (`1988-rv-hood.js`) came from two guards that shared locals, so
  `tools/rv_split/split.js` moves linked sections together as one function. Build 5658 moved four more: Home and Hoods
  (`0708-rv-home.js`) and the Home year strip (`0709-rv-home-year.js`), both always loaded and placed before the core; the Lineup
  archive cards and the Past artist ("act") values (`1981-rv-lineup-arch.js`, `1982-rv-act.js`) in the music group, which now also
  opens on the `act` route. A route a block doesn't serve gets no value for its keys (the templates read missing keys as empty).
  The script works out each section's locals from the parse and refuses code that returns, uses `this`, writes a core local or reads
  one the core reassigns later (`allowLate` lists a reviewed exception). What is left in the core is shared setup (state, helpers,
  slideshow, listen bar, partners).
- **Data (Dec 8 build 5656).** `data.rt.json` is what Home reads; `data.rt2.json` holds the late keys (`LATER` in `tools/data_runtime.py`,
  with a `_later` map of each key's empty shape) and is fetched after the load event or on the first page change.
- **Shared pieces (`0135-pk-shared.js`).** What Home, the router and the stars need before the Tickets, Plan and My Pickathon code
  has loaded: Home's summer camp card data (`pkXc`), the old info page redirects (`pkTripRedirect`), stars on things to do
  (`__pkXS`), the gift and join link a visitor arrived with (`__pkHQ0`), and a More-tab handler that loads Plan's code and then
  opens its More sheet. Everything else of those pages loads with its group.
- Routes are entries on `state.stack` (`{r: 'tickets'}`); `src/blocks/app/0390-pk-route-js.js` maps them to web addresses
  such as `#/tickets` or `#/2019/artist/big-thief`.
- Feature blocks hook in by wrapping `window.__render` (to draw their own island after each render) or by reading
  `window.__pkApp.state`.
- Page groups load the first time their route opens, when a selector they serve appears, when the address carries their
  `param`, or ahead of time (`src/blocks/app/1990-pk-pages-loader.js`). Ahead of time follows the likely-next-page table
  `_next` in `src/pages.json`: once the first screen has stopped downloading, the current page's likely next groups warm
  first (Home: Tickets, Lineup and years, the Farm map...), then the rest; each page change warms its own list. Code groups: `tickets` (Tickets,
  its six steps, checkout), `acct` (My Pickathon, Schedule; also on Tickets and Plan for sign-in), `plan` (Plan your trip,
  the More sheet and the short footer, loaded right after the first screen because every page has the footer), `music` (Lineup,
  Artist, year pages, Watch), `hood` (the Farm and neighborhood pages), `explore` (time machine, year wall, share, way-finder,
  shared by the browsing pages), `more` (Search, Stories, Press, Presents, info pages), `build`, `about`, `getinv`; style
  groups `years`, `plan-style`, `gifts`. `window.__pkPagesLoad(group, callback)` loads one on demand.
- Photos: on phones, the data loader swaps listed photos for lighter phone copies under `pf/` (block `home/0705`); tablets and
  desktops get the originals. Photo crops (where the subject sits in a tall or wide frame) come from `focus*.json`.

## Speed and safety checks

| Check | Command | Guards against |
|---|---|---|
| Everything at once, before a push | `python3 tools/site_src.py test` | any page or flow that differs from the live site; first-visit speed |
| Build matches source | `python3 tools/site_src.py check` | hand edits to built files |
| Pictures exist and are real | `python3 tools/check_images.py`, `node tools/check_images.js 8765` | broken, empty or blank photos |
| No repeated moment in a photo set | `python3 tools/check_dup_photos.py` | the same photo twice in one gallery |
| Video thumbnails | `python3 tools/check_video_thumbs.py` | clips with no poster |
| Styling cost per tap | `node tools/style_cost.js` | slow style recalculation on phones |
| Layout, errors, speed, rotation, tickets | `tests/` (Site QA's kit) | regressions at every screen size |

## Home's styles and the "Home only" files

Home draws first, so it carries only the styles it uses.

- **Home's own block** (`src/blocks/home/1130-pk-home2-css.css`, `1140-pk-home2.js`) is the one Home. The fuller Home with a farm map and an emblem row (`?fullhome=1`) was retired Dec 10, 2026. Its styles and the old script are in `tools/archive/home_full_dec10/` (README there says how to bring it back). `?wall=1` (the press wall) is still a live switch.
- **Home-only copies of two big page style files.** Tickets and Plan style mark a `lite` entry in `src/pages.json`. The build writes `pages/tickets-home.css` and `pages/plan-style-home.css` with only the rules Home uses (the list is `src/home_css_keep.json`). The full file loads when the page itself opens or when its `full_when` element appears; `full_hide` is kept invisible while it loads. **Caution:** the keep list names each rule by a fingerprint of its exact text, so even a cosmetic rewrite (hex case, spacing, `0.5` vs `.5`) in the Tickets or Plan style files drops that rule from Home's copy. After touching those files, rerun `python3 tools/home_css_subset.py` and rebuild; the build warns about unseen rules.
- **After you change Tickets or Plan style rules:** run `python3 tools/home_css_subset.py` (needs the site served on 127.0.0.1:8765 and Playwright), then rebuild. The build warns about rules it has not seen.

## Known debts (phase 2 of the cleanup)

- Source and published output share one branch; the plan is to keep source on `main` and publish a built copy, with
  photos and icons consolidated under one `assets/` folder by a script that rewrites every path.
- Some live year-page images sit under `tools/lineup_2027_r1/img/`; they move with the assets.
- Older blocks style through long ID chains and `!important`; pages are moving onto the design-system layer
  (`0005-ds-tokens.css`, `0006-ds-components.css`) one at a time, and the old rules are deleted as each page moves.
