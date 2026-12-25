# Living Calgary

**A miniature Calgary that runs on the real city's data.** Live Calgary Transit vehicles, aircraft around YYC (`CYYC`), traffic cameras, weather, sky, earthquakes, wildlife, and underground utility overlays.

Built on [Living Boston](https://github.com/RealMithrandir/living-boston) by Philip Anderson. Part of [Living World](https://world.pja.fyi).

## Features

- **Real city geometry**: Baked from OpenStreetMap (Geofabrik Alberta), Overture Maps buildings, and open elevation tiles, with landmark material rules for Calgary Tower, The Bow, Brookfield Place, Telus Sky, Peace Bridge, Reconciliation Bridge, Louise Bridge, Scotiabank Saddledome, BMO Centre, Studio Bell, City Hall, Central Library, and GMC Stadium.
- **Airport**: Calgary International Airport (`CYYC` / `YYC`) with active runway thresholds (`17L/35R`, `17R/35L`, `11/29`), `groundM: 1084`, `geoidM: -17`.
- **Live feeds (keyless)**:
  - **Calgary Transit** (`transit-calgary`): GTFS-RT override handling upstream bogus per-vehicle timestamps by falling back to the fresh header timestamp.
  - **Open Calgary traffic cameras** (`calgary-cameras`): 216 live cameras from Socrata `k7p9-kppz`.
  - Plus worldwide aircraft, weather, sky/satellites, earthquakes, and iNaturalist wildlife.
- **Camera Projection** (`C` key): Project any of the 216 live traffic cameras onto 3D buildings and ground with depth-map occlusion, 0.9 s refresh cross-fade, **Projected only** isolation toggle, live yaw/pitch/FOV/height calibration sliders, and hero presets (`cam31`, `cam36`, `cam144`).
- **Under the city** (`L` → Under the city, `U` for underground view):
  - Water trunk mains (`≥300 mm`, `w6h9-w33i`)
  - Sanitary service lines (core, `xesp-3jc3`)
  - CTrain LRT alignment (`avbp-2r3h`)
  - Water main breaks history (`dpcu-jr23`)

## Run it

Needs Node 22.12+ (Node 20.19+ also works) and [uv](https://docs.astral.sh/uv/) for the map bake.

```sh
npm install
npm run bake                                         # builds map tiles into web/public/city
python3 tools/build_underground_overlays.py calgary  # optional: fetch Open Calgary underground overlays
npm run build
npm start                                            # http://localhost:8787
```

*(Note: to bake into `tiles/calgary` instead of `web/public`, set `TILES_DIR=tiles/calgary`.)*

## Attribution & License

- Code is [MIT](LICENSE) (built on Living Boston).
- Contains information licensed under the [Open Government Licence – City of Calgary](https://data.calgary.ca/stories/s/Open-Calgary-Terms-of-Use/u45n-7awa).
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and Overture Maps Foundation.
- Not affiliated with or endorsed by the City of Calgary, Calgary Transit, or any data provider. Not for navigation, safety or travel decisions.
