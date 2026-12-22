#!/bin/sh
set -eu
project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$project_dir"
if [ ! -x .venv/bin/python ] || [ ! -x frontend/node_modules/.bin/vite ]; then
  echo '請先執行 ./scripts/setup-backend.sh 並在 frontend 執行 npm ci。' >&2
  exit 1
fi
if [ -x /opt/homebrew/opt/node@24/bin/node ]; then
  PATH=/opt/homebrew/opt/node@24/bin:$PATH
  export PATH
fi
(cd frontend && npm run build)
for demo_option do
  if [ "$demo_option" = "--online" ] && [ -f .env.local ]; then
    set -a
    . ./.env.local
    set +a
    break
  fi
done
exec .venv/bin/python scripts/final_demo.py "$@"
