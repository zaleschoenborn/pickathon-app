/* Site mode (Zale, Dec 8): which static version of the site this file is. Read once at start; nothing switches it while the page runs.
   The values below are the live line (off-season, tickets on sale by the date). `python3 tools/site_src.py states` writes the other modes
   to dist/<mode>/index.html with the values from src/modes/<mode>.json. season: off | lineup | sched | fest. today: a fixed date or ''. */
window.__pkMode = { season: 'off', today: '', standin: '' };
