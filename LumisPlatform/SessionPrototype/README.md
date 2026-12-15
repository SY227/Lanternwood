# Lumis Kingdom — Pip’s Lantern Picnic
## Landscape iOS prototype session · 1.1.0-prototype

This is **one complete prototype session**, following Simon and Chris’s final agreement to test a single session before designing five days of content. The five activities within that session are a new production design, not a claim that Chris specified those exact games.

### What you play
A daytime picnic needs a little light. Gather blossom light, mend the crossing, open a word gate, share the apples, and finish the lantern pattern. Five connected activities, two authored challenges each, with an ending that stays still and lets the child rest. Replay is optional.

A first visit begins on a small illustrated route and enters the first activity automatically. Correct responses move the story forward. A mistake starts two timed demonstrations, then a smaller supported task, then the original task. The child makes learning decisions, not navigation decisions. Giving a basket is a learning submission, not a Next button.

### Apply
Put `lumis-picnic-prototype-ios.zip` and `APPLY-PICNIC-PROTOTYPE.sh` together in Downloads. Close Xcode before applying:

```bash
cd "$HOME/Downloads" &&
bash APPLY-PICNIC-PROTOTYPE.sh "$HOME/Desktop/Lanternwood" &&
open "$HOME/Desktop/Lanternwood/Lanternwood.xcodeproj"
```

The wrapper safely extracts the ZIP, verifies hashes, backs up only the changed files, applies the update to the existing app, and builds an unsigned Simulator target. Select the Lanternwood scheme and an iPhone or iPad, then Run. No Node server or paid request is needed to install or play.

Preview the changes without applying:
```bash
bash APPLY-PICNIC-PROTOTYPE.sh "$HOME/Desktop/Lanternwood" --dry-run
```

`--no-build` applies without compiling; it does not imply a successful native build. Default is to build and stop on failure. A backup and `RESTORE.sh` are printed before modifying the app. The installer refuses unknown edits to the exact source files it replaces.

### Preserved
- Existing SwiftUI/UIKit landscape host and local WKWebView resource server.
- App identity, signing, entitlements, orientation, native export/import and haptics.
- All previous kingdom missions, question bank, learning engine, assets and settings.
- Existing backend connection and cloud-tutor restrictions.
- The original app icon: this package does not overwrite it.

Open the original full journey from **Grown-ups → Open the original full journey**. Relaunch the app to return to the prototype. No web deployment changes are needed.

### Saves
Prototype progress uses `lumis-picnic-prototype:v1`. The native mirror writes it to **PicnicProgress.json**, separate from **Progress.json**. Original journey data remains in the old format so the original app can read it after a source rollback. The prototype never awards mastery or modifies kingdom stars. Export/restore in the prototype concerns this session only. The old journey retains its own backup tool.

Native writes are validated and atomic per file. An interrupted write can fall back to a recovery copy. Corrupt prototype data is not silently overwritten. Save failures show an adult-export warning while play continues. Backups are local JSON and contain no child name, location or account identifier.

### Voice and sound
New questions reuse the exact authored question/support/teaching narration IDs already approved by your installed host and existing Complete Journey backend. Voice is optional and never gates progress. The new short story captions do not claim new recorded dialogue. Existing ElevenLabs calls, when enabled, use your provider credits. No new provider keys, external analytics, open-ended AI dialogue, or child-data requests were added. Gemini remains under the existing disabled-by-default deployment control; this prototype performs local authored branching only.

### Actual implementation
Native landscape iOS shell + local 2D/2.5D interactive game scenes. Existing character art is retained; eight new tactile props were rendered with VTK. New short H.264 edits are derived from the user’s supplied character movie. This is not a compiled Unreal project, a full 3D world, or a Pixar/AAA-certified release. Optional Blender source is an **unexecuted artist handoff**, not part of the runtime.

### Tests
`QA/VERIFICATION.md` records only checks actually run here. Native XCTest/UI tests are supplied and run on your Mac with:
```bash
bash "$HOME/Desktop/Lanternwood/LumisPlatform/SessionPrototype/VERIFY-PICNIC-IOS.sh" "$HOME/Desktop/Lanternwood"
```
A second argument may select an iPad simulator UDID. Logs and `.xcresult` go into `LumisBuildReports`. Test mode uses isolated local saves and offline providers.

Xcode/iOS SDK/device execution is not available in the build container. A successful Mac installer build proves compilation/resource inclusion, not that native device QA has finished.
