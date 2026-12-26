/* Site mode (Zale, Dec 8): which static version of the site this file is. Read once at start; nothing switches it while the page runs.
   The values below are the live line. `python3 tools/site_src.py states` writes the other modes to dist/<mode>/index.html with the values
   from src/modes/<mode>.json (the off-season line for Jan 5 is dist/off/). season: off | lineup | sched | fest. today: a fixed date or ''.
   Dec 11 (Zale): the live site models FULL SCHEDULE (2027 lineup and schedule out, 2026 stand-in data) on today's real date,
   so ticket prices stay on the current round (Early Bird), not the Jan 13 model date in sched.json.
   payPlan (Zale Dec 13, PAYMENT PLAN under TICKETS): false = no payment plan is offered or mentioned anywhere; true = rounds marked plans offer one.
   mineStage (Dec 26, Zale: on for test): what leads My Pickathon: bingo | lineup | schedule | past, or '' for none. Left out, it follows the season.
   bingoPrize (Dec 26, Zale: two 4-day passes, one winner): stays false until the lawyer has approved the rules; the preview (?mine=bingo) turns it on to look at.
   bingoEntry (Dec 26): the email form on a full card; stays false until entries are stored (platform-31).
   bingoApi: the address that stores entries, '' = send nothing (0965). Zale's call to fill in. */
window.__pkMode = { season: 'sched', today: '', standin: '2026', tixSeason: 'off', payPlan: true, mineStage: 'bingo', bingoPrize: false, bingoEntry: false, bingoApi: '' };
