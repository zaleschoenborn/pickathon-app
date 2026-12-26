# Conventions

Short rules that keep many contributors from stepping on each other. When a rule here and an older comment disagree,
this page wins.

## Where code goes

- **Edit `src/`, never `index.html` or `pages/*`.** They are build output. `python3 tools/site_src.py check` refuses a
  hand-edited build, and the build refuses a source file with a merge-conflict marker in it.
- **One feature, one block.** A block is `src/blocks/NNNN-name.js` or `.css`. The number is its load order; pick a free
  number next to the blocks it depends on. The block's first comment says what it does, who owns it and the date.
- **A page's own code** lives in its own block or in its page tool (`tools/<page>/`), never inside another page's block.
- **Shared files** (`sw.js`, `data.json`, `focus*.json`, the core app block `0710`, sitewide style blocks, the shared
  picker and video player) change only through Site Build. Page owners send a change request instead.
- **Data is generated, not typed.** `data.json` comes from the masters through the scripts in `tools/`; a hand edit is lost on
  the next import. Visitors get `data.rt.json` (`tools/data_runtime.py`).

## Names

- Files and folders: lowercase, words joined by `-` (JavaScript, CSS, HTML) or `_` (Python), and named for **what they
  are**, never when they were made: `tickets/`, not `tickets_r3/`; `phone-copies.py`, not `fix_nov13.py`. Dates, round
  numbers and "final"/"new" belong in commit messages. (Older folders still carry round numbers; they are renamed with
  their owners in phase 2.)
- Photos: catalog exports keep their catalog id (`i/p9849.jpg`); slot files say the slot (`i/pk-yr2023-2.jpg`). One photo,
  one file: never save the same photo under two names.
- CSS classes: the design-system layer uses `ds-` (components) and `pg-<page>-` (page styles). Older blocks use `pk-`
  prefixes; new code uses `ds-` and `pg-`.

## Styles

- New styles are written against the design-system layer (`0005-ds-tokens.css`, `0006-ds-components.css`): tokens for
  color, type, spacing and stacking; every rule ends in a class; no `!important`, no ID chains, no inline styles.
- Stacking uses the six tokens, top to bottom: `--ds-z-popup`, `--ds-z-sheet`, `--ds-z-mini`, `--ds-z-cookie`,
  `--ds-z-install`, `--ds-z-bars`. Nothing else uses a z-index above 100.
- Speed budget: a tap to any page costs under 150 ms of styling on a phone at 4x slower CPU (`node tools/style_cost.js`).
- Write, then measure. Code that runs after a render makes all its style and DOM changes first, then reads sizes
  (`getBoundingClientRect`, `offsetWidth`, `getComputedStyle`) once, in the next frame if it can wait. Alternating the two
  makes a phone restyle the whole page each time; `focus.js` and the poster fit work this way.
- No layout work on timers. A script that sets sizes belongs in CSS; if it can't, it runs on load and resize and writes a
  value only when it changes.
- Shared helpers before copies: a band-name key is `window.__pkNK(name)` (cached); don't paste another normalizer.

## Branches, commits, deploys

- Start from `main` on a branch named `design/<page>-<change>` (page owners) or `site-build/<change>`. Site Build merges it
  into `main`. `gh-pages` holds only the finished site, written by `tools/publish/release.py`; never commit to it or branch
  from it.
- Never commit `index.html` or the code files in `pages/`: they are built, and `main` ignores them.
- Commit messages say what changed and why, in plain words, and name the request that asked for it.
- Every deploy passes the gates in the README, gets the next build number from `tools/stamp_build.py`, and is checked on the
  live site afterwards.
- Toolchain is pinned: esbuild **0.25.12** (the build refuses any other version), Python 3 with `tinycss2` and `pillow`.

## What does not belong in the repository

Planning notes, chat outboxes, drafts, screenshots for review, research files and anything with personal data. They live
in the team's shared project and Dropbox. Test output goes to `tests/out/` (ignored by git).
