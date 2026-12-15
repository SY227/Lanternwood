#!/bin/bash
set -euo pipefail
TARGET="${1:-$HOME/Desktop/Lanternwood}"
DEVICE="${2:-}"
[ "$(uname -s)" = Darwin ] || { echo 'Native verification requires Xcode on your Mac.';exit 1; }
if [ -z "$DEVICE" ]; then
 DEVICE="$(xcrun simctl list devices available -j | python3 -c 'import json,sys;d=json.load(sys.stdin);a=[v for k,x in d["devices"].items() if "iOS" in k for v in x if v.get("isAvailable") and "iPhone" in v["name"]];print(a[0]["udid"] if a else "")')"
fi
[ -n "$DEVICE" ] || { echo 'Install an iOS Simulator runtime in Xcode first.';exit 1; }
REPORTS="$TARGET/LumisBuildReports";mkdir -p "$REPORTS";STAMP="$(date +%Y%m%d-%H%M%S)"
xcodebuild -project "$TARGET/Lanternwood.xcodeproj" -scheme Lanternwood \
 -destination "platform=iOS Simulator,id=$DEVICE" -derivedDataPath "$REPORTS/PicnicDerivedData" \
 -only-testing:LanternwoodTests/LumisPrototypeNativeTests \
 -only-testing:LanternwoodUITests/LumisPicnicUITests \
 -resultBundlePath "$REPORTS/Picnic-$STAMP.xcresult" CODE_SIGNING_ALLOWED=NO test \
 | tee "$REPORTS/story-edition-native-tests-$STAMP.log"
echo 'Native prototype tests passed on the selected simulator.'
echo 'Repeat with an iPad simulator UDID as the second argument.'
