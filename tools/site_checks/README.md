# Site Build deploy checks (kept here because /tmp is lost on restart)
Run from the repo root with the clone served (`python3 -m http.server 8765` for loop3 and hover; the rest start their own server through tests/lib/serve.js). Playwright: /opt/npm-tools; Chrome: /usr/bin/google-chrome.
- loop3.js: Home "Before they were big" loops by phone swipe (390) and desktop (1440); errors must be 0.
- hover.js: desktop hover plays only the hovered card.
- split_chk.js <dir>: Home to 10 pages and deep links; data keys present; errors 0.
- coldload.js <dir>: slow-phone cold load (4x CPU, 1.6 Mb/s, 150 ms); run against the clone and against the live worktree.
- wchk.js <dir>: Watch page, script errors and failed files.
- player_chk.js <dir>, snd_chk2.js <dir>: open the player through window.__pkRadio, switch YouTube/Vimeo, and check the Tap for sound button against simulated host mute reports (iPhone user agent).
- bio.js <dir> <text>: long artist bio present after the late data.
- shot648.js <dir>: phone shots of Home and the loop row.
Owner: Site Build. Site QA may fold these into tests/.
