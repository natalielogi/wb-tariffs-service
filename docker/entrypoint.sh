#!/usr/bin/env bash
set -e

if [ -n "$GOOGLE_SA_JSON" ]; then
  mkdir -p "$(dirname "$GOOGLE_APPLICATION_CREDENTIALS")"
  echo "$GOOGLE_SA_JSON" > "$GOOGLE_APPLICATION_CREDENTIALS"
fi

node dist/src/runMigrations.js
node dist/src/index.js
