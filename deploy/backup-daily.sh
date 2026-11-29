#!/bin/sh
set -eu
# Local backup, integrity check, then a copy in this application's own Restic repository.
# Does not stop the website and does not touch any other application's repository.
APP_DIR=/opt/chanan-aflalo
STAMP_FILE=/var/lib/chanan-aflalo/last-backup-date
cd "$APP_DIR"
today="$(TZ=Asia/Jerusalem date +%F)"
hour="$(TZ=Asia/Jerusalem date +%H)"
if [ "$hour" -lt 3 ]; then
  echo "waiting_for_0300_israel $today $hour"
  exit 0
fi
mkdir -p /var/lib/chanan-aflalo
if [ "$(cat "$STAMP_FILE" 2>/dev/null || true)" = "$today" ]; then
  echo "already_backed_up $today"
  exit 0
fi

(
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
  python3 - <<'PY'
import os
from urllib.parse import urlparse
url = urlparse(os.environ["DATABASE_URL"])
if url.hostname != "127.0.0.1" or str(url.port) != "5432" or url.path != "/chanan_aflalo":
    raise SystemExit(f"refusing database {url.hostname} {url.port} {url.path}")
print(f"database {url.path} at {url.hostname}:{url.port}")
PY
  sh ./deploy/backup.sh
)
chown -R chanan:chanan /opt/chanan-aflalo/backups

RESTIC_ENV=/etc/chanan-aflalo/restic.env
if [ ! -f "$RESTIC_ENV" ]; then
  printf '%s\n' "$today" > "$STAMP_FILE"
  echo "offsite_not_configured"
  exit 0
fi

(
  set -a
  # shellcheck disable=SC1091
  . "$RESTIC_ENV"
  set +a
  case "${RESTIC_REPOSITORY:-}" in
    *chanan-aflalo*) ;;
    *) echo "refusing offsite repository"; exit 2 ;;
  esac
  restic backup /opt/chanan-aflalo/backups --tag chanan-aflalo --host chanan-aflalo
  restic check
  restic forget --tag chanan-aflalo --keep-daily 14 --prune
)
echo "offsite_complete"
mkdir -p /var/lib/chanan-aflalo
printf '%s\n' "$today" > "$STAMP_FILE"
echo "backup_day $today"
