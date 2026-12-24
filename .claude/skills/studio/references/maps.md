# Maps

- Shapes: `node_modules/world-atlas/countries-110m.json` (world) or `countries-50m.json` (one region); `topojson-client` to GeoJSON, `d3-geo` for projection and paths. Convert once to a local JS file; renders never fetch.
- **India's borders:** world-atlas comes from Natural Earth, which draws de facto lines in Jammu and Kashmir, Ladakh and Arunachal Pradesh. They differ from the official Survey of India map, and publishing a wrong map can be an offence in India. For any film showing India, tell the owner and ask for an official outline, or frame the map so those borders are not drawn.
- Draw routes with a stroke reveal; move the camera by tweening the projection from `t`. Label only the places the story names.
- Every number on screen has a source, named in the reply and small on screen.
