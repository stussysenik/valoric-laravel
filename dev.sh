#!/bin/bash
# Valoric — One dev command to rule them all
set -m

# Cleanup function to kill both servers on exit
cleanup() {
  echo "\n[dev] Shutting down..."
  kill %1 2>/dev/null  # php artisan serve
  kill %2 2>/dev/null  # vite
  wait 2>/dev/null
  exit 0
}

trap cleanup SIGINT SIGTERM EXIT

# Start Laravel in background
php artisan serve &

# Start Vite in background
npx vite &

# Wait for both
wait
