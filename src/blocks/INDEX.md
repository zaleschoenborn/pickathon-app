# Blocks: what each file is

Written by `python3 tools/site_src.py build` (do not edit by hand). The order in `src/shell.html` is the load order; this list follows it.
"First screen" blocks are in `index.html`; the rest load with their page group (`src/pages.json`). Each line is the file's own first comment.

## start/

Runs before the first screen draws: build mode, loading screen, browser-or-app choice, ticket feed, small lookup lists.

| File | Loads | What it is |
|---|---|---|
| `start/0002-pk-mode.js` | first screen | Site mode (Zale, Dec 8): which static version of the site this file is. |
| `start/0005-page-marks.js` | first screen | Page marks (Farm for Studio, Dec 25; Zale: "do speed up idea"). |
| `start/0007-one-shelf.js` | first screen | ONE SHELF (Zale Dec 22 12:58 to 14:08; standard: photo-catalog/design_specs/shelf_standard_dec22_draft1.md). |
| `start/0003-hero-first.js` | first screen | Home's hero photos, chosen in the page head (Site Build, Dec 9: speed). |
| `start/0006-early-files.js` | first screen | Early files (Site Build, Dec 26 2026). |
| `start/0001-pk-splash.js` | first screen | Loading screen (Zale, Dec 7 15:20 and 15:5x: "make this feel like there's something going on"; wordmark with a gold line). |
| `start/0004-first-taps.js` | first screen | Taps on the instant first screen (Site Build, Dec 9; design_home-38: "Queue the tap and act on it once the app is ready. |
| `start/0008-fullpage-early.js` | first screen | Farm -405 (Zale's redraw hunt): a class on the page is written only when it changes, so timer passes at rest write nothing |
| `start/0009-tix-pill.js` | first screen | Dec 18 (Site Build; Zale 16:43-17:05, design_studio-580/-584): ONE ticket control in the header. |
| `start/0010-browser-banner-mode.js` | first screen | Nov 29 (Zale): a phone or tablet BROWSER (not the installed app) gets a menu button and a top app banner instead of the bottom tabs |
| `start/0012-app-top-buttons.js` | first screen | Installed phone app top buttons (Zale, Dec 20 00:40, ruling R001 in work/design_studio/rulings_feed.csv; Design: Sitewide Rules owns it). |
| `start/0013-sheet-motion.js` | first screen | One sheet motion for every pull-up shelf on the phone (Zale, Dec 20 12:07 and 12:11; rulings R009 and R010; owned by Design: Sitewide Rules). |
| `start/0014-entry-fold.js` | first screen | One entry card that folds (Zale Dec 20 15:30-15:37, R019; owned by Design: Sitewide Rules under R010). |
| `start/0015-one-lock.js` | first screen | ONE LOCK (Zale Dec 22 12:58 to 16:22: "it's literally every series"; standard: photo-catalog/design_specs/shelf_standard_dec22_draft1.md, sections 2 to 4). |
| `start/0016-one-lock-farm.js` | first screen | ONE LOCK, the Farm (Zale Dec 22 12:58 to 16:34; standard section 5). |
| `start/0017-one-lock-computer.js` | first screen | ONE LOCK, COMPUTER (Zale Dec 22 18:38 "Yes" to the four computer pictures; changed Dec 22 21:50: "have it in the bar below already. |
| `start/0018-cover-template.js` | first screen | COVER TEMPLATE, stage 1 (Zale Dec 23 12:15 to 13:42; checklist work/design_studio/cover_build_checklist_dec23_draft1.md; owned by Design: Sitewide Rules). |
| `start/0019-info-sheet.js` | with cover | INFO SHEET: the one info pop-up for the whole site (Zale, Dec 25 22:10 "Yes, Tickets' version everywhere"; owned by Design: Sitewide Rules). |
| `start/0023-cover-page.js` | with cover | COVER PAGE: the one shape for pages that explain (Plan your trip, Join us, About). |
| `start/0022-video-card.js` | first screen | VIDEO CARD: the one card for a video or an act inside the player (Studio's component list, Dec 25). |
| `start/0015-home-doors.js` | first screen | Home doors (Zale, Dec 20 18:12-18:20, design_studio; R022): every card on Home looks like the page it opens. |
| `start/0020-yt-no-hq720-list.js` | first screen | YouTube videos that have no large (hq720) thumbnail: the site asks for the smaller one instead (list made by tools/check_video_thumbs.py). |
| `start/0029-fms-test-switch.js` | first screen | TEST TICKET SYSTEM SWITCH (Zale, Dec 10 2026: "build it, behind a test switch"). |
| `start/0030-ticket-feed-map.js` | first screen | Maps the site's pass and option names to the ticket system's product codes and reads the live price feed (window.pkFeed). |
| `start/0040-app-no-pinch-zoom.js` | first screen | In the installed app only, the page does not pinch-zoom (a browser tab still zooms). |
| `start/0050-class-colors.js` | first screen | Colors for the three artist classes (Discovery, Legend, Deep cut): window.pkKc(kind). |
| `start/0060-phone-photo-swap.js` | first screen | On phones, photos that have a smaller phone copy (pf/) load that copy instead (list made by tools/make_site_phone_copies.py). |
| `start/0062-phone-copies.js` | first screen | Phone copies of every other oversized site photo (Site Build; the list at the end is written by tools/phone_copies_all.py). |
| `start/0190-links-and-carousels.js` | first screen | Music links open the Spotify or Apple Music app on phones, and the arrow buttons of sideways card rows turn on and off at the ends. |
| `start/0200-scrolling-class.js` | first screen | Phones and tablets: html.pk-scrolling while the page scrolls down, so the top bar can tuck away. |
| `start/0230-update-bar.js` | first screen | Service worker updates: shows "New version" when a build lands and reloads only when it is safe (never under a reader). |

## app/

The app itself: state and rendering (0710), routes and web addresses (0390), shared helpers, the page loader (1990), video player, stars.

| File | Loads | What it is |
|---|---|---|
| `app/0130-pk-ticket-settings.js` | first screen | TICKET ROUNDS: THE ONE SETTINGS BLOCK (founder ruling, Nov 11 2026). |
| `app/0135-pk-shared.js` | first screen | small pieces several pages need before their page code has loaded (Site Build, Dec 8 2026, code split). |
| `app/0390-pk-route-js.js` | first screen | every page has its own web address (Round 3 C1, Nov 12 2026). |
| `app/0600-pk-sch-plan.js` | first screen | Schedule stars (Zale, Nov 13; stars.md): saved per schedule year on the device; the plan keeps every starred set and picks a set that doesn't clash for each starred act |
| `app/0707-rv-listen.js` | first screen | rv-listen: the values the Listen bar and year tally template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3). |
| `app/0710-years-package.js` | first screen | speed (Site Build, Dec 7): one cached name key for the whole app (lower case, no leading 'the', letters and digits only); 21 copies were recomputing it per card per render |
| `app/0729-video-player-stub.js` | first screen | Video player stand-in (Site Build, Dec 9). |
| `app/0940-pk-star.js` | first screen | ONE star hook for every page (Design My Pickathon, Nov 24; spec design_specs/stars_basics_nov24_draft1.md). |
| `app/1990-pk-pages-loader.js` | first screen | per-page code and styles load when their page opens (Site Build, Dec 6 2026; Zale: "full split"). |

## home/

Home: its code, styles and phone photo list. Home is the only page whose code is all in the first download.

| File | Loads | What it is |
|---|---|---|
| `home/0705-pk-phone-photos.js` | first screen | Phone copies of the site's photos (Site Build; made by tools/make_site_phone_copies.py, do not edit by hand). |
| `home/1130-pk-home2-css.css` | first screen | Home round 2 and the Tickets button (Nov 11 2026). |
| `home/1140-pk-home2.js` | first screen | QA M1 (Nov 11): Home's poster opens on 2019 (founder spec, home_flow.md screen 2) and "Another year" walks the years by discovery strength, not at random: a Discovery climber before any other, then th |
| `home/1146-home-top-row.css` | first screen | Home's top row on phones: the 2027 logo, then one line with the dates and the place (design_home; Zale Dec 23 16:07 and 16:20, design_studio-1166 format A). |
| `home/1750-pk-brw-js.js` | first screen | Nov 29 (Zale, design_home): the app banner for phone and tablet browsers. |
| `home/1770-pk-hgt-js.js` | first screen | Phone and tablet browsers: sizes Home's first photo to the screen under the app banner. |

## farm/

The small loader for the Farm map; the map itself is pages/places.* (tools/places_r1).

| File | Loads | What it is |
|---|---|---|
| `farm/1150-pk-places-ld.css` | first screen | Keeps the page hidden for the moment the Farm map's files are loading (pages/places.*), so it never shows half-styled. |
| `farm/1160-pk-places-stub.js` | first screen | Places loads on demand (speed step 2, Nov 22 2026). |

## touchups/

Small features that adjust the page after each render (fit text, crossfades, banners, archive card labels).

| File | Loads | What it is |
|---|---|---|
| `touchups/0080-pk-tfw-js.js` | first screen | Year-tour photos: wide copies (i/tfw) on desktop, narrow (i/tf) elsewhere. |
| `touchups/0300-pk-cn-js.js` | first screen | Creative Neighborhoods links (#pk-nh-cn [data-go]) open their page inside the app. |
| `touchups/0470-pk-yg-js.js` | first screen | Year pages: picks readable text and button colors from each year's palette (contrast check). |
| `touchups/0610-pk-sch-js.js` | first screen | F2: the Schedule day/kind bar sticks just under whatever top chrome is showing (header, ticket bar), measured, never hand-set |
| `touchups/0740-thumb-bars-detect.js` | first screen | Finds black bars in video thumbnails and zooms the picture just enough to hide them. |
| `touchups/0750-yt-thumb-fallback.js` | first screen | A missing large YouTube thumbnail falls back to the smaller one; window.PKFULL tells full sets from single songs. |
| `touchups/0760-hide-broken-thumbs.js` | first screen | Removes a video card whose thumbnail is missing or a placeholder. |
| `touchups/0770-video-row-glide.js` | first screen | Video rows: point at the left or right edge and the row glides that way; the middle holds still. |
| `touchups/0810-fit-kicker-lines.js` | first screen | Desktop: shrinks the small label row on archive cards until it fits on one line. |
| `touchups/0830-year-reel-tap.js` | first screen | Year reel: a tap anywhere on the photo plays the clip that is showing. |
| `touchups/0840-archive-cards.js` | first screen | Archive cards: the corner already shows the first year, so the pill just says Watch; it adds a year only when the clip is from a different year. |
| `touchups/0980-pk-fit2.js` | first screen | pk-fit2 |
| `touchups/1010-pk-fit3.js` | first screen | pk-fit3 |
| `touchups/1020-pk-kg.js` | first screen | pk-kg |
| `touchups/1030-pk-hr-js.js` | first screen | js |
| `touchups/1380-pk-ovl-js.js` | first screen | Marks the page while a full-screen panel is open, so the page behind it stops scrolling. |
| `touchups/1470-pk-act-play.js` | first screen | Nov 10: the big photo on an artist page is a small reel: the photo, then a still from each of the act's clips with where it was filmed (neighborhood seal), the year and the song. |
| `touchups/1560-pk-g1-js.js` | first screen | Gate 1 fixes (Nov 12 2026): small DOM touch-ups the templates can't express. |
| `touchups/1580-pk-y1-js.js` | first screen | Years package (Nov 12 2026): DOM touch-ups the templates can't express. |
| `touchups/1670-pk-xfade.js` | first screen | Zale, Nov 19. |
| `touchups/1690-scroll-hint.js` | first screen | body.pk-pv-scrolled once the page has scrolled, so the preview controls step out of the way. |
| `touchups/1780-design-studio.js` | first screen | Dec 6 design_studio-128: page tint classes on body instead of body:has() (speed). |

## styles/

Sitewide styles in load order: design tokens first, then the base look, then dated fixes. Later files win.

| File | Loads | What it is |
|---|---|---|
| `styles/0005-ds-tokens.css` | first screen | Design system TOKENS (Design: Sitewide Rules, Dec 6 2026; site_build-62). |
| `styles/0006-ds-components.css` | first screen | Design system COMPONENTS (Design: Sitewide Rules, Dec 6 2026; site_build-62). |
| `styles/0024-cover-page.css` | with cover | COVER PAGE (0023-cover-page.js). |
| `styles/0070-pk-rsp-css.css` | first screen | Zale Nov 21: Summer camp opens on Music; a small gold label names the places above the strip |
| `styles/0090-pk-tf-css.css` | first screen | Year-tour photos: the act name over the photo is kept for screen readers only. |
| `styles/0100-pk-as-intro-css.css` | first screen | Artist story: an empty heading is hidden and the first paragraph reads a little larger. |
| `styles/0110-pp-r1.css` | first screen | Presents page, round 1 (Nov 15 2026): picks as photo cards, compact weekly list, dark card family, shared buttons |
| `styles/0120-pk-ah-stg-fix.css` | first screen | Nov 15: the stage chip on the artist hero sat on top of the "Pickathon YYYY · Stage" line (which already names the stage) and showed a broken icon for older stages |
| `styles/0140-pk-bs.css` | first screen | Build stories page (pkbs): hero, sections and cards. |
| `styles/0150-pk-bk3.css` | first screen | pk-bk3 |
| `styles/0160-pk-bk2.css` | first screen | pk-bk2 |
| `styles/0170-root.css` | first screen | The base look of the whole site: colors, type, header, tabs, cards and most page sections (the original stylesheet). |
| `styles/0180-pk-yhero.css` | first screen | Second base layer: links, tap behavior, year heroes and many page sections; later fixes build on it. |
| `styles/0240-pk-btns.css` | first screen | Round 3.5 (Design #7): year-page tab labels are ink on paper ("MUSIC" was cream on cream); the chosen tab keeps its gold underline |
| `styles/0250-pk-noPill.css` | first screen | Nov 8 (Zale): the gold "Watch from Pickathon" pill is retired sitewide; videos carry a round play ring instead |
| `styles/0260-pk-nh.css` | first screen | Nov 8 2026, design_studio-21 / home_flow.md: Home as one flow (hero with the season, three swipe rows, one quote, facts, closing) |
| `styles/0270-pk-btn-nov14.css` | first screen | Speed (Design: Home for Site Build, Dec 6): each selector list below was one :is(...) rule; split so the browser can skip non-matching elements by class. |
| `styles/0280-pk-hit-css.css` | first screen | Bigger tap areas for small text links (time machine, inline links, "go" links). |
| `styles/0290-pk-peek-css.css` | first screen | Nov 10: Before they were big: cards snap to center, so the row opens with a card peeking on both sides |
| `styles/0310-pk-cn-css.css` | first screen | Creative Neighborhoods block on Home (home_flow.md section 4) |
| `styles/0320-pk-cl-css.css` | first screen | pk-climb v2: the vertical ladder (home_flow.md section 5, Nov 9) |
| `styles/0330-pk3-css.css` | first screen | Home poster v3 (Zale, Nov 13): the locked card. |
| `styles/0340-pk-hm-css.css` | first screen | Neighborhood page: "Where it is" map (Zale, Nov 9 08:30: a way to move between neighborhoods from the map on each neighborhood page). |
| `styles/0360-pk-navfix.css` | first screen | Zale, Nov 9 08:30: the floating Listen note was dark on dark; the phone back button sat in a crude box against the logo |
| `styles/0370-pk-sx-css.css` | first screen | Every set an act played, every year, from the master schedule (Zale, Nov 9 08:03) |
| `styles/0400-pk-tm-lineup.css` | first screen | artist pages in the Time Machine (Nov 13): ring on the hero, year headings, Years here. |
| `styles/0410-pk-lnb-css.css` | first screen | Desktop header: the Lineup button's gold underline look. |
| `styles/0430-pk-tn-css.css` | first screen | Then and now: one dot per music band, class on the chosen date (year_page.md, story card graphic). |
| `styles/0480-pk-r3d-css.css` | first screen | Round 3, design batch B (Nov 12). |
| `styles/0481-pk-ypp-ink.css` | first screen | Ink for the words on a past summer's paper page (html.pk-ypp). |
| `styles/0500-pk-r3c-css.css` | first screen | pk-r3c (Round 3 batch C, Nov 12): Share, the status line, and the year wall (B8). |
| `styles/0520-pk-cy-css.css` | first screen | Home "Live inside a temporary city of wonder" on every screen: the picked neighborhood's photo beside a strip of the real farm map (home_flow.md section 3; Zale, Nov 9: "I wanna see the new map come o |
| `styles/0540-pk-yp-css.css` | first screen | year page poster hero (year_page.md "Poster hero") |
| `styles/0550-pk-ayl-css.css` | first screen | the year's look on the artist page |
| `styles/0560-pk-qafix-css.css` | first screen | QA fix Nov 13: shared pk-cta buttons are 50px tall on phone and tablet (below 1200px). |
| `styles/0580-pk-asb-css.css` | first screen | design_studio-23 (1): Plan your trip page headings in Pickathon 2014 |
| `styles/0590-pk-aw-css.css` | first screen | Archive proof wall + Watch (Nov 13 2026, Zale-approved mock). |
| `styles/0630-site-build.css` | first screen | Site Build Nov 22 (Zale: pages flashed a stand-in first: test bar, Home tab, "Loading the 2026 festival"): while the data loads, show only the dark page |
| `styles/0650-pk-hd-hero.css` | first screen | Neighborhood page: hero photo, title and the first sections; hides scroll bars sitewide. |
| `styles/0660-pk-hd-newcomer.css` | first screen | Nov 15 (Zale: newcomers have never been here). |
| `styles/0670-pk-hd-vidov.css` | first screen | Neighborhood page: labels over the video shelf cards. |
| `styles/0680-pk-hd-cutcss.css` | first screen | Neighborhood page: the story section's order and type. |
| `styles/0690-pk-hd-bench.css` | first screen | Neighborhood page: the sideways row of bench cards. |
| `styles/0700-pk-yhb.css` | first screen | Year picker button and its panel (desktop). |
| `styles/0870-pk-noreserve.css` | first screen | pk-noreserve |
| `styles/0880-pk-whyscale.css` | first screen | pk-whyscale |
| `styles/0890-pk-yrfix.css` | first screen | pk-yrfix |
| `styles/0900-pk-trans2.css` | first screen | pk-trans2 |
| `styles/0910-pk-trans.css` | first screen | pk-trans |
| `styles/0920-pk-desk20.css` | first screen | pk-desk20 |
| `styles/0930-pk-tablet.css` | first screen | Tablet (601-1199px) = big phone. |
| `styles/1170-pk-onsale-a11y.css` | first screen | on-sale fix 6: 44px steppers on the Tickets page; a stepper that cannot go lower says so |
| `styles/1180-pk-seltile.css` | first screen | A selected choice tile turns cream. |
| `styles/1190-pk-fix-nov11.css` | first screen | Nov 11: the caption-shade band on figure.pk-rs assumes a short photo above the caption (Home cards). |
| `styles/1200-pk-buttons-nov11.css` | first screen | nov11 (Nov 11, QA defect M9; Zale: buttons outside Home are too loud and don't match Home's pills). |
| `styles/1210-pk-btn-final.css` | first screen | final |
| `styles/1220-pk-yl-css.css` | first screen | css |
| `styles/1230-pk-btn-system.css` | first screen | the one rule set for two-button rows. |
| `styles/1240-pk-ycard-home.css` | first screen | Why year cards mirror the home year preview |
| `styles/1250-pk-ylh.css` | first screen | year logo sits above the photo, right of the section title |
| `styles/1260-pk-type.css` | first screen | Home's type sizes as the site standard. |
| `styles/1270-pk-shell.css` | first screen | shared shell styles (buttons, feature cards, Tickets, Why close). |
| `styles/1280-pk-build.css` | first screen | Build with Pickathon form in the dark card family |
| `styles/1290-pk-shell2.css` | first screen | unstyled inline buttons on info pages join the system (year page excluded on purpose) |
| `styles/1300-pk-tap1.css` | first screen | every tap target 44px (site_qa-34); look unchanged |
| `styles/1310-pk-ux1.css` | first screen | Nov 10 UI review (Home): hero shading covers the whole hero, Photo tour is a quiet outlined pill on the content edge, Creative Neighborhoods buttons sit side by side |
| `styles/1320-pk-ux2.css` | first screen | Nov 10 UI review (neighborhood pages): what happens here, the video and who built it come first; the long record and schedule come after; desktop hero is shorter |
| `styles/1330-pk-ux3.css` | first screen | Nov 10: neighborhood preview = seal + name, kind underneath, a real Explore button; closing buttons side by side on phone; Listen sits in the header on phone |
| `styles/1340-pk-ux4.css` | first screen | Nov 10 (Zale: each Home section fits one phone screen): Before they were big was 778px, now under 700 |
| `styles/1350-pk-ux6.css` | first screen | Nov 10 08:15 (Zale): tighter year header, compact See all, quieter neighborhood preview |
| `styles/1360-pk-ux7.css` | first screen | Nov 10: Listen lives in the phone header, so it stays put while scrolling, and steps aside whenever a full-screen layer (photo tour, video, checkout) is open |
| `styles/1370-pk-lsn-css.css` | first screen | My Pickathon star in the header (spec header_bottom_bar_stars_nov24; kind 4b: bare like search). |
| `styles/1390-pk-ux8.css` | first screen | Nov 10 (Zale: it's not graphic up top): on phone See all goes under the cards, so the header, the cards and the way on all fit one screen |
| `styles/1400-pk-ux9.css` | first screen | Phones: act names over year-reel photos wrap instead of overflowing. |
| `styles/1410-pk-ux10.css` | first screen | Nov 10 (Zale): the collapsed "who moved up" shows the biggest movers with their class change, so the dots make sense before you open them |
| `styles/1420-pk-ux11.css` | first screen | Nov 10 designer review: act tiles with no photo show the year's poster filling the tile (never a broken image or a tiny stamp) |
| `styles/1430-pk-ux12.css` | first screen | Nov 10 (Zale + designer): the neighborhood preview is the photo first: one slim bar at the bottom (seal, name, kind) with a small Explore pill at its right, and a short shade |
| `styles/1440-pk-ux13.css` | first screen | Artist page: the photo reel at the top (crossfading stills). |
| `styles/1450-pk-ux14.css` | first screen | Nov 10 (Zale): a thin year strip, left = back to that year's lineup, right = a small way home to 2027 |
| `styles/1460-pk-ux5.css` | first screen | Artist page: the play mark over the top photo when the act has a video. |
| `styles/1480-pk-trip1.css` | first screen | Trip planning cards (pk-trip). |
| `styles/1490-pk-lnt1.css` | first screen | lineup tabs, music-only story bar label, non-music tiles (lineup_filter.md) |
| `styles/1520-pk-r3-a11.css` | first screen | Archive cards (small videos): the gold watch pill on the photo, not the big play ring (pk-noPill), on every form factor |
| `styles/1530-pk-way-css.css` | first screen | the way-finder row (flow/wayfinder/plan.md). |
| `styles/1550-pk-g1-css.css` | first screen | ==== Gate 1 fixes (Nov 12 2026). |
| `styles/1570-pk-y1-css.css` | first screen | Years package (Nov 12 2026). |
| `styles/1640-pk-sl-poster.css` | first screen | Year poster: dims the other classes when one class is picked. |
| `styles/1660-pk-xfade-css.css` | first screen | pk-xfade |
| `styles/1680-pk-pv-top.css` | first screen | Hides the preview controls once the page scrolls; fades the edges of Home's card rows on phones. |
| `styles/1740-pk-brw-css.css` | first screen | Nov 29 (Zale, design_home): phone and tablet BROWSER header and menu. |
| `styles/1760-pk-hgt-css.css` | first screen | Zale, Dec 1 17:10: in a phone or tablet browser, once Home's hero has scrolled away, the header's dates give way to a small Get tickets (no bar). |

## pages/

One folder per page group in src/pages.json: code and styles that load only when their page opens, or quietly once Home is idle.

| File | Loads | What it is |
|---|---|---|
| `pages/neighborhoods/0350-pk-hm-js.js` | with hood | Neighborhood page: the small farm map with this neighborhood lit (pan, zoom, labels). |
| `pages/share-and-links/0420-pk-tm-js.js` | with explore | Full-page shell for year, artist, Lineup and Watch pages below 900 px: the round back arrow and the page's own top styles. |
| `pages/past-summers/0450-pk-yg-css.css` | with years | each year's own dark ground on its year page and its artist pages (Zale, Nov 9 08:10: option B "year ground color"). |
| `pages/past-summers/0460-pk-yart-css.css` | with years | year pages built from each year's own artwork (Zale, Nov 15): photo is the cover, the year's art frames it; generated by tools, 7 years |
| `pages/share-and-links/0510-pk-r3c-js.js` | with explore | Round 3 batch C (Nov 12 2026). |
| `pages/neighborhoods/0530-pk-cy-js.js` | with hood | Neighborhood page: map positions of each neighborhood and the "where it is" panel. |
| `pages/player/0730-one-video-player-whole.js` | with player | One video player for the whole site (its own group since Dec 9; app/0729 stands in until it loads): every clip (links, cards, radio, year films, the farm map) opens here, embedded, over the page. |
| `pages/player/0731-place-view.js` | with player | The place view (Design: Lineup and Watch, Dec 14 2026; Zale's journey spec, design_specs/journey_view_dec14_draft1.md, mocks draft 3-4). |
| `pages/my-pickathon/0950-pk-five.js` | with acct | the share offer at the fifth star on a past year, and the year share card (Design My Pickathon, Nov 24; spec header_bottom_bar_stars_nov24_draft1.md sections 5 and 5b; Zale "Build as drawn" 20:30). |
| `pages/my-pickathon/0960-pk-sg.js` | with acct | Schedule grid r2 (Design My Pickathon, Nov 24; Zale "Build as drawn"). |
| `pages/my-pickathon/0961-act-photos.js` | with acct | act-photos: made by tools/my_pickathon/act_photos.py, do not edit. |
| `pages/my-pickathon/0962-friend-page.js` | with acct | friend-page: what a friend sees when they open a shared link: a five (#top3=), a bingo card (&bg=), a weekend (&st= set ids) or years (#yrs=). |
| `pages/my-pickathon/0963-bingo-picture.js` | with acct | bingo-picture: the lineup bingo card as a picture to post (Zale, Dec 26 2026). |
| `pages/my-pickathon/0965-bingo-save.js` | with acct | bingo-save: sends an entered bingo card (0964) to the ticket system and opens it again from the link in the player's email. |
| `pages/my-pickathon/0964-lineup-bingo.js` | with acct | lineup-bingo: guess the 2027 lineup on a 3 by 3 card with a free center (Zale, Dec 25 2026). |
| `pages/my-pickathon/0966-my-stage.js` | with acct | my-stage: what leads My Pickathon through the year, one stage at a time (Zale, Dec 25 2026): bingo, then the 2027 five, then the weekend five, and past summers. |
| `pages/my-pickathon/0970-pk-acct.js` | with acct | My Pickathon account (sample data only until the FMS account service is live) and Past Pickathons (stars and years saved in this browser). |
| `pages/tickets/1050-pk-tk2-css.css` | with tickets | Tickets: the pay page, thank-you page and a few shared pieces (Site Build, Dec 11 2026). |
| `pages/tickets/1060-pk-tk7-css.css` | with tickets | the ticket flow as six steps (Days, Who, Stay, Getting there, Extras, Your plan). |
| `pages/tickets/1065-pk-tk-days-css.css` | with tickets | the Days step as tiles (Design Home, Dec 9 2026; rebuilt from Zale's Dec 8 approval: square 4px tiles, bold 2px cream outline on picked, only the looked-at tile cream, info panel always open, live pri |
| `pages/tickets/1066-pk-tk-hbar-css.css` | with tickets | Dec 10 (Zale): Home's checkout bar, phone and app, from the start. |
| `pages/tickets/1067-pk-tk-steps-css.css` | with tickets | Dec 15 (Zale 17:51-18:04): ticket steps in the shared design language. |
| `pages/tickets/1068-pk-tk8-css.css` | with tickets | 1068: the ticket steps, rebuilt on ONE system (design_home, Dec 18 2026; Zale "Yes, build it" Dec 17 23:20; desktop OK Dec 18 00:00; design_studio-507 pass). |
| `pages/tickets/1070-pk-tk2.js` | with tickets | Tickets, round 2 design (Nov 11 2026). |
| `pages/tickets/1080-pk-tk7.js` | with tickets | the ticket flow as six steps (Design Home, Dec 4 2026, Zale's mocks f13). |
| `pages/gift-tickets/1090-pk-gx-css.css` | with gifts | Pickathon gifts and transfers (Nov 15). |
| `pages/my-pickathon/1100-pk-gx.js` | with acct | Pickathon gifts and transfers (Zale, Nov 15 2026). |
| `pages/tickets/1110-pk-co-css.css` | with tickets | Checkout, round 2 design (Nov 11 2026). |
| `pages/tickets/1115-pk-orders-fms.js` | with tickets | CHECKOUT ON THE TEST TICKET SYSTEM (Site Build, Dec 10 2026). |
| `pages/tickets/1120-pk-checkout.js` | with tickets | Checkout, round 2 design (Nov 11 2026). |
| `pages/plan-your-trip/1500-pk-plan2-css.css` | with plan-style | Plan your trip, the More sheet and the short footer, round 2 design (Nov 11 2026). |
| `pages/plan-your-trip/1502-plan-cover.css` | with plan-style | PLAN YOUR TRIP, inside the shared Info Sheet (design_trip_info). |
| `pages/plan-your-trip/1512-plan-cover.js` | with plan | PLAN YOUR TRIP, THE PAGE (Zale, Dec 25 2026: "Photo answers", then "Build everything"). |
| `pages/plan-your-trip/1510-pk-plan2.js` | with plan | Plan your trip, the More sheet and the short footer, round 2 design (Nov 11 2026). |
| `pages/share-and-links/1540-pk-way.js` | with explore | the way-finder (Nov 19 design plan, question 6; plan: flow/wayfinder/plan.md). |
| `pages/our-story/1590-pk-about1-css.css` | with about | About's own pieces: the badge wall, press quotes and photos, and a card's links. |
| `pages/our-story/1600-pk-about1.js` | with about | About: one page, four topics (Our story, Contact, Press, Neighbors) on the shared Cover Page (start/0023) and Info Sheet (start/0019). |
| `pages/our-story/1700-pk-about1-data.js` | with about | About: its words and photos (the page itself is 1600-pk-about1.js). |
| `pages/get-involved/1710-pk-gi1-css.css` | with getinv | JOIN US: only what the shared Cover Page (0024) and Info Sheet (0006) do not have. |
| `pages/get-involved/1720-pk-gi1-data.js` | with getinv | JOIN US (Work, Sell, Sponsor, Build, Give): the words, choices and examples (data; the page is 1730-pk-gi1.js). |
| `pages/get-involved/1730-pk-gi1.js` | with getinv | JOIN US: one page, five topics (Work, Sell, Sponsor, Build, Give). |
| `pages/plan-your-trip/1980-rv-info.js` | with plan | rv-info: the values the Plan your trip (info) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/lineup-artists-watch/1982-rv-act.js` | with music | rv-act: the values the Past artist (act) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3). |
| `pages/lineup-artists-watch/1982-rv-artist.js` | with music | rv-artist: the values the Artist (2027 lineup act) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/lineup-artists-watch/1983-rv-past.js` | with music | rv-past: the values the Year pages (Pickathon YYYY) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/lineup-artists-watch/1984-rv-watch.js` | with music | rv-watch: the values the Watch template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/my-pickathon/1985-rv-schedule.js` | with acct | rv-schedule: the values the Schedule template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/my-pickathon/1986-rv-mine.js` | with acct | rv-mine: the values the My Pickathon template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/neighborhoods/1988-rv-hood.js` | with hood | rv-hood: the values the Neighborhood page template reads, computed only while that page is open (Site Build, Dec 8 2026, code split step 3). |
| `pages/my-pickathon/1986-rv-mine-sched.js` | with acct | rv-mineSched: the values the My Pickathon in schedule season template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/my-pickathon/1986-rv-account.js` | with acct | rv-account: the values the Account template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/neighborhoods/1992-rv-hoods.js` | with hood | rv-hoods: the values the The Farm (hoods) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/search-press-stories/1991-rv-search.js` | with more | rv-search: the values the Search template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/search-press-stories/1993-rv-presents.js` | with more | rv-presents: the values the Pickathon Presents template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/search-press-stories/1994-rv-press.js` | with more | rv-press: the values the Press template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/search-press-stories/1995-rv-stories.js` | with more | rv-stories: the values the Stories list template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/search-press-stories/1995-rv-story.js` | with more | rv-story: the values the One story template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/search-press-stories/1996-rv-page.js` | with more | rv-page: the values the Info page (page) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
| `pages/search-press-stories/1997-rv-about.js` | with more | rv-about: the values the About (old) template reads, computed only while that page is open (Site Build, Dec 8 2026, code split). |
