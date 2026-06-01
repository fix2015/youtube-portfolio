# YouTube Automation Portfolio Site — Build Spec

## Concept

A portfolio website showcasing that with Claude AI and smart automation, anyone can build and scale multiple YouTube channels simultaneously. We've built **6 YouTube channels** across completely different niches — all powered by automated pipelines that generate topics, create videos, and upload them on schedule. The site demonstrates our expertise and offers this as a service.

**Core message:** "We built 6 YouTube channels, 970+ videos, 142K+ views — all automated with AI. We can build one for you too."

**Target audience:** Content creators, businesses, and entrepreneurs who want a YouTube presence without the manual grind.

---

## Hosting & Deployment

### Infrastructure: Prof-Booking (SSH)

The site will be hosted on the existing SSH Pro Booking infrastructure.

**Project location (local Mac):**

```
/Users/vitaliisemianchuk/Projects/prof-booking-fix
```

**Deployment keys and SSH config** can be found inside the prof-booking-fix project. Check:

```
/Users/vitaliisemianchuk/Projects/prof-booking-fix/.env
/Users/vitaliisemianchuk/Projects/prof-booking-fix/deploy.sh
/Users/vitaliisemianchuk/Projects/prof-booking-fix/package.json
```

### Domain

Use a subdomain or path on the existing prof-booking domain, e.g.:

- `youtube.prof-booking.com`  
- `channels.prof-booking.com`
- Or a dedicated route within the existing app: `/youtube-automation`

---

## Stats Data Source & Auto-Update

### Data file

All channel stats come from a single JSON file that is already maintained by our analytics pipeline:

```
/Users/vitaliisemianchuk/Projects/global-talent/analytics/channel_data.json
```

This is the same file that powers our internal YouTube Channel Dashboard artifact. It contains subscribers, views, video counts, top videos, and per-video stats for all 6 channels.

### Fetching fresh data

Run the existing fetch script before each deploy:

```bash
cd /Users/vitaliisemianchuk/Projects/global-talent/analytics
source ../quiz-video-generator/venv/bin/activate
python3 fetch_all_channels.py
```

This authenticates with each channel's YouTube API token and writes updated stats to `channel_data.json`.

### Auto-update deploy script

Create a `deploy.sh` in the portfolio site project that runs the fetch and deploys in one step:

```bash
#!/bin/bash
set -e

echo "=== Fetching latest YouTube stats ==="
cd /Users/vitaliisemianchuk/Projects/global-talent/analytics
source ../quiz-video-generator/venv/bin/activate
python3 fetch_all_channels.py

echo "=== Copying stats to site ==="
cp /Users/vitaliisemianchuk/Projects/global-talent/analytics/channel_data.json \
   /Users/vitaliisemianchuk/Projects/prof-booking-fix/public/data/channel_data.json

echo "=== Building site ==="
cd /Users/vitaliisemianchuk/Projects/prof-booking-fix
npm run build

echo "=== Deploying ==="
# Use existing prof-booking deploy method (SSH/rsync/git push)
# Example:
# rsync -avz --delete dist/ user@server:/var/www/youtube-portfolio/
# Or:
# git add -A && git commit -m "Update stats $(date +%Y-%m-%d)" && git push

echo "=== Done! Stats updated and deployed ==="
```

### Stats processing for the site

The site should read `channel_data.json` at build time (SSG) or at runtime (client-side fetch) and extract:

```javascript
// Example: parse channel_data.json for display
const data = await fetch('/data/channel_data.json').then(r => r.json());

const totals = {
  channels: data.channels.length,
  subscribers: data.channels.reduce((s, c) => s + (c.subscribers || 0), 0),
  views: data.channels.reduce((s, c) => s + (c.total_views || 0), 0),
  videos: data.channels.reduce((s, c) => s + (c.total_videos || 0), 0),
  lastUpdated: data.fetched_at
};

// Per-channel stats
const channels = data.channels.map(ch => ({
  name: ch.name,
  category: ch.category,
  subscribers: ch.subscribers,
  views: ch.total_views,
  publicVideos: ch.public_videos,
  scheduledVideos: ch.scheduled_videos,
  avgViews: ch.avg_views_per_video,
  topVideos: (ch.top_videos || []).slice(0, 3),
  likes: ch.total_likes,
  comments: ch.total_comments
}));
```

---

## Site Structure

### Page 1: Landing / Hero

**Hero section with live counters:**

| Metric | Current Value (June 1, 2026) |
|--------|------------------------------|
| YouTube Channels Built | 6 |
| Total Videos Created | 972 |
| Total Views | 142,207 |
| Total Subscribers | 1,064 |

