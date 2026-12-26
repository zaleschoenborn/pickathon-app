# Repository map

Every top-level item and every folder under `tools/`, what it is, whether the live site needs it, and who owns it.
Status words: **live** (the site loads it), **build** (a script that makes live files), **check** (a test or gate),
**legacy** (made before the Dec 6 source split; running it today could undo live work), **sketch** (a design study no page
uses). Legacy and sketch items move to the `archive` branch once their owner agrees (cleanup phase 1); nothing is deleted
from history.

Owners are the work streams listed in the team's owner table: Site Build (merge, deploy, shared code and data), the page
design owners (Home, Neighborhoods and Map, Lineup/Artist/Archive/Watch, Info and Plan your trip, Get involved and Partners,
Tickets/Schedule/My Pickathon, Shows and News), Design Studio (sitewide rules), Site QA (tests), Photo Catalog and Video
Catalog (media).

## Published site (the repository root)

| Path | Status | What it is | Owner |
|---|---|---|---|
| `index.html`, `pages/` | live (built) | The app and its per-page groups, built from `src/` | Site Build (via the build) |
| `src/` | build | The source of `index.html`: `shell.html`, one file per block in `blocks/`, `pages.json` | Site Build; page blocks by their page owner |
| `data.json` → `data.rt.json` | live | Full site data and the trimmed copy visitors download | Site Build (generated from the masters) |
| `sw.js`, `version.json`, `manifest.json`, icons | live | Service worker, build stamp, install manifest | Site Build |
| `focus.js`, `focus*.json` | live | Photo crop positions (where the subject sits) | Site Build (Photo Catalog supplies crops) |
| `lx/` | live (built) | Year pages, the 2027 lineup, artist pages, Archive/Watch screens | Lineup/Artist/Archive/Watch (built by `tools/lineup_2027_r1/build/`) |
| `farmmap/` | live (built) | The farm map tiles, icons and offline map pack | Neighborhoods and Map (`tools/map-pipeline/`) |
| `fonts/` | live | Self-hosted web fonts | Design Studio |
| `i/` | live | Site photos (catalog exports), named by catalog or slot | Photo Catalog supplies; page owners pick |
| `pf/` | live (built) | Phone-size WebP copies of photos, loaded only on phones | Site Build and Neighborhoods (`make_site_phone_copies.py`, `places_r1/make_phone_copies.py`) |
| `m/`, `ss/`, `reel/`, `alum/` | live | Medium copies, video stills, reel frames, alumni photos | Photo / Video Catalog |
| `amen/`, `ic/`, `ic2/`, `ic3/`, `nb-logos/`, `deco/`, `bev/`, `food/`, `craft/` | live | Amenity and neighborhood icons, decorations, small photo sets | Neighborhoods and Map, Design Studio |
| Root photos (`court-*.jpg`, `paddock-night.jpg`, `logo27-*.png`, `footer-logo.png`, `a1.png`, `a2.png`) | live | Photos and logos named in code before the `i/` convention | owners as above; move into `assets/` in phase 2 |
| `tests/` | check | Site QA's kit: layout, errors, speed, rotation, tickets | Site QA |
| `docs/` | docs | This map, architecture, conventions | Site Build |

## To archive (phase 1, after owner OK)

