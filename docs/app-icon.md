# App icon

The letter **A** built like an aluminium frame (two legs and a crossbar). The triangle inside it is a teal pane of glass split by a mullion, so the A also reads as a two-pane window. A light-teal measuring arrow runs underneath, for "Measure. Calculate. Quote.". Colours: AluMate navy (#12304A), brand teal (#0D9488) and a lighter teal (#2DD4BF) for the arrow.

## Where it lives
- **Source of truth:** `tools/app-icon/generate.py`. One piece of geometry draws every size, so the files always match. Run `python3 tools/app-icon/generate.py` from the project root after changing colours or shapes.
- **Android:** adaptive icon (`mipmap-anydpi-v26/ic_launcher*.xml`, foreground `drawable/ic_launcher_foreground.xml`, background colour `values/ic_launcher_background.xml`), a one-colour themed icon for Android 13+ (`drawable/ic_launcher_monochrome.xml`), and PNGs for older phones (`mipmap-*/ic_launcher*.png`).
- **iOS:** all iPhone sizes and the 1024 marketing icon in `AppIcon.appiconset` (square, no transparency). Written but not yet built or seen on an iPhone.
- **Brand files:** `assets/brand/app-icon.svg` (editable vector) and `assets/brand/app-icon-512.png` (store listing size).

## Checked
- The drawing (512 px preview), the Android release build, and that the installed build on the test phone carries the adaptive icon.
- Not checked: how it looks in the phone's launcher grid, the round and themed variants on a real launcher, and iOS.

## Fix: icon was trimmed top and bottom (2026-12-18)
The first adaptive icon used the whole 66-unit safe zone, and the phone's launcher trimmed the top of the A and the arrow. The adaptive and themed icons now draw the artwork at 74% size around the centre (`ADAPTIVE_SCALE` in the generator). The older-phone PNGs and the iOS icons are unchanged.
