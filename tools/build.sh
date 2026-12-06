#!/usr/bin/env bash
# Rebuilds index.html from the files in src/. Run from anywhere: ./tools/build.sh
set -e
cd "$(dirname "$0")/.."
{
  cat src/shell.html
  echo '<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>'
  echo '<script type="module">'
  cat src/1_core.js src/2_terrain.js src/3_assets.js src/4_buildings.js src/5_creatures.js src/6_world.js src/6b_collide.js src/6c_wild.js src/7_ui.js src/8_audio.js src/9_main.js
  echo '</script>'
  echo '</body></html>'
} > index.html
echo "Built index.html ($(wc -c < index.html) bytes)"
