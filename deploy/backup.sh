#!/bin/sh
set -eu
# Dedicated backup for this application only.
# Usage: DATABASE_URL=... MEDIA_DIR=... BACKUP_DIR=... ./deploy/backup.sh
: "${DATABASE_URL:?}"
: "${MEDIA_DIR:?}"
BACKUP_DIR="${BACKUP_DIR:-/opt/chanan-aflalo/backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$BACKUP_DIR"
pg_dump "$DATABASE_URL" --format=custom --file="$BACKUP_DIR/db-$STAMP.dump"
tar -C "$(dirname "$MEDIA_DIR")" -czf "$BACKUP_DIR/media-$STAMP.tar.gz" "$(basename "$MEDIA_DIR")"
pg_restore --list "$BACKUP_DIR/db-$STAMP.dump" >/dev/null
tar -tzf "$BACKUP_DIR/media-$STAMP.tar.gz" >/dev/null
find "$BACKUP_DIR" -type f -mtime +14 -delete
echo "backup_verified $STAMP"
echo "backup_complete $STAMP"