| Path | Why |
|---|---|
| `cl.png`, `fin.png`, `yp_d.png`, `yp_p.png` | Scratch screenshots; nothing references them |
| `review-shots/`, `shots/nov8/` | Old review screenshots (Site QA's current shots live on the `qa-shots` branch) |
| `photo-picks/` | Old pick lists, superseded by the photo catalog (`photo_picks_2022_2024.json` stays: the Farm build reads it) |
| `lab/` | Design lab from November; no page links to it |

Moved to Dropbox `_catalogs/archive/site_code/dec25/` on Dec 25 2026: the old splicers (`gate1`, `qa_fix_nov13`, `round3_c`,
`round3_design`), `year_pages/src_nov12`, `archive/home_full_dec10`, `MORNING_NOTES.md`, `CURATION_NOTES.md`, `stories/`, `docs/*_nov13.*`.

## tools/

| Path | Status | What it does | Owner |
|---|---|---|---|
| `publish/` | build | `release.py` makes the finished site from `main` and writes it to `gh-pages`; `build_site.py` and `site_manifest.json` choose the files | Site Build |
| `site_src.py`, `site_src_deps.py` | build | Builds `index.html` and `pages/` from `src/`; checks; dependency report | Site Build |
| `stamp_build.py` | build | Stamps a build number, rebuilds, updates `sw.js`, `version.json`, `data.rt.json` | Site Build |
| `data_runtime.py` | build | Writes `data.rt.json` from `data.json` | Site Build |
| `css_unused.py`, `css_usage_crawl.js` | build | Finds old style rules that never match (`src/css_drop.json`) | Site Build |
| `make_site_phone_copies.py`, `img_shown_crawl.js` | build | Phone copies of photos, from the largest box each photo is shown in | Site Build |
| `check_images.py`, `check_images.js`, `check_video_thumbs.py`, `check_dup_photos.py` | check | Photos exist, are real, aren't repeated in a set; videos have posters | Site Build |
| `style_cost.js`, `phone_photo_check.js`, `sheet_banner_check.js` | check | Styling cost per tap; before/after errors and photo weight; sheets above the cookie banner | Site Build |
| `class_import/`, `story_import/`, `sync_from_master.py`, `rebuild_year_ratings.py`, `rowrules.py`, `name_aliases.py` | build | Data pipelines from the classification and story masters into `data.json` | Site Build |
| `climb_ladder/`, `year_pages/`, `neighborhoods/`, `archive/`, `copy_rules/` | build | Data pipelines: poster order, year schedules, neighborhood programming, archive cards, copy rewrites | Site Build |
| `crop/` | build | Subject-crop tool for tall and wide frames | Site Build (Photo Catalog's method) |
| `launch/` | build | Switches the page head between test and live | Site Build |
| `lineup_2027_r1/` | build | Builds `lx/` (Lineup, year, artist, Archive/Watch screens); its `img/` folder holds live year-page images (moves to `assets/` in phase 2) | Lineup/Artist/Archive/Watch |
| `places_r1/`, `map-pipeline/` | build | Builds the Farm (`pages/places.*`) and the map (`farmmap/`) | Neighborhoods and Map |
| `tickets_r2/`, `tickets_r3/` | build | Tickets and checkout sources (mirrored into `src/blocks`) | Home (tickets) |
| `plan_r2/`, `about_r1/` | build | Plan your trip and About sources | Info and Plan your trip |
| `build_r1/`, `getinvolved_r1/` | build | Build with Pickathon and Get involved sources | Get involved and Partners |
| `presents/` | mixed | `build_showdown.py` (data) is live; `apply_r1.py` is a legacy splicer | Shows and News |
| `years1/` | mixed | `dedupe_bill.py`, `camp_photos.py` feed data; `splice.py` is a legacy splicer | Site Build |
| `home_css_subset.py`, `home_css_subset.js` | check | Finds which Tickets and Plan style rules Home uses and writes `src/home_css_keep.json` (see ARCHITECTURE) | Site Build |
| `home_r2/` | legacy | Old Home build; running it would revert live Home (Home now lives in `src/blocks`) | Home |
| `wayfinder/` | legacy | Splicers that pasted blocks into `index.html`; their code now lives in `src/blocks` | Site Build |
| `tablet-remap.py`, `year_art_css.py` | legacy | One-off rewrites of the old `index.html` | Site Build |
| `city_strip/`, `hood_map/`, `then_now/`, `year_ground/` | sketch | Single-page design studies | Design owners |
| `__pycache__/` | none | Python cache; ignored from now on | — |
