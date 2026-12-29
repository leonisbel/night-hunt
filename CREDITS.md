# Night Hunt credits

All third-party assets below are CC0 1.0 or otherwise listed with their license in `vendor/LICENSES.md`.

## Already in the repo
- three.js r170, PeerJS, nostr-tools: see `vendor/LICENSES.md`
- Quaternius CC0 creature models in `models/glb`
- Poly Haven CC0 PBR ground, sky panoramas, and nature scans in `models/ground`, `models/sky`, and `models/nature`
- Kenney CC0 footsteps and CC0 ambience recordings listed in `vendor/LICENSES.md`

## v2.1
- Christmas tree needles reuse the existing Poly Haven fir card (`models/nature/fir_card.png`, CC0). Ornaments hang from the branch tips on short hooks.
- Tree platform uses the existing Poly Haven plank scan (`models/ground/planks_*`, CC0)
- Story cutscene, radio stations, and UI are original to Night Hunt
- Radio music is generated in the browser with WebAudio. It does not use samples, copyrighted songs, or real artist names

## v2.1 realism assets
All of the following are CC0 1.0. Colour, normal, and roughness maps were downscaled to 512 px and compressed.

### Building facades (models/facade)
ambientCG (https://ambientcg.com), CC0: Facade001, Facade002, Facade003, Facade006, Facade008, Facade009, Facade014, Facade015. These 1K scans include window grids, mullions, concrete, and panel cladding. Night window emission maps are included where the source provides them. Textures were JPEG-compressed for the browser build.

### Ground, roof, and wall sets (models/ground)
Poly Haven (https://polyhaven.com), CC0: concrete_pavement (`sidewalk_*`), pavement_04 (`pavement_*`), metal_plate_02 (`metal_*`), white_stucco (`stucco_*`), grey_roof_tiles (`roof_*`), exterior_wall_cladding (`cladding_*`), brick_wall_006 (`brickwall_*`).

### Clothing (models/tex)
Poly Haven denim_fabric (`denim_*`), CC0.

### Lighting HDRIs (models/hdri and models/sky)
Poly Haven CC0 HDRIs: qwantani_noon_puresky, kloofendal_48d_partly_cloudy_puresky, docklands_02. The `.hdr` files drive image-based lighting. `noon.jpg`, `puresky.jpg`, and `docklands.jpg` are tone-mapped panoramas made from those HDRIs.

### Loader
`vendor/RGBELoader.js` is the three.js r170 RGBE loader, MIT License.

Daylight uses the tone-mapped kloofendal partly-cloudy panorama (`models/sky/puresky.jpg`) so the sky keeps cloud structure instead of a flat wash.

Poly Haven fir_sapling was checked for this pass. Its 1k glTF is about 25 MB, mostly one mesh buffer, so it was not committed. The Christmas tree uses the existing fir needle card on a denser branch layout. Poly Haven's only car model is a covered car under a tarp, and no CC0 photoreal human scan small enough for this browser build was added. Vehicles, survivors, and monsters stay procedural meshes with scanned PBR maps.