These numbers pull from `channel_data.json` and update every deploy.

**Headline:** "We Build Automated YouTube Channels with AI"

**Subheadline:** "6 channels. 970+ videos. 142K+ views. All generated, rendered, and uploaded by automated pipelines powered by Claude AI. Zero manual editing."

**CTA:** "See Our Channels" / "Build Your Channel"

---

### Page 2: Our Channels

Each channel gets a card/section with:

---

#### Channel 1: Remastered History

- **Niche:** Historical footage & photos restored to 4K with AI
- **Category:** History / Education
- **Subscribers:** 72
- **Total Views:** 81,364
- **Public Videos:** 126 (+29 scheduled)
- **Avg Views/Video:** 417
- **Total Likes:** 597 | Comments: 26
- **Created:** May 6, 2026 (less than 1 month old!)
- **Best performer:** "144p to 4K — Moon Landing Apollo 11 1969" — 2,718 views

**What makes it special:**
- Dual pipeline: photo restoration + footage colorization
- AI upscaling from 144p to 4K using Flux 2 Pro and GPT-image-1
- Automated Ken Burns zoom effect, wipe transitions, cinematic audio
- Sources: Wikimedia Commons (photos) + Archive.org (footage)
- 81K views in under a month — our fastest-growing channel

**Pipeline:** Topic generation → Image/footage fetch → AI upscale → PIL frame render → FFmpeg encode → YouTube upload (3/day)

**Project folder:** `/Users/vitaliisemianchuk/Projects/global-talent/history-4k-channel/`

**Assets for site:**
- Sample before/after images: `history-4k-channel/images/` (originals) and `history-4k-channel/images_4k/` (4K results)
- Top video thumbnails can be pulled from YouTube API
- Video embed: `https://youtube.com/watch?v=nKU2E_itIT8` (Moon Landing)

---

#### Channel 2: JS Mentor UK (Vitalii Semianchuk)

- **Niche:** JavaScript tutorials, coding tips, AI tools for developers
- **Category:** Coding / Tech
- **Subscribers:** 600
- **Total Views:** 34,572
- **Public Videos:** 254 (+27 scheduled)
- **Avg Views/Video:** 123
- **Total Likes:** 435 | Comments: 12
- **Created:** March 8, 2008 (reactivated with automation in 2025)
- **Best performer:** "Firebase Realtime Database Explained" — 4,405 views

**What makes it special:**
- TikTok-style Shorts with animated avatar lip-sync
- AI-generated scripts covering JS fundamentals, interview prep, AI tools
- Topics analyzed by performance data — Firebase/practical content gets 4K+ views
- 280 total videos, mix of manual early content and 200+ automated Shorts

**Pipeline:** Topic JSON → `npx generate-video` (avatar + captions + code overlay) → YouTube upload (scheduled 6hrs apart)

**Project folder:** `/Users/vitaliisemianchuk/Projects/global-talent/tiktok-bot/`

**Assets for site:**
- Avatar frames: `tiktok-bot/avatar_frames/avatar_portrait.png`
- JS logo: `tiktok-bot/js_logo.png`
- Preview background: `tiktok-bot/preview_bg.png`
- Video embed: `https://youtube.com/watch?v=qqQczJd3j5k` (Firebase)

---

#### Channel 3: JungleGuess

- **Niche:** "Guess The ___" photo quiz games for kids & families
- **Category:** Quiz / Entertainment
- **Subscribers:** 39
- **Total Views:** 15,630
- **Public Videos:** 121 (+88 scheduled)
- **Avg Views/Video:** 95
- **Total Likes:** 33
- **Created:** April 22, 2026
- **Best performer:** "Guess The Animal! (Easy)" — 1,562 views

**What makes it special:**
- Made-for-kids content, family-friendly quizzes
- 110+ topic categories (animals, food, vehicles, landmarks, sports, etc.)
- Fully procedural audio: xylophone melody, bass, drums at 132 BPM — no external audio files
- Subscribe slides inserted every 3-5 questions, end screen for engagement
- 88 videos scheduled and ready — content pipeline months ahead

**Pipeline:** Pexels/Pixabay photo fetch → Playwright HTML-to-PNG frames → Procedural audio generation → FFmpeg encode → YouTube upload (3/day)

**Project folder:** `/Users/vitaliisemianchuk/Projects/global-talent/guess-quiz-generator/`

