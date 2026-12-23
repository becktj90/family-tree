# Archival atlas maps (December 2026)

Replaces the flat locator maps and the flat beige route maps with shaded-relief plates in the warm archival paper look.
Nothing here needs an API key, a tile server or a JavaScript map library: the plates are plain images, and the site draws pins,
labels and route curves as SVG on top.

## Data (public domain / open)

- Coastlines, lakes, rivers, country and state lines, and US county outlines: [Natural Earth](https://www.naturalearthdata.com/) 10m GeoJSON (`fetch_data.sh`).
- Relief: Terrarium elevation tiles from the open [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) dataset (SRTM, GMTED, ETOPO1), hill-shaded in `atlas.py`.
- Type: Alegreya (OFL), the same face as the site.

## Files

| File | What it does |
| --- | --- |
| `atlas.py` | Albers projection, elevation mosaics, hillshade, parchment and sea tints, engraved coastal water lines, borders, rivers, graticule, degree-tick neatline, compass rose and scale bar. Three tones: `paper`, `light`, `navy`. |
| `stories.py` | The nine locator stories (places, titles, views) and the pin / label / plaque drawing shared by the site and the films. County pins use the Natural Earth label point; towns use their centres. |
| `build_site.py`, `build_site_routes.py` | Write `assets/maps/<story>-<tone>.webp` and the pin data in `assets/maps/atlas.js`. |
| `locator_films.py` | Re-renders the map scene of each of the nine field films on the original timeline (pin timing was read off the original frames, see `locator-timing.json`) and composes the EN / ES cuts. |
| `route_films.py` | Rebuilds `crossing-map-1881` and `tovar-road` as camera-flight route animations and composes their EN / ES cuts. |
| `film_maps.py` | Same picture re-timing as `tools/cinema/eleven_v4/build.py`. The audio stream of the cut already on main is copied unchanged: **no text-to-speech call, no audio re-encode**. Original (legacy) MP4s are never opened for writing. |

## Rebuild

```
tools/maps/fetch_data.sh
python3 tools/maps/build_site.py assets/maps            # nine locator plates x 3 tones + meta-*.json
python3 tools/maps/build_site_routes.py assets/maps     # the two route plates
python3 tools/maps/locator_films.py draft both          # one film, both languages
python3 tools/maps/route_films.py crossing-map-1881 both
```

Paths follow the production archive (see `film_maps.py`: `FT_V4WORK`, `FT_REPO`, `FT_OLD`, `FT_OUT`). `assets/maps/atlas.js` is assembled from the `meta-*.json` files.

## What is not covered yet

The long films `beck-line`, `franc-line` and `tovar-line` contain short embedded map scenes in the old flat beige style
(Konitz to Königsberg, By way of Scotland, Schwarzburg to Dreisen, West to Kentucky, Guadalcázar to Tula, and others).
They sit inside cross-dissolves, so they need their own pass and are unchanged in this release.
