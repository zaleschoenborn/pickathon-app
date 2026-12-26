#!/usr/bin/env python3
"""Pre-push guard (Site Build, Dec 19; planning_hub-387): a merge must never leave a CSS block open.

The 5789 merge dropped one closing brace in 1130-pk-home2-css.css and everything after it stopped applying;
the layout kit didn't notice. This compares each CSS file in src/ (and CSS inside src/shell.html <style> tags)
with the same file on a base commit (default origin/gh-pages): open braces minus close braces, comments and
quoted strings ignored. A file whose balance changes, or a new file that isn't balanced, fails.
Some old files are off by a few on purpose (braces inside url() data, hacks); only a change counts.

  python3 tools/check_css_balance.py            # against origin/gh-pages
  python3 tools/check_css_balance.py <commit>   # against another base
"""
import re, subprocess, sys

def bal(text):
    t = re.sub(r'/\*.*?\*/', '', text, flags=re.S)
    t = re.sub(r'"(?:\\.|[^"\\\n])*"|\'(?:\\.|[^\'\\\n])*\'', '""', t)
    return t.count('{') - t.count('}'), t.count('<<<<<<<') + t.count('>>>>>>>')

def shell_css(text):
    return '\n'.join(re.findall(r'<style[^>]*>(.*?)</style>', text, flags=re.S))

def files_at(ref):
    out = subprocess.run(['git', 'ls-tree', '-r', '--name-only', ref, 'src/'], capture_output=True, text=True).stdout.split()
    return [f for f in out if f.endswith('.css')] + (['src/shell.html'] if 'src/shell.html' in out else [])

def show(ref, f):
    r = subprocess.run(['git', 'show', f'{ref}:{f}'], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None

def main():
    base = sys.argv[1] if len(sys.argv) > 1 else 'origin/main'   # main holds the source (Dec 25 2026)
    now = subprocess.run(['git', 'ls-files', 'src/'], capture_output=True, text=True).stdout.split()
    now = [f for f in now if f.endswith('.css')] + (['src/shell.html'] if 'src/shell.html' in now else [])
    bad = []
    for f in now:
        try: cur = open(f, encoding='utf-8').read()
        except OSError: continue
        old = show(base, f)
        if f.endswith('.html'):
            cur = shell_css(cur); old = shell_css(old) if old is not None else None
        b, marks = bal(cur)
        if marks: bad.append(f'{f}: merge conflict markers'); continue
        if old is None:
            if b != 0: bad.append(f'{f}: new file, braces off by {b}')
            continue
        ob, _ = bal(old)
        if b != ob: bad.append(f'{f}: braces {ob:+d} on {base} -> {b:+d} now (a block was left open or closed twice)')
    # Dec 20: a merge once committed conflict markers in shell.html markup (outside <style>); look for markers in every src file
    for f in subprocess.run(['git', 'ls-files', 'src/'], capture_output=True, text=True).stdout.split():
        try: t = open(f, encoding='utf-8', errors='ignore').read()
        except OSError: continue
        if re.search(r'^(<<<<<<< |>>>>>>> )', t, flags=re.M): bad.append(f'{f}: merge conflict markers')
    if bad:
        print('check_css_balance: FAILED'); [print('  ' + x) for x in bad]; sys.exit(1)
    print(f'check_css_balance: ok ({len(now)} files vs {base})')

if __name__ == '__main__':
    main()