**Assets for site:**
- Subscribe background: `guess-quiz-generator/assets/subscribe_bg.png`
- End screen: `guess-quiz-generator/assets/end_screen.png`
- Sample quiz images: `guess-quiz-generator/images/`
- Video embed: `https://youtube.com/watch?v=DkV1FunymBs` (Guess The Animal Easy)

---

#### Channel 4: Stats Showdown (Ranked Stats)

- **Niche:** Animated bar-chart race comparisons (GDP, speed, population, etc.)
- **Category:** Stats / Education
- **Subscribers:** 5
- **Total Views:** 5,450
- **Public Videos:** 121
- **Avg Views/Video:** 38
- **Total Likes:** 26
- **Created:** May 2, 2026
- **Best performer:** "The Richest Twitch Streamers" — 328 views

**What makes it special:**
- Cinematic animated bar charts with HSL color grading (gold/orange/red for top 3)
- Full videos (landscape) auto-split into 2-6 vertical Shorts
- Voiceover facts with edge-tts, procedural background music at 90 BPM
- 60fps smooth animations with ease-in/out speed curves
- Dual upload: full videos + Shorts from same source

**Pipeline:** Topic generation → Wikipedia/DuckDuckGo photo fetch → edge-tts + procedural audio → Playwright 60fps render → FFmpeg → Split Shorts → YouTube upload (full: 2/day, Shorts: 3/day)

**Project folder:** `/Users/vitaliisemianchuk/Projects/global-talent/stats-channel/`

**Assets for site:**
- Sample topic photos: `stats-channel/photos/`
- Video embed: Top performing Shorts from channel

---

#### Channel 5: Words That Built Empires (BuiltEmpires)

- **Niche:** Inspirational quote Shorts with cinematic backgrounds
- **Category:** Quotes / Motivation
- **Subscribers:** 343
- **Total Views:** 4,276
- **Public Videos:** 113 (+53 scheduled)
- **Avg Views/Video:** 38
- **Total Likes:** 20
- **Created:** April 30, 2015 (reactivated with automation)
- **Best performer:** "Kanye West — Everything I'm Not..." — 142 views

**What makes it special:**
- 343 subscribers — strong base from quotes niche
- SEO-optimized titles and tags (200 topics generated with improved metadata)
- Full branding set: custom logo, banner, video background, preview background
- 53 videos scheduled — months of content in the pipeline

**Pipeline:** Quote topic generation → AI background image → Video render with text overlay → YouTube upload (5/day)

**Project folder:** `/Users/vitaliisemianchuk/Projects/global-talent/quotes-channel/`

**Assets for site (best branding set):**
- Channel logo: `quotes-channel/logo.png`
- Channel banner: `quotes-channel/banner.png`
- Video background: `quotes-channel/video_bg.png`
- Preview background: `quotes-channel/preview_bg.png`

---

#### Channel 6: DreamPick TV

- **Niche:** "Choose Your Dream" pick-one quiz games for kids
- **Category:** Quiz / Kids
- **Subscribers:** 5
- **Total Views:** 915
- **Public Videos:** 126 (+26 scheduled)
- **Avg Views/Video:** 7
- **Total Likes:** 32
- **Created:** April 21, 2026
- **Best performer:** "Pick Star — Choose Your Dream Quiz!" — 75 views

**What makes it special:**
- Kids-focused "choose your dream" format (pick between 2-3 options)
- AI-generated dream scenario images (DALL-E 3)
- Mystery box reveals, subscribe slides, end screens
- First channel we built — proof of concept for the entire automation system

**Pipeline:** Topic generation → DALL-E 3 image generation → Playwright HTML-to-PNG frames → FFmpeg encode → YouTube upload (3/day)

**Project folder:** `/Users/vitaliisemianchuk/Projects/global-talent/quiz-video-generator/`

**Assets for site:**
- Mystery box graphic: `quiz-video-generator/assets/mystery_box.png`
- End screen: `quiz-video-generator/assets/end_screen.png`
- Subscribe background: `quiz-video-generator/assets/subscribe_bg.png`

---

### Page 3: How It Works

**Section: The Automation Pipeline**

Every channel follows the same 5-stage pattern — fully automated, no manual video editing:

```
1. GENERATE TOPICS
   Claude AI / GPT-4 generates topic ideas, scripts, titles, tags
   Output: JSON files with all metadata

2. FETCH ASSETS
   Automated image/photo/footage sourcing
   Sources: Pexels, Pixabay, Wikimedia, Archive.org, AI generation (DALL-E, Flux, GPT-image)

3. RENDER VIDEO
   Playwright (HTML→PNG frames) or PIL (pixel-level rendering)
   Procedural audio: edge-tts voiceover + generated music/SFX
   FFmpeg: frame composition, audio mixing, final MP4

4. UPLOAD & SCHEDULE
   YouTube Data API v3 with OAuth2
   Automated scheduling: 3-5 videos/day per channel
   SEO: titles, descriptions, tags, thumbnails — all automated

5. MONITOR & OPTIMIZE
   Analytics dashboard tracks all 6 channels
   Performance data feeds back into topic generation
   Best-performing formats get more content
```

