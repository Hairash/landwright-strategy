# Supplied sprites verification · 3.4.0 (11)

- `npm test`: 137 tests passed, zero failures. Includes provenance SHA-256 checks for all supplied sheets, exact 280-ID runtime coverage and 704 PNGs, dimensions/opacity/transparency, four distinct owner colors for all 106 owned mappings, identical alpha geometry and retained neutral materials. Existing gameplay, saves, camera, tooltips, fog, offline and UI tests remain included.
- `npm run android`: TypeScript/web build, Java/D8 compilation, APK packaging, signature and zip alignment checks passed. Package remains `app.verdant.frontiers`, minimum API 24, target API 35, portrait launcher activity and existing icon resources.
- `python scripts/verify-apk.py`: every bundled web asset matches the production distribution; DEX and launcher resources are present.
- Signing certificate SHA-256 remains `282d739862527e453f6259839e7a03594d15acb12d2b6c05cf428eb5bbd83da7`. Signing key stays private and excluded from shared delivery/Git.
- Local proof PNGs and HTML gallery inspected for supplied pixel extraction, owner variants, composites and tile sizes. The PNG board proof is an art composition without game fog/selection overlays; the HTML board includes sample unknown/remembered cells. Neither is an Android screenshot.

APK/PWA checksums are generated in ignored `artifacts/SHA256SUMS`. Original development sheets and galleries are excluded from runtime bundles. No physical Android installation or touch test was performed during this update; final on-device readability and performance remain for manual review.
