#!/bin/bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
TARGET="${1:-$HOME/Desktop/Lanternwood}"
ARGS=()
if [ -n "${2:-}" ]; then ARGS=(--device "$2"); fi
exec python3 "$HERE/verify_ios.py" "$TARGET" --run-tests "${ARGS[@]}"
