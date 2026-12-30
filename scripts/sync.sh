#!/bin/sh
# Copies the shared data and README into both packages.
set -e
cd "$(dirname "$0")/.."
cp data/domains.json js/domains.json
cp data/domains.json python/src/email_typo/domains.json
for d in js python; do cp README.md LICENSE "$d/"; done