**Section: The Tech Stack**

| Component | Technology |
|-----------|-----------|
| AI Scripting | Claude AI (Anthropic), GPT-4 (OpenAI) |
| Image Generation | DALL-E 3, Flux 2 Pro, GPT-image-1 |
| Image Upscaling | Flux 2 Pro ($0.045/img), Flux Schnell ($0.005/img) |
| Text-to-Speech | edge-tts (Microsoft, 400+ voices, free) |
| Video Rendering | Playwright + FFmpeg, PIL/Pillow + FFmpeg |
| Audio | Procedural WAV generation (no external audio files) |
| Upload | YouTube Data API v3, OAuth2 |
| Analytics | Custom Python scripts + JSON data |
| Orchestration | Bash scripts, Python pipelines |
| Hosting | Node.js (Prof-Booking SSH) |

**Section: What Claude AI Does**

Claude is the brain behind the operation:
- Generates topic ideas based on niche research and trending content
- Writes video scripts optimized for engagement (hooks, pacing, CTAs)
- Creates SEO metadata (titles, descriptions, tags) for maximum discoverability
- Analyzes channel performance data to identify what content works best
- Builds and maintains the entire automation codebase
- This portfolio site itself was designed with Claude

---

### Page 4: Service Offering

**Headline:** "We'll Build Your Automated YouTube Channel"

**What you get:**

1. **Channel setup** — Niche research, channel creation, branding (logo, banner, thumbnails)
2. **Content pipeline** — Automated topic generation, asset sourcing, video rendering
3. **Upload automation** — Scheduled uploads (3-5/day), SEO optimization, thumbnail generation
4. **Analytics dashboard** — Track views, subs, engagement across all your content
5. **Ongoing support** — Pipeline maintenance, content strategy updates, performance optimization

**Proven niches we've built:**
- Historical footage restoration (81K views in 1 month)
- Coding tutorials & developer tips (34K views, 600 subs)
- Photo quiz games for kids (15K views, growing fast)
- Animated stats comparisons (5K views in 4 weeks)
- Motivational quotes (4K views, 343 subs)
- Dream pick games for kids (900+ views, newest channel)

**CTA:** Contact form / booking link (integrate with Prof-Booking)

---

### Page 5: Live Stats Dashboard

Embed or recreate the YouTube Channel Dashboard directly on the site. This page shows real-time stats for all 6 channels, pulled from `channel_data.json`:

- Summary cards: total views, total subs, total videos across all channels
- Per-channel cards with subscribers, views, video counts
- Top 5 videos per channel with view counts
- Bar chart comparing channels by views
- "Last updated" timestamp from `fetched_at`

The dashboard HTML already exists and can be adapted:

```
/Users/vitaliisemianchuk/Projects/global-talent/analytics/youtube_dashboard.html
```

---

## File Structure for the Site

```
prof-booking-fix/
├── public/
│   ├── data/
│   │   └── channel_data.json          ← copied from analytics/ on deploy
│   ├── assets/
│   │   ├── channels/
│   │   │   ├── remastered-history/     ← before/after samples, thumbnails
│   │   │   ├── js-mentor/             ← avatar, JS logo
│   │   │   ├── jungleguess/           ← quiz samples
│   │   │   ├── stats-showdown/        ← chart screenshots
│   │   │   ├── builtempires/          ← logo.png, banner.png
│   │   │   └── dreampick/             ← mystery box, quiz samples
│   │   ├── pipeline-diagram.svg       ← 5-stage pipeline visualization
│   │   └── tech-stack-icons/          ← Claude, FFmpeg, Playwright, etc.
│   └── index.html
├── src/
│   ├── pages/
│   │   ├── index.tsx                  ← Landing / Hero with live counters
│   │   ├── channels.tsx               ← All 6 channels detail page
│   │   ├── how-it-works.tsx           ← Pipeline & tech stack
│   │   ├── service.tsx                ← Service offering + booking
│   │   └── dashboard.tsx              ← Live stats dashboard
│   ├── components/
│   │   ├── StatsCounter.tsx           ← Animated number counters
│   │   ├── ChannelCard.tsx            ← Channel display card
│   │   ├── TopVideo.tsx               ← Video thumbnail + stats
│   │   ├── PipelineDiagram.tsx        ← 5-stage visual pipeline
│   │   └── DashboardEmbed.tsx         ← Stats dashboard component
│   └── utils/
│       └── parseChannelData.ts        ← channel_data.json parser
├── deploy.sh                          ← Fetch stats + build + deploy
└── package.json
```

