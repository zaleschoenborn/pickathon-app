#!/usr/bin/env bash
# Builds _site/ with only what visitors load (Site Build, Dec 20 2026; replaces the Dec 9 exclude list).
# Used by Cloudflare (build command: bash tools/publish/site_files.sh, output _site) and by the GitHub publish workflow.
# Rules live in tools/publish/site_manifest.json. Fails on symlinks, node_modules or more files than the manifest limit.
set -euo pipefail
cd "$(dirname "$0")/../.."
python3 tools/publish/build_site.py --out _site --report /tmp/site_build_report.json
echo "site files: $(find _site -type f | wc -l), $(du -sh _site | cut -f1)"
