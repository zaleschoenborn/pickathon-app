#!/usr/bin/env python3
"""After home_css_subset.py + build: Home's trimmed Tickets CSS must still hold the Home ticket section rules (a flaky crawl once dropped them, Dec 11)."""
import sys
need=['t7h-ph','t8-day','t8h-next','t8-hcard','t8-row'] # Dec 18: Home's ticket section is step one (t8), design_home
t=open('pages/tickets-home.css').read()
miss=[n for n in need if n not in t]
print('check_home_css:', 'ok' if not miss else 'MISSING '+', '.join(miss)); sys.exit(1 if miss else 0)
