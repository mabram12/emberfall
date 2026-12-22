#!/bin/sh
# Bundles the web game into docs/app.js as older JavaScript, so it also runs in old browsers such as the PS4's.
# Run it after changing game.js, rooms.js or pad.js.
set -e
cd "$(dirname "$0")/docs"
npx --yes esbuild@0.25 game.js --bundle --format=iife --target=es2015 --charset=utf8 --outfile=app.js
