# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Static portfolio site showcasing 6 automated YouTube channels built with AI. No build tools or framework — plain HTML/CSS/JS served by Nginx on an EC2 instance behind `youtube.probooking.app`.

## Architecture

- **`index.html`** — Single-page site with sections: Hero (live counters), Channels, How It Works, Live Stats Dashboard, Services, Contact
- **`js/app.js`** — All application logic. Loads `data/channel_data.json` at runtime via fetch, renders channel cards, dashboard stats, and animated bar chart. Contains `CHANNEL_META` object with static per-channel metadata (display names, colors, YouTube URLs, pipeline descriptions)
- **`css/style.css`** — Dark theme with gradient accents. CSS custom properties in `:root`. Responsive breakpoints at 768px and 480px
- **`data/channel_data.json`** — Live stats fetched from YouTube API by an external Python script (`fetch_all_channels.py` in the `global-talent/analytics` project). Contains subscribers, views, video counts, top videos per channel. Keyed by `slug` which maps to `CHANNEL_META`

## Deployment

```bash
# Full deploy: fetch fresh YouTube stats, copy to site, rsync to server
./deploy.sh
```

The deploy script:
1. Runs `fetch_all_channels.py` (in `global-talent/analytics`) to pull fresh YouTube API data
2. Copies the resulting `channel_data.json` into `data/`
3. Rsyncs the site to `probooking:/var/www/youtube` (SSH alias configured in `~/.ssh/config`)

Server: Nginx on EC2, config in `nginx-youtube.conf`. Static assets cached 7 days; `/data/` JSON is never cached.

## Data Flow

Channel slugs in `channel_data.json` (e.g., `jsmentor`, `history4k`, `dreampick`) must match keys in the `CHANNEL_META` object in `js/app.js`. When adding a new channel, add entries in both places.

## Key Files

- `youtube-portfolio-site.md` — Original build spec with channel details, asset locations, and project folder paths for all 6 channel pipelines
