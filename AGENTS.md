# Repository workflow

This is the existing Verdant Frontiers / Landwright Strategy Android-first game. Extend the existing project; preserve offline play, portrait orientation, save migration, and per-player saved camera views unless the user requests changes.

Repository: https://github.com/Hairash/landwright-strategy

For requested repository updates, commit and push directly to `master`. Do not create additional branches or pull requests unless the user asks. Never force-push or overwrite remote changes.

Track source, original game assets/content, documentation, tests, dependency manifests/lockfile, configuration and reproducible build scripts. Keep APK/AAB/APKS files, generated PWA archives/builds, `artifacts/`, `dist/`, `node_modules/`, `native/build/`, signing keys and local credentials out of Git. Inspect staged files before committing.

Use `npm test` for relevant code verification and `npm run android` plus `python scripts/verify-apk.py` when delivering an APK. APKs are delivered locally under `/storage/emulated/0/Development/Verdant-Frontiers/artifacts/`, separately from GitHub source updates. Preserve the existing package and private signing identity. No credentials belong in the repository.
