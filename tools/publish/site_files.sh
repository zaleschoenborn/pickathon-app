#!/usr/bin/env bash
# This branch is the built site; nobody edits it by hand. Source: the main branch. Made by tools/publish/release.py there.
# Cloudflare and GitHub run this file: it puts every site file in _site/ and leaves this folder and .github out.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf _site; mkdir _site
find . -mindepth 1 -maxdepth 1 ! -name .git ! -name .github ! -name _site ! -name BUILT_FROM.txt -exec cp -al {} _site/ \;
rm -rf _site/tools/publish; touch _site/.nojekyll
n=$(find _site -type f | wc -l); echo "site files: $n"
[ "$n" -gt 10000 ] || { echo "too few files, stopping"; exit 1; }
