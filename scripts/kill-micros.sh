#!/usr/bin/env bash
set -euo pipefail

# Ports for microservices (override with env vars if needed)
USERS_PORT="${USERS_PORT:-4001}"
TX_PORT="${TX_PORT:-4002}"

kill_by_port() {
  local PORT="$1"
  # macOS: lsof -ti :PORT -> PIDs
  local PIDS
  PIDS=$(lsof -ti tcp:"$PORT" || true)
  if [[ -n "$PIDS" ]]; then
    echo "Killing processes on port $PORT: $PIDS"
    kill -9 $PIDS || true
  else
    echo "No processes found on port $PORT"
  fi
}

kill_by_port "$USERS_PORT"
kill_by_port "$TX_PORT"

echo "Done."
