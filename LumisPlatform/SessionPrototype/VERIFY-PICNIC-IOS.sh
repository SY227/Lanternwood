#!/bin/bash
# Backward-compatible entry point; strict result validation now lives in MapFlow.
set -euo pipefail
TARGET="${1:-$HOME/Desktop/Lanternwood}"
exec bash "$TARGET/LumisPlatform/MapFlow/VERIFY-MAP-IOS.sh" "$TARGET" "${2:-}"
