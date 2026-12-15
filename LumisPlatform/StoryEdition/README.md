# Pip's Lantern Picnic — Story Edition 1.2

One upgraded prototype session: gather blossom light, mend the crossing, wake the garden gate, pack a picnic, and light the lanterns. Two authored questions per activity. The original 15-stage journey remains under Grown-ups.

## Improvements
- Optional **Help me** before answering: demonstrate, practice with support, then return. Help does not fabricate a wrong answer or certify independent mastery.
- Counting follows the child's touch order; tapping the same blossom again does not subtract a count. Apples intentionally remain reversible.
- CVC gate uses lowercase text and a picture without printing the complete answer first.
- Regular touches update only the interactive area, not the whole scene, narrator or transition movie.
- A saved pause reopens with a visible Resume control. Parent tools return to the deliberate pause from which they were opened.
- New rendered lantern and basket props, five-light activity progress, contextual success trails, and a silent 2.4-second lantern-restoration film.
- Native saves no longer rewrite the original journey files on every prototype change.

## Preserved
Signing, bundle ID, entitlements, app icon, Xcode project, backend settings, all original journey content, question-bank values and voice provider configuration. Same 10-question prototype, automatic handoffs, rest ending, native backup tools and separate save namespaces. No new dependencies, provider keys, cloud permission, analytics, ads or purchases.

## Run native checks
`bash LumisPlatform/StoryEdition/VERIFY-STORY-IOS.sh /path/to/Lanternwood [simulator-UDID]`
Tests use the existing isolated offline debug sandbox; they do not contact a paid provider.

## Save / rollback note
Existing prototype saves migrate without reset. New help-request records may temporarily contain a null first answer until the child answers the original question. An older prototype cannot read that pending-help record. Finish that question before rolling the source back, or retain a pre-update progress export. Source rollback does not delete or replace the installed app's saved progress.

## Rendering and scope
The app stays a native SwiftUI/UIKit host with a bundled 2D/2.5D WKWebView game. Props are original VTK renders and the new vignette is a Pillow/FFmpeg composition. Existing licensed/user-provided environments, characters and movies are retained. No new generated promotional board is used. No Unreal or Blender executable was run for this update. This is not a signed IPA or App Store approval.
