#!/usr/bin/env python3
"""After home_css_subset.py + build: Home's trimmed Tickets CSS must still hold the Home ticket section rules (a flaky crawl once dropped them, Dec 11)."""
import sys
need=['t8-hero','t8-day','t8-go','t8-bar','t8-strip'] # Dec 20: Home's Come this August is the t8 Days step itself (t8-hero, strip, bar), design_home
t=open('pages/tickets-home.css').read()
miss=[n for n in need if n not in t]
print('check_home_css:', 'ok' if not miss else 'MISSING '+', '.join(miss)); sys.exit(1 if miss else 0)
