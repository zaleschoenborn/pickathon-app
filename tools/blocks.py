"""Where a block file lives (Site Build, Dec 8 2026).

src/blocks is organized in folders by job (start/, app/, home/, touchups/, styles/, pages/<group>/; see src/blocks/INDEX.md). Everything
else still names a block by its file name alone: src/shell.html (/*@src blocks/NAME*/), src/pages.json and the tools. This module turns a
name into its path, so moving a file between folders never needs another edit.

A tool that still writes the old flat place (src/blocks/NAME) is fine: heal() moves that file onto the copy in its folder (the new text
wins), and build and check call heal() first. Names stay unique across all folders."""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BLK = os.path.join(ROOT, 'src', 'blocks')
SKIP = ('.md',)


def index():
    """name -> absolute path, for every block under src/blocks (stops on a name used twice in two folders)."""
    out, dup = {}, []
    for d, dirs, files in os.walk(BLK):
        dirs.sort()
        for f in sorted(files):
            if f.endswith(SKIP) or f.startswith('.'): continue
            p = os.path.join(d, f)
            if f in out: dup.append((out[f], p))
            else: out[f] = p
    if dup: sys.exit('the same block name is in two folders: ' + '; '.join(os.path.relpath(a, ROOT) + ' and ' + os.path.relpath(b, ROOT) for a, b in dup))
    return out


def heal():
    """A block written flat (src/blocks/NAME) by an older tool while NAME lives in a folder: the flat file replaces the folder copy."""
    flat = [f for f in os.listdir(BLK) if os.path.isfile(os.path.join(BLK, f)) and not f.endswith(SKIP) and not f.startswith('.')]
    deep = {}
    for d, dirs, files in os.walk(BLK):
        if d == BLK: continue
        for f in files: deep[f] = os.path.join(d, f)
    moved = []
    for f in flat:
        if f in deep: os.replace(os.path.join(BLK, f), deep[f]); moved.append(os.path.relpath(deep[f], ROOT))
    for m in moved: print('  moved a flat src/blocks file into its folder:', m)
    return moved


def path(name):
    """Path of a block by file name; a new name with no folder yet goes in src/blocks itself."""
    return index().get(name) or os.path.join(BLK, name)


def all_files():
    return index()
