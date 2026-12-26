# Pickathon website: start here

This is the code for the Pickathon website and installable app: tickets, the 2027 lineup, 26 years of past
summers, artist pages, Watch, the Farm map and its neighborhoods, and trip planning.

This page is the map. It is written for a designer opening the project for the first time. It tells you what
each part is, who looks after it, and how a change reaches the live site. Deeper detail is linked at the end.

## The site is plain files, built ahead of time

There is no server and no framework. The site is HTML, CSS and JavaScript files. A small build script assembles
them, and Cloudflare serves the result. Tickets and sign-in are the one exception: they come from Pickathon's
ticket system (the FMS), which is a separate project.

Live address during development: https://pickathon-app.zale-235.workers.dev

## You read and edit `src/`. Everything else is made from it.

```
src/                    the source: the part people read and edit
  shell.html            the page skeleton and the HTML templates
  blocks/               the code and styles, one file per feature
    start/              runs before the first screen appears (loading screen, header buttons, the player lock)
    app/                the engine: state, drawing, addresses, shared helpers
    home/               the Home page
    farm/               the small loader for the Farm map
    styles/             sitewide styles: design tokens first, then the base look
    touchups/           small after-the-fact fixes (being folded into their pages; add nothing here)
    pages/              one folder per page group, loaded only when that page opens:
      tickets/  gift-tickets/  my-pickathon/ (and Schedule)  plan-your-trip/  lineup-artists-watch/  past-summers/
      player/ (the video player and place view)  neighborhoods/  get-involved/ (with Build with us and the brand page)  our-story/
      search-press-stories/  share-and-links/
```

Files are named `NNNN-name.js` or `.css`. The number is only a sort order left over from an earlier layout; the
name after it says what the file is. `src/blocks/INDEX.md` lists every file with one line on what it does.

## Two branches: what people write, and what visitors get

| Branch | What it holds | Who writes to it |
|---|---|---|
| `main` | Everything on this page: page code, content, pictures, tools, docs | Everyone, through a branch and Site Build's merge |
| `gh-pages` | Only the finished site: the files visitors load | Only `tools/publish/release.py`, run by Site Build after Zale's yes |

Start every change from `main`. The finished pages (`index.html` and the code files in `pages/`) are not in `main`:
run the build once after cloning and they appear on your computer.

## What is built, not written

Do not open these to understand the site, and never edit them by hand. The build overwrites them.

| Path | What it is | Made by |
|---|---|---|
| `index.html`, `pages/` | The assembled, minified site | `tools/site_src.py build`, from `src/` |
| `lx/` | Year pages, the 2027 lineup, artist pages and timelines, Watch data | `tools/lineup_2027_r1/build/` |
| `pages/places.*`, `farmmap/` | The Farm map, places and guides | `tools/places_r1/`, `tools/map-pipeline/` |
| `data.json`, `data.rt.json` | The site's content (lineups, classes, photo and video picks) | Generated from the master lists in Dropbox |
| `sw.js`, `version.json` | Offline support and the build number | Stamped on every release |

## Pictures

| Folder | What it holds |
|---|---|
| `i/` | Site photos, exported from the photo catalog |
| `m/`, `pf/`, `pp/` | Smaller copies of the same photos for phones |
| `ss/`, `reel/`, `alum/` | Video stills, reel frames, alumni photos |
| `amen/`, `ic*/`, `nb-logos/`, `fonts/` | Icons, neighborhood logos, fonts |

Only pictures the live site shows belong here. Masters, mock-ups, screenshots and drafts live in Dropbox
(`_catalogs`), never in this project.

## Who looks after what

| Area | Owner |
|---|---|
| Merging, releases, the engine, shared files, this map | Site Build |
| Sitewide look, the player, the card and shelf patterns | Design Studio |
| Home | Home design |
| Lineup, Artist, past summers, Watch, timelines (`lx/`) | Lineup & Watch design |
| The Farm, map and neighborhoods | Farm design |
| Photos and their crops | Photo Catalog |
| Videos and stills | Video Catalog |
| Tests (`tests/`) | Site QA |

One owner per file. To change something you don't own, ask its owner.

## How a change reaches the live site

1. The owner starts from `main` on a branch named `design/<page>-<change>`, editing `src/` or their page's tool.
2. They test it and send it to Site Build.
3. Site Build merges it into `main`, rebuilds, runs the checks, and gives the release a build number.
4. Zale approves the release.
5. `python3 tools/publish/release.py` makes the finished site from `main` (`tools/publish/site_manifest.json` lists what
   goes in) and Site Build publishes it to `gh-pages`. Cloudflare picks it up and the site updates in about five minutes.

## Rules for new work

1. New code goes in its page's folder, in a file named for what it is.
2. The first line of every file says what it does.
3. No new files in `touchups/`. Fix the page's own file.
4. No pictures, mock-ups or screenshots in the project unless the live site shows them.
5. New styles use the design tokens (`styles/0005-ds-tokens.css`) for color, type and spacing.

## What is still untidy, and the plan

This code grew fast. Three files are far too large to read comfortably: the player
(`pages/player/0730-one-video-player-whole.js`), the engine (`app/0710-years-package.js`) and Home
(`home/1140-pk-home2.js`). Each will be split into named parts, and the `touchups/` files folded into their
pages, one page at a time as that page's design settles. The numbered file names go away in the same pass.

## Run it on your computer

```sh
npm install --prefix /tmp esbuild@0.25.12   # once: the build needs exactly this version
python3 tools/places_r1/build.py            # once after cloning, and after editing the Farm (tools/places_r1/)
python3 tools/site_src.py build             # once after cloning, and after editing src/
python3 -m http.server 8765                 # from the project folder, then open http://127.0.0.1:8765/
python3 tools/site_src.py check             # confirm the built site matches src/
```

## Deeper reading

- `docs/ARCHITECTURE.md`: how the engine, data and page loading work
- `docs/REPO_MAP.md`: every folder and tool, in detail
- `docs/CONVENTIONS.md`: naming, styles and branch rules
- `src/README.md`: working inside `src/`
