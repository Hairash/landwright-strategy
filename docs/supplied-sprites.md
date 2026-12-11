# Supplied sprites release · 3.4.0

Request: replace the current game imagery with the newly supplied tilesets in the shared `temp/references` folder. Units and buildings must show their owning player's color, principally clothing for units and roofs/bases for buildings.

Implementation: use the actual supplied pixels, preserve source files and hashes, explicitly map all existing game art IDs, generate neutral/four-owner variants and replace the runtime loader with locally cached PNGs. Preserve game mechanics and saves. See `../art/README.md` and `../art/sprite-inventory.md` for masks, mappings and reproduction commands.

Validation: full automated suite and signed APK verification are recorded in the release work. Generated contact sheets inspect extraction/composition at real tile sizes, but do not replace physical Android review. Approximate composite matches remain where the supplied sheets contain no exact game type.
