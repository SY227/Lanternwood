# Lumis Kingdom — Landscape iOS port

A native SwiftUI/UIKit host for the **exact attached Complete Journey v0.5 game**. The gameplay and artwork are bundled on-device and rendered by WKWebView; this is not a remote Vercel website, a native Unreal build, or a full Swift rewrite of the learning engine.

## What is included

- 15 playable stages, all 180 authored variants, all four supplied in-game movie derivatives, artwork, teaching, local adaptive selection, stars, finale, and automatic FlowDirector progression.
- Landscape-left and landscape-right iPhone/iPad layout, safe-area-aware hit targets, native launch/icon assets, and no browser chrome.
- Native app-lifecycle/audio interruption coordination; completed questions, teaching, and rewards resume from the same durable logical state. A deliberate Pause or Map rest stays a pause.
- Atomic Application Support save mirror and recovery copy. No provider key in the app.
- Native Files import and share sheet behind the existing grown-up hold gate. The original engine validates and confirms imports.
- Optional HTTPS voice backend connection and haptics settings inside Grown-ups. Offline game/learning remains available without a backend; live narration requires it. No system-voice substitution was introduced.
- Explicit Xcode membership patcher, backup-first installer, simulator build script, and native unit/UI tests.
- The original attached app ZIP and original shell listing under Reference, unchanged, for full source/backend/Unreal-starter reference. Those files are **not resources of the iOS target**.

## Apply to your existing shell

Expected project root:

    /Users/ios1127/Desktop/Lanternwood

It must contain Lanternwood.xcodeproj and Lanternwood/ContentView.swift plus Lanternwood/LanternwoodApp.swift. The actual .pbxproj was not included in the shell listing; the installer reads your real project on your Mac rather than inventing or replacing it.

Close the project in Xcode before applying. From this extracted package:

    bash APPLY-TO-SHELL.sh "$HOME/Desktop/Lanternwood"

The installer verifies package hashes, backs up the project to a new sibling `Lanternwood.before-lumis-ios-*` folder, applies sources/resources and test membership, and runs an unsigned **iOS Simulator build**. It preserves your bundle identifier, team, signing settings, entitlements, existing test files, and Item.swift. The sample ContentView and App entry are replaced. SwiftData Item is simply no longer used by the game.

A successful build prints `SIMULATOR BUILD SUCCEEDED; game resources are present.` If the build fails, it prints the actual log location and exits with failure; do not treat that as a successful native build. A compile failure leaves the applied sources and the backup intact. No automatic cloud push/deploy occurs.

Then open Lanternwood.xcodeproj, select the Lanternwood scheme and an iPhone or iPad simulator, and Run. No local Node server, npm, CocoaPods, SPM download, or API key is required by the iOS target.

### Optional preconfigured voice endpoint

Use only your own published Complete Journey **HTTPS origin**—not an ElevenLabs key:

    bash APPLY-TO-SHELL.sh "$HOME/Desktop/Lanternwood" --backend-url "https://your-complete-journey.vercel.app"

The same setting can be entered later in **Grown-ups → Voice connection & haptics**. Leave it empty for offline play. The optional server must provide the supplied /api/health, /api/voice and (only with an approved deployment) /api/tutor contracts. Only /api/health and fixed authored narration IDs are used by default; cloud tutor is disabled.

`--no-build` applies only. `--no-tests` omits registering our additional test classes. These options do not certify the resulting build.

## Native simulator verification on your Mac

    bash VERIFY-IOS.sh "$HOME/Desktop/Lanternwood"

To use a particular iPad/iPhone simulator, pass its UDID as the second argument. `xcrun simctl list devices available` lists them. The script creates a real .xcresult bundle and log in `Lanternwood/LumisBuildReports` and fails if xcodebuild test fails.

The added UI tests use an isolated, random test-only save directory when launching with `--ui-testing-fresh`; they do not clear the production save. Existing shell tests are preserved; VERIFY-IOS runs only the added Lumis test classes. The added test launches force offline mode so they do not make paid voice calls. TestFlight/device signing remains your existing Xcode team’s responsibility. Increment your existing version/build as appropriate before distributing.

## Progress and offline behavior

Safari/web progress is not automatically shared with an installed iOS app. On the existing website, use the grown-up Export control. In iOS, hold the grown-up gate, choose Restore a backup, select the JSON in Files, and confirm. The existing strict engine validator is retained.

Rebuilding/updating with the same bundle identifier keeps the native app container. Deleting the app deletes its local save. Export first. The Mac installer does not touch simulator/device saves or web/local browser saves.

All game assets and learning logic are local. Narration is optional online audio; there is no claim of downloadable/offline voiced lessons. Existing quiet generated music/effects and the supplied short movies remain local. Audio respects mute and pauses for interruptions. Reduced Motion disables extra movement while progression still works.

## Read before publishing

**This package was built and inspected on Linux, not Xcode. Native UIKit/WebKit compilation, Simulator execution, physical devices, live voice, signing, TestFlight and App Store review have not been performed here.** The default installer runs the real simulator compilation on your Mac, and VERIFY-IOS.sh runs the native tests. See Docs/QA-REPORT.md for exactly what passed here and Docs/DEVICE-CHECKLIST.md for the remaining Apple-platform checks.

The browser game, source artwork, educational scope and existing parent gate are preserved, not represented as a full-year curriculum or an age-verification system. Review your provider contracts, privacy labels, parental surfaces and production security before public distribution. Nothing in this package grants third-party API usage permission.
