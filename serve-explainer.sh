#!/usr/bin/env bash
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
DIST_DIR="${SCRIPT_DIR}/dist"
PORT="${1:-4173}"
echo "Serving Google Meet in Island interactive explainer at: http://localhost:${PORT}"
exec python3 -m http.server "${PORT}" --directory "${DIST_DIR}"
