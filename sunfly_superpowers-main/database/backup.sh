#!/bin/bash
BACKUP_DIR="$(dirname "$0")/backups"
mkdir -p "$BACKUP_DIR"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
cp "$(dirname "$0")/sunfly.db" "$BACKUP_DIR/sunfly_$TIMESTAMP.db"
ls -t "$BACKUP_DIR"/sunfly_*.db 2>/dev/null | tail -n +31 | xargs rm -f 2>/dev/null
echo "Backup: $BACKUP_DIR/sunfly_$TIMESTAMP.db"
