#!/bin/sh
# Download the public-domain vector data the atlas renderer reads (Natural Earth 10m, GeoJSON). Elevation tiles are fetched on demand.
# usage: tools/maps/fetch_data.sh [data-dir]   (default /workspace/maps-work/data, same as ATLAS_DATA)
set -e
D="$1"; [ -n "$D" ] || D=/workspace/maps-work/data
B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
mkdir -p "$D"
for n in ne_10m_land ne_10m_lakes ne_10m_admin_0_boundary_lines_land ne_10m_admin_1_states_provinces_lines ne_10m_admin_2_counties \
         ne_10m_rivers_lake_centerlines ne_10m_rivers_north_america ne_10m_rivers_europe; do
  [ -s "$D/$n.geojson" ] || curl -sfL -o "$D/$n.geojson" "$B/$n.geojson"
done
ls -la "$D"
