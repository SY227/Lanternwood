#!/bin/bash
set -euo pipefail
TARGET="${1:-$HOME/Desktop/Lanternwood}"
DEVICE="${2:-}"
[ "$(uname -s)" = Darwin ] || { echo 'Native tests require Xcode on your Mac.';exit 1; }
if [ -z "$DEVICE" ]; then
  DEVICE="$(xcrun simctl list devices available -j | python3 -c 'import sys,json;d=json.load(sys.stdin);a=[v for k,x in d["devices"].items() if "iOS" in k for v in x if v.get("isAvailable") and "iPhone" in v["name"]];print(a[0]["udid"] if a else "")')"
fi
[ -n "$DEVICE" ] || { echo 'Install an iOS simulator runtime in Xcode, then run again.';exit 1; }
STAMP="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$TARGET/LumisBuildReports"
printf '*\n!.gitignore\n' > "$TARGET/LumisBuildReports/.gitignore"
xcodebuild -project "$TARGET/Lanternwood.xcodeproj" -scheme Lanternwood \
  -destination "platform=iOS Simulator,id=$DEVICE" \
  -only-testing:LanternwoodTests/LumisNativeTests \
  -only-testing:LanternwoodUITests/LumisNativeUITests \
  -derivedDataPath "$TARGET/LumisBuildReports/DerivedData" \
  -resultBundlePath "$TARGET/LumisBuildReports/Native-QA-$STAMP.xcresult" \
  CODE_SIGNING_ALLOWED=NO test | tee "$TARGET/LumisBuildReports/native-test-$STAMP.log"
echo 'Simulator tests completed successfully. Repeat with an iPad UDID as the second argument.'