---

## Asset Locations Summary

| Asset | Local Path |
|-------|-----------|
| Channel stats JSON | `/Users/vitaliisemianchuk/Projects/global-talent/analytics/channel_data.json` |
| Fetch script | `/Users/vitaliisemianchuk/Projects/global-talent/analytics/fetch_all_channels.py` |
| Dashboard HTML | `/Users/vitaliisemianchuk/Projects/global-talent/analytics/youtube_dashboard.html` |
| BuiltEmpires logo | `/Users/vitaliisemianchuk/Projects/global-talent/quotes-channel/logo.png` |
| BuiltEmpires banner | `/Users/vitaliisemianchuk/Projects/global-talent/quotes-channel/banner.png` |
| JS Mentor avatar | `/Users/vitaliisemianchuk/Projects/global-talent/tiktok-bot/avatar_frames/avatar_portrait.png` |
| JS Mentor JS logo | `/Users/vitaliisemianchuk/Projects/global-talent/tiktok-bot/js_logo.png` |
| DreamPick mystery box | `/Users/vitaliisemianchuk/Projects/global-talent/quiz-video-generator/assets/mystery_box.png` |
| JungleGuess end screen | `/Users/vitaliisemianchuk/Projects/global-talent/guess-quiz-generator/assets/end_screen.png` |
| History originals | `/Users/vitaliisemianchuk/Projects/global-talent/history-4k-channel/images/` |
| History 4K upscaled | `/Users/vitaliisemianchuk/Projects/global-talent/history-4k-channel/images_4k/` |
| Stats channel photos | `/Users/vitaliisemianchuk/Projects/global-talent/stats-channel/photos/` |
| Prof-Booking project | `/Users/vitaliisemianchuk/Projects/prof-booking-fix/` |
| Credentials (OAuth) | `/Users/vitaliisemianchuk/Projects/global-talent/credentials/` |
| Python venv | `/Users/vitaliisemianchuk/Projects/global-talent/quiz-video-generator/venv/` |

---

## YouTube Channel Links

| Channel | YouTube URL |
|---------|-------------|
| JS Mentor UK | `https://youtube.com/channel/UCSbnm3tJoimkuBTQGuGv_Ug` |
| DreamPick TV | `https://youtube.com/channel/UCYdWH_MqbK52Aa7xUMOqwkQ` |
| JungleGuess | `https://youtube.com/channel/UCIbV198L-fqVm2QnThNsoxA` |
| Words That Built Empires | `https://youtube.com/channel/UCu9TKcFrnRADWWWE9Mn-a9Q` |
| Ranked Stats (Stats Showdown) | `https://youtube.com/channel/UCG1NIVztbqBIJUyLJRHwyMQ` |
| Remastered History | `https://youtube.com/channel/UCNuKVL1waoeUMu8mCNpBynQ` |

---

## Key Selling Points for the Site

1. **Proof over promises** — 6 live channels, 970+ videos, 142K+ views. All verifiable on YouTube.
2. **Speed** — Remastered History hit 81K views in under 1 month. JungleGuess hit 15K views in 5 weeks.
3. **Scale** — One person managing 6 channels simultaneously, 15-20 videos/day across all channels.
4. **Zero manual editing** — Every video is generated, rendered, and uploaded by scripts. No Premiere Pro, no After Effects.
5. **Diverse niches** — History, coding, kids quizzes, stats, quotes, dream games. Proves the system works for any content type.
6. **Cost-efficient** — AI image generation at $0.005-$0.25/image. Free TTS. Free procedural audio. Main costs are API calls.
7. **Built with Claude** — The entire codebase, content strategy, and this site were built in collaboration with Claude AI.

---

## Next Steps

1. Mount the `prof-booking-fix` project folder in Cowork to inspect the existing codebase and deployment setup
2. Determine which framework prof-booking uses (Next.js, Vite, etc.) and plan the page structure
3. Copy branding assets from each channel folder into the site's public directory
4. Build the stats parser component that reads `channel_data.json`
5. Create the deploy script that fetches fresh data and deploys
6. Design and build each page
7. Test the auto-update flow: fetch → copy JSON → build → deploy
