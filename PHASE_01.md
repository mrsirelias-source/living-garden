# Living Garden — Phase 01
Version 3.0 baseline, entrance-only development. 
- Original grotto composition retained; photo master reworked (941×1672) and encoded to WebP for the site.
- Hand-authored continuous depth map, perspective projection and drag damping; Three.js WebGL2 renderer with depth testing, and Canvas2D projected mesh fallback.
- Timed entrance, skip, blue butterfly flight and landing, animated camera approach and feathered transition into the existing conservatory.
- Existing wishes, letter, portraits and later scenes retained.
- Browser QA: portrait iframe 390×844, drag, entry and arrival in conservatory; desktop preview. No application JS errors observed in these checks. Geometry math tested at six viewport sizes. Physical phones and hardware WebGL path not verified.
- Limitations: depth mesh is projected photographic content, not a fully modeled 3D environment. Transition includes a composited reveal; not a continuous 3D walk through connected geometry. No measured phone FPS.
## Run
From project root: npm ci && npm run build
Serve dist using an HTTP server, e.g. python3 -m http.server 8080 --directory dist.
Open http://localhost:8080. No external API required at runtime.
Licenses are in licenses/. Personal photos must remain private.
