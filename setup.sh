#!/usr/bin/env bash
set -eu
command -v python3 >/dev/null || { echo 'Install Python 3.12–3.15 and reopen the terminal.' >&2; exit 1; }
exec python3 "$(dirname "$0")/scripts/setup.py" "$@"
