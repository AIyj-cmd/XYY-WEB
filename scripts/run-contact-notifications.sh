#!/usr/bin/env bash
set -euo pipefail

# One fixed lock across releases on the same host. All worker starts must use
# this wrapper; only one host may consume a given Directus notification queue.
ROOT=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
LOCK_FILE=${CONTACT_NOTIFICATION_LOCK_FILE:-/var/lib/xyy-contact-notifications/worker.lock}
NODE_EXECUTABLE=${CONTACT_NOTIFICATION_NODE:-node}

command -v flock >/dev/null || { echo '[contact-notifications] flock is required' >&2; exit 1; }
[[ -d $(dirname -- "$LOCK_FILE") ]] || {
  echo '[contact-notifications] provision the private lock directory before startup' >&2
  exit 1
}
cd "$ROOT"
exec flock --nonblock --conflict-exit-code 75 "$LOCK_FILE" env CONTACT_NOTIFICATION_LOCK_HELD=1 "$NODE_EXECUTABLE" scripts/contact-notification-worker.mjs
