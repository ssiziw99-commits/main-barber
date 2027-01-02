#!/bin/bash
# собирает сайт и приложение из src/ в корень проекта. При ошибке останавливается
set -eo pipefail
cd "$(dirname "$0")"
python3 mk.py
node --check main.js; node --check core.js
python3 check.py
python3 build.py
