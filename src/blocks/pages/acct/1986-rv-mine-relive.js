/* rv-mineRelive: the values the My Pickathon relive template reads, computed only while that page is open (Site Build, Dec 8 2026, code split).
   Moved unchanged from renderVals() in 0710-years-package.js, which calls this through RVX('mineRelive', C) with the core's locals in C.
   Loads with its page group (src/pages.json); until it has loaded, the page renders empty and the loader re-renders when it arrives.
   To add a local: pass it in the RVX call in 0710 and read it here. */
/* Dec 12 (design_my_pickathon, design_studio-191): mine.relive (its chips and list) was never read by the template since the Dec 3 redo, so it is gone.
   The entry stays so 0710's RVX('mineRelive') call still finds a function; Site Build may drop the call and this file together. */
(window.__pkRV = window.__pkRV || {})['mineRelive'] = function () {};
