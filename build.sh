#!/bin/sh
# Puts the pages and the data together in _site/, which is what gets published.
set -e
cd "$(dirname "$0")"
rm -rf _site
mkdir _site
cp site/* haiku.json _site/
