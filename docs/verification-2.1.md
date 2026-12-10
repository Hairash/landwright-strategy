# Version 2.1 verification — 2026-12-08

92 automated tests passed, including strict TypeScript compilation, production build, all nine interactive tutorials, new Monument resource deductions and insufficient-resource rejection, recruitment auto-start and tray closure, cancellation/refund/requeue/undo/double-refund rejection, actual capability long-press help, and game-text selection/context-menu suppression with editable save fields preserved.

Android APK built, signed and aligned. Signature matches the previous delivered APK. Package app.verdant.frontiers, version 2.1.0 (4), minimum SDK 24, target SDK 35. Native manifest locks portrait; PWA requests portrait; CSS retains vertical stacking at all widths. Every bundled web asset matches the production distribution. Bot processing targets now reserve the resources needed for the revised Monument.

No physical-device or emulator runtime session was available. Browser tabs cannot enforce device orientation; the native Android activity is locked to portrait. Prior V2 simulation results describe version 2.0, not this revised balance.
