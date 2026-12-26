#!/usr/bin/env bash
# Rebuilds everything Lineup & Watch publishes: the 2027 Lineup, past summers, artist pages, timelines and the Watch data.
# Run from anywhere:  bash tools/lineup_2027_r1/build/build_all.sh      (README.md in this folder explains each step)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
export PATH="${PK_ESBUILD_BIN:-/tmp/node_modules/.bin}:$PATH"

cd "$HERE"
python3 build.py                 # 1. every page as one big file (tools/lineup_2027_r1/index.html) and the Watch data
python3 series_build_data.py     # 2. the design-build series for Watch
python3 series_reels.py          #    the photo reel for each series page (needs PK_REEL_PHOTOS and PK_REEL_FRAMES; skips itself without them)
python3 slide_lines.py           #    Copy Review's line on each slide, matched by video
python3 photo_picks.py          #    catalog photos over video frames, and the largest video frames
python3 big_pictures.py         #    positions for the pictures remade from full-size originals
cd "$REPO"
python3 "$HERE/port.py"          # 3. split that file into what the site loads: lx/s27.html, lx/y<year>.html, lx/a/<artist>.html, lx/lx.js
git checkout -- lx/arc_tl.json   #    (the Archive's own timeline file belongs to the Archive page; port.py must not change it)
python3 "$HERE/sharp27.py"         #    full-size photos on the 2027 Lineup (PK_LEAD27 = the folder of originals; without it, the files already made)
python3 "$HERE/place27.py"       # 4. 2027 promo pages and the places file
(cd "$HERE" && python3 tl_feed.py --all)   # 5. one timeline per artist (reads the artist pages made in step 3)
python3 tools/site_src.py build  # 6. index.html and pages/*.js from src/ (Site Build's tool)
python3 "$HERE/vhash_fix.py"     # 7. unlisted Vimeo links get their private hash
node "$HERE/arc_first.js"            #    Watch's first screen as its own small file, drawn by the same code (needs node)
python3 "$HERE/pack_artists.py"  # 8. artist pages and timelines into letter bundles; lx/a and lx/tl leave the published folder
python3 "$HERE/page_rooms.py"         #    room steps on the pages from the timelines, each with its year
python3 "$HERE/clean_titles.py"      # 9. no file-name tails ("_001.mp4") in the words
python3 "$HERE/rename_acts.py"         #    acts under their current name, so keep_pictures.py finds the same pages; run again at the end
# PK_NOTES_ONLY=1: a new research store or story table changes the artist pages, summers and timelines only. The Watch data depends on photo folders
# this machine may not hold (series_reels.py, stream.py), so its last committed files are put back instead of being rebuilt thinner.
if [ -n "${PK_NOTES_ONLY:-}" ]; then
  python3 "$HERE/keep_pictures.py"   # new words, the pictures and films already on the pages
  B=tools/lineup_2027_r1/build
  git checkout -- lx/arc.html lx/arc_first.json lx/watch_eps.json lx/series_reels.json lx/series_eight.json lx/arc_series.json lx/discoveries_list.json lx/discoveries_series.json lx/index.json \
    tools/lineup_2027_r1/index.html tools/lineup_2027_r1/img/reels $B/stream/epic_playlists_picks.csv $B/stream/episodes_no_picture.csv $B/stream/fullset_photo_swaps.csv \
    $B/stream/session_one_per_artist_dec23.csv $B/stream/facecrop_cache.json $B/ledger/series_reels_swaps.csv $B/roster_log.json
  node "$HERE/arc_first.js"   # the first photo each page asks for, from the pages as they now are
fi
python3 "$HERE/rename_acts.py"      # acts that go by a new name show it everywhere
python3 tools/ds_colors.py > /dev/null    # colors read from the shared tokens (Site Build)
echo "build_all: done"
