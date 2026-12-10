# The full Home (`?fullhome=1`), archived Dec 10, 2026

Zale's OK (Dec 10): the fuller Home, the one with the neighborhood map and the row of emblems, is retired. The normal Home (the one visitors have seen since Nov 15) is unchanged.

- `home_full_unused_styles.css`: every style rule that the normal Home never uses, taken out of `src/blocks/home/1130-pk-home2-css.css`. 874 rules (some are whole @media blocks), with their comments.
- `1140-pk-home2.before.js`: Home's script as it was in build 5691, before the `?fullhome=1` switch and its markup were removed.

To bring it back: restore the script from the file above and the rules from the styles file (the git history of gh-pages at build 5691 has everything too).
