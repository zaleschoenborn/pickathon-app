#!/usr/bin/env python3
"""Cuts our text typeface, Bricolage Grotesque, into small files the site serves itself (Site Build, Dec 26 2026).

Before: one 129 KB file from Google on every first visit. Now most pages need only the first of these:
  fonts/bricolage-text.woff2      everyday letters at normal width, weights 400 to 800
  fonts/bricolage-narrow.woff2    the same letters with the width axis, for the few places that set font-stretch below 100%
  fonts/bricolage-accents.woff2   the rest of Google's latin set
  fonts/bricolage-ext.woff2       Google's latin-ext file as it is, for names from other alphabets' accents
The browser picks by unicode-range and font-stretch (the @font-face rules are in src/shell.html). The drawings are not changed.

  pip install fonttools brotli;  python3 tools/fonts/cut_bricolage.py google-latin.woff2     prints the unicode ranges for the rules
"""
import os, sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../fonts')
FULL = set(TTFont(SRC).getBestCmap()) - {0x200B}
EVERYDAY = (set(range(32, 127)) | {ord(c) for c in '\u00a0©·×–—‘’“”…•→←↑↓éáíóúñüöäçèøå'}) & FULL


def cut(name, letters, axes=None):
    f = TTFont(SRC)
    if axes: f = instancer.instantiateVariableFont(f, axes)
    o = subset.Options(); o.hinting = False
    o.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'lnum', 'pnum']
    s = subset.Subsetter(o); s.populate(unicodes=letters); s.subset(f); f.flavor = 'woff2'
    p = os.path.join(OUT, name); f.save(p); print(name, os.path.getsize(p))


def ranges(cs):
    out = []
    for c in sorted(cs):
        if out and out[-1][1] == c - 1: out[-1][1] = c
        else: out.append([c, c])
    return ','.join('U+%X' % a if a == b else 'U+%X-%X' % (a, b) for a, b in out)


cut('bricolage-text.woff2', EVERYDAY, {'wdth': 100, 'wght': (400, 800)})
cut('bricolage-narrow.woff2', EVERYDAY, {'wght': (400, 800)})
cut('bricolage-accents.woff2', FULL - EVERYDAY)
print('everyday', ranges(EVERYDAY)); print('accents', ranges(FULL - EVERYDAY))
