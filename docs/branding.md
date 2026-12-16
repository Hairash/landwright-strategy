# Landwright name and launcher icon

Version 4.0.1 (Android version code 20) uses **Landwright** for the Android application label, PWA full/short names, page title, development server, package metadata, documentation and exported save filenames. Deliverables are `landwright.apk` and `landwright-pwa.zip`.

The icon uses the existing `assets/sprites/buildings/lighthouse-neutral.png` artwork. `python scripts/icons.py` regenerates both PWA PNG sizes, the embedded SVG favicon, five Android launcher densities and the transparent adaptive foreground. The centered lighthouse stays within the maskable safe area on the existing dark green background. Gameplay art is unchanged.

The Android package `app.verdant.frontiers`, signing identity, IndexedDB database, service-worker cache namespace, workspace paths and historical backup paths retain their existing identifiers for compatible upgrades and saves. These internal identifiers are not the game's display name.

Verification: 259 automated tests passed; the Android build passed signature and alignment checks; `python scripts/verify-apk.py` confirmed the APK web content matches the production distribution. Android metadata reports Landwright, 4.0.1 (20), with the original package. Packaged launcher pixel content matches the generated lighthouse icon (aapt optimizes PNG encoding). The 512px icon was visually inspected. Physical launcher installation was not tested.
