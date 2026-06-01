#!/bin/bash
set -e

SITE_DIR="/Users/vitaliisemianchuk/Projects/youtube-portfolio"
SERVER="probooking"   # SSH alias from ~/.ssh/config (ubuntu@100.27.210.17)
REMOTE_DIR="/var/www/youtube"

echo "=== Fetching latest YouTube stats ==="
cd /Users/vitaliisemianchuk/Projects/global-talent/analytics
source ../quiz-video-generator/venv/bin/activate
python3 fetch_all_channels.py

echo "=== Copying stats to site ==="
cp /Users/vitaliisemianchuk/Projects/global-talent/analytics/channel_data.json \
   "$SITE_DIR/data/channel_data.json"

echo "=== Ensuring remote directory exists ==="
ssh "$SERVER" "sudo mkdir -p $REMOTE_DIR && sudo chown ubuntu:ubuntu $REMOTE_DIR"

echo "=== Deploying to server ==="
rsync -avz --delete \
  --exclude '.git' \
  --exclude 'deploy.sh' \
  --exclude 'youtube-portfolio-site.md' \
  --exclude '.DS_Store' \
  --exclude 'node_modules' \
  "$SITE_DIR/" "$SERVER:$REMOTE_DIR/"

echo "=== Done! Stats updated and deployed ==="
echo "Site deployed to $SERVER:$REMOTE_DIR"
