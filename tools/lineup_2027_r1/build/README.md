# How the Lineup, past summers, artist pages and Watch are built

Owner: Design: Lineup and Watch. Everything here is a build script or its input. Nothing in this folder is loaded by the site.

## One command

```
bash tools/lineup_2027_r1/build/build_all.sh
```

It runs these steps in order. Each script says at its top what it reads and writes.

| Step | Script | What it makes |
|---|---|---|
| 1 | `build.py` | Every page as one big working file (`tools/lineup_2027_r1/index.html`) and the Watch data. Uses `season_page.py` (past summers) and `stream.py` (Watch). |
| 2 | `series_build_data.py` | The design-build series for Watch. |
| 3 | `port.py` | Splits the working file into what the site loads: `lx/s27.html` (2027 Lineup), `lx/y<year>.html` (past summers), `lx/a/<artist>.html` (artist pages, working files), `lx/lx.js`, `lx/lx.css`, `lx/index.json`. |
| 4 | `place27.py` | 2027 promo pages and `lx/place27.json`. |
| 5 | `tl_feed.py --all` | One timeline per artist, `lx/tl/<ART>.json` (working files). Uses `ledger/career_points.csv` from `career_points.py`. |
| 6 | `tools/site_src.py build` | Site Build's tool: `index.html` and `pages/*.js` from `src/`. |
| 7 | `vhash_fix.py` | Unlisted Vimeo links get their private hash. |
| 8 | `pack_artists.py` | Packs the artist pages and timelines into letter bundles and checks them. |

## What the site loads

- `lx/artists/<letter>.json`: every artist page whose slug starts with that letter, `{slug: html}`. Digits share `0.json`.
- `lx/timelines/<letter>.json`: every timeline, keyed by the artist's page slug.
- `lx/artist_hooks.json`: the one line under each artist's name.
- The browser reads all three through one small file, `src/blocks/lineup/0728-artist-bundles.js`:
  `pkArtist.page(slug)`, `pkArtist.timeline(slug)`, `pkArtist.hook(slug)`. No screen fetches these files itself.
- `lx/a/farm-*.html` are the Farm chat's own listing pages (`tools/places_r1/make_listing_pages.py`). They stay one file each.

Why bundles: the site may publish at most 19,800 files. One file per artist used about 2,300 of them; the bundles use 55.

## Working files (not published, not committed)

- `_work/a/` and `_work/tl/`: the single artist pages and timelines from the last build. Open one to read a page on its own.
- Source pictures (`ext/`, and `tools/lineup_2027_r1/posters`, `stills`, `art`) live in Dropbox `_catalogs/archive/site_code/dec23/files/`.
  The build needs them in place to make new picture sizes; the site only ships the pictures a page names.

## Inputs from other chats (read, never edited here)

- Class table and class path: copies of the files named by `_catalogs/master/CLASS_TABLE_CURRENT.txt` and `CLASS_PATH_CURRENT.txt` (Artist Classification).
- Research store export and then-and-now extract (Artist Classification); stories and captions (Copy Review).
- Video index, posters and embed checks in `stream/` (Video Catalog).
- `data.json` (Site Build).

## Checks before a ship

- `python3 pack_artists.py --check`: every page and timeline reads back out of the bundles unchanged.
- `python3 tools/publish/build_site.py --dry`: the published file count.
- `node tests/run.js --quick`: Site QA's kit.

## History

The dated notes inside the scripts say which ruling each rule came from (Zale's words, the mail id). Planned, not done yet:
move them to a CHANGELOG.md so the code keeps short comments about what it does.
