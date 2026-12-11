#!/usr/bin/env bash
# Copies only what visitors load into _site/ (Site Build, Dec 9 2026). Used by Cloudflare Pages
# (build command: bash tools/publish/site_files.sh, output directory: _site) and by the GitHub publish workflow.
# Left out: .git, .github, src, tests, docs, review files, every tool except the 2027 Lineup pictures and previews,
# 2027 Lineup pictures that nothing names, and scripts, notes and data sheets. Nothing is deleted from the repo.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf _site && mkdir _site
tar --exclude=./.git --exclude=./.github --exclude=./_site --exclude=./src --exclude=./tests --exclude=./docs \
    --exclude=./review-shots --exclude=./shots \
    --exclude='*.py' --exclude='*.md' --exclude='*.patch' --exclude='*.csv' --exclude='*.zip' \
    --exclude=./tools -cf - . | tar -xf - -C _site
mkdir -p _site/tools/lineup_2027_r1
cp -r tools/lineup_2027_r1/previews _site/tools/lineup_2027_r1/
mkdir -p _site/tools/lineup_2027_r1/img
python3 - <<'PY'
import os, re, shutil
names = set()
for root, _, fs in os.walk('_site'):
    for f in fs:
        if f.endswith(('.html', '.js', '.json', '.css', '.svg', '.webmanifest')):
            try:
                names.update(re.findall(r'[0-9a-f]{12}\.(?:jpe?g|webp|png)', open(os.path.join(root, f), encoding='utf-8', errors='ignore').read()))
            except OSError:
                pass
src = 'tools/lineup_2027_r1/img'; n = 0
for f in os.listdir(src):
    p = os.path.join(src, f)
    if os.path.isdir(p):  # folders of named art (series logos) go whole
        shutil.copytree(p, os.path.join('_site/tools/lineup_2027_r1/img', f)); n += 1
    elif f in names or not re.fullmatch(r'[0-9a-f]{12}\.(?:jpe?g|webp|png)', f):
        shutil.copy2(p, '_site/tools/lineup_2027_r1/img/'); n += 1
print('2027 Lineup pictures published:', n)
PY
touch _site/.nojekyll
echo "site files: $(find _site -type f | wc -l), $(du -sh _site | cut -f1)"
