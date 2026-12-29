Portal do Duat (approved C): original geometry, shader, crossing and arm choreography.
Existing CC0 Mesh2Motion DrainCast donor derived from PowerBurst as previously documented in CREDITS.md. New gesture is
an original skeletal interpolation/IK adaptation, not external motion capture.
Glyphs rasterized from Noto Sans Egyptian Hieroglyphs (SIL OFL 1.1, previously
credited in PALM-HIEROGLYPHS.md). N15 (U+131FD, star in circle) denotes Duat;
O32 (U+13280, gateway); their side-by-side composition
is a game emblem, not a claimed magic spell text. Unicode sign source:
https://sites.cs.st-andrews.ac.uk/people/mn31/egyptian/unicode/tablemain.html
No font binary redistributed; original atlas only expanded in unused tile 15.
No third-party portal visual footage or external assets used. Shader draws
the actual game scene live. No new dependency.

 revised visual composites:
- OpenVFX Rift Neon (portal.rift), 48 frames @24 fps, Zlib; source https://openvfx.ai/effects/portal/rift/ ; original sheet https://openvfx.ai/sheets/portal.rift.neon.png ; source metadata and license retained under assets/vfx/duat. Converted PNG to lossless WebP, separately derived a grayscale aperture mask from the animated rim; shader removes painted dark center to expose actual destination and applies subtle tint and blur. No claim of original source authorship.
- Reality Rift Loop by vinish.dev, CC BY 4.0, https://vinish.dev/free-vfx/portals-and-vortex#rift_crack_loop ; original sheet https://vinish-vfx.pages.dev/portals-and-vortex/rift_crack_loop_sheet_1024.png ; 64 frames @30 fps. Converted to lossless WebP and shortened/faded to the air crack pre-opening. License https://creativecommons.org/licenses/by/4.0/ .
- Existing CC0 Kenney Particle Pack smoke and glow sprites already credited. Used at the physical portal lip for mild mist and a brief localized burst. Motion blur uses the actual rim sprite, not a prerecorded portal overlay. Actual scene passage remains independent of these visual assets.
98d1444e336cb9820a7ab9b1ca4a5bc7efa243f2a448d9ad3173f1d4ee39f9c3  assets/vfx/duat/openvfx-rift-original.png
de6399796103431d6baac6f8f03b35b47ad2c98236e5336fb4a683d5c84a2612  assets/vfx/duat/vinish-reality-rift-original.png
