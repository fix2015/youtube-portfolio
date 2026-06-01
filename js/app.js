/* =============================================
   AI YouTube Automation Portfolio — App Logic
   ============================================= */

// Channel metadata (static info not in channel_data.json)
const CHANNEL_META = {
  jsmentor: {
    displayName: 'JS Mentor UK',
    niche: 'JavaScript tutorials, coding tips, AI tools for developers',
    category: 'Coding / Tech',
    icon: '💻',
    color: '#f7df1e',
    youtubeUrl: 'https://youtube.com/channel/UCSbnm3tJoimkuBTQGuGv_Ug',
    highlight: 'TikTok-style Shorts with animated avatar lip-sync. AI-generated scripts covering JS fundamentals, interview prep, and AI tools.',
    pipeline: 'Topic JSON → npx generate-video (avatar + captions + code overlay) → YouTube upload (6hrs apart)',
    special: '280 total videos, mix of manual early content and 200+ automated Shorts',
  },
  dreampick: {
    displayName: 'DreamPick TV',
    niche: '"Choose Your Dream" pick-one quiz games for kids',
    category: 'Quiz / Kids',
    icon: '⭐',
    color: '#f59e0b',
    youtubeUrl: 'https://youtube.com/channel/UCYdWH_MqbK52Aa7xUMOqwkQ',
    highlight: 'Kids-focused "choose your dream" format with AI-generated dream scenario images (DALL-E 3). Mystery box reveals + subscribe slides.',
    pipeline: 'Topic gen → DALL-E 3 images → Playwright HTML→PNG → FFmpeg → YouTube (3/day)',
    special: 'First channel built — proof of concept for the entire automation system',
  },
  jungleguess: {
    displayName: 'JungleGuess',
    niche: '"Guess The ___" photo quiz games for kids & families',
    category: 'Quiz / Entertainment',
    icon: '🌴',
    color: '#22c55e',
    youtubeUrl: 'https://youtube.com/channel/UCIbV198L-fqVm2QnThNsoxA',
    highlight: '110+ topic categories. Fully procedural audio: xylophone melody, bass, drums at 132 BPM — no external audio files needed.',
    pipeline: 'Pexels/Pixabay fetch → Playwright HTML→PNG → Procedural audio → FFmpeg → YouTube (3/day)',
    special: '88 videos scheduled — content pipeline months ahead',
  },
  builtempires: {
    displayName: 'Words That Built Empires',
    niche: 'Inspirational quote Shorts with cinematic backgrounds',
    category: 'Quotes / Motivation',
    icon: '👑',
    color: '#a855f7',
    youtubeUrl: 'https://youtube.com/channel/UCu9TKcFrnRADWWWE9Mn-a9Q',
    highlight: 'SEO-optimized titles and tags (200 topics generated). Full branding: custom logo, banner, video background, preview background.',
    pipeline: 'Quote topic gen → AI background image → Video render with text overlay → YouTube (5/day)',
    special: '343 subscribers — strong base from quotes niche',
  },
  stats_showdown: {
    displayName: 'Stats Showdown',
    niche: 'Animated bar-chart race comparisons (GDP, speed, population)',
    category: 'Stats / Education',
    icon: '📊',
    color: '#06b6d4',
    youtubeUrl: 'https://youtube.com/channel/UCG1NIVztbqBIJUyLJRHwyMQ',
    highlight: 'Cinematic animated bar charts with HSL color grading. Full videos auto-split into 2-6 vertical Shorts. 60fps smooth animations.',
    pipeline: 'Topic gen → Wikipedia/DDG photo fetch → edge-tts + procedural audio → Playwright 60fps → FFmpeg → Split Shorts → YouTube',
    special: 'Dual upload: full landscape videos + vertical Shorts from same source',
  },
  history4k: {
    displayName: 'Remastered History',
    niche: 'Historical footage & photos restored to 4K with AI',
    category: 'History / Education',
    icon: '🎞️',
    color: '#ef4444',
    youtubeUrl: 'https://youtube.com/channel/UCNuKVL1waoeUMu8mCNpBynQ',
    highlight: 'AI upscaling from 144p to 4K using Flux 2 Pro and GPT-image-1. Automated Ken Burns zoom, wipe transitions, cinematic audio.',
    pipeline: 'Topic gen → Image/footage fetch → AI upscale → PIL frame render → FFmpeg → YouTube (3/day)',
    special: '81K views in under a month — our fastest-growing channel',
  }
};

// ——— Utilities ———

function formatNumber(num) {
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  return num.toLocaleString();
}

function animateCounter(el, target, duration = 2000) {
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (target - start) * eased);
    el.textContent = formatNumber(current);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// ——— Data Loading ———

async function loadChannelData() {
  try {
    const resp = await fetch('data/channel_data.json');
    if (!resp.ok) throw new Error('Failed to load data');
    return await resp.json();
  } catch (err) {
    console.error('Could not load channel data:', err);
    return null;
  }
}

// ——— Render Functions ———

function renderHeroStats(data) {
  if (!data || !data.channels) return;

  const channels = data.channels;
  const totals = {
    channels: channels.length,
    videos: channels.reduce((s, c) => s + (c.total_videos || 0), 0),
    views: channels.reduce((s, c) => s + (c.total_views || 0), 0),
    subscribers: channels.reduce((s, c) => s + (c.subscribers || 0), 0),
  };

  document.querySelectorAll('.stat-number').forEach(el => {
    const key = el.dataset.key;
    if (totals[key] !== undefined) {
      el.dataset.target = totals[key];
      animateCounter(el, totals[key]);
    }
  });

  if (data.fetched_at) {
    const date = new Date(data.fetched_at);
    const updated = document.getElementById('heroUpdated');
    if (updated) {
      updated.textContent = `Stats last updated: ${date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
    }
  }
}

function renderChannels(data) {
  if (!data || !data.channels) return;
  const grid = document.getElementById('channelsGrid');
  if (!grid) return;

  // Sort: most views first
  const sorted = [...data.channels].sort((a, b) => (b.total_views || 0) - (a.total_views || 0));

  grid.innerHTML = sorted.map(ch => {
    const meta = CHANNEL_META[ch.slug] || {};
    const topVideo = (ch.top_videos || [])[0];

    return `
      <div class="channel-card animate-in">
        <div class="channel-card-header">
          <div class="channel-thumb" style="border-color: ${meta.color || 'var(--border)'}">
            ${ch.thumbnail
              ? `<img src="${ch.thumbnail}" alt="${meta.displayName || ch.name}" loading="lazy">`
              : `<span>${meta.icon || '📺'}</span>`
            }
          </div>
          <div class="channel-info">
            <h3><a href="${meta.youtubeUrl || '#'}" target="_blank" rel="noopener">${meta.displayName || ch.name}</a></h3>
            <span class="channel-niche">${meta.category || ch.category || 'General'}</span>
          </div>
        </div>
        <div class="channel-card-body">
          <div class="channel-stats-grid">
            <div class="channel-stat">
              <div class="channel-stat-value">${formatNumber(ch.subscribers || 0)}</div>
              <div class="channel-stat-label">Subscribers</div>
            </div>
            <div class="channel-stat">
              <div class="channel-stat-value">${formatNumber(ch.total_views || 0)}</div>
              <div class="channel-stat-label">Views</div>
            </div>
            <div class="channel-stat">
              <div class="channel-stat-value">${ch.public_videos || ch.total_videos || 0}${ch.scheduled_videos ? `<small style="color:var(--text-muted);font-size:0.65rem"> +${ch.scheduled_videos}</small>` : ''}</div>
              <div class="channel-stat-label">Videos</div>
            </div>
          </div>
          <p class="channel-description">${meta.niche || ''}</p>
          ${meta.highlight ? `
            <div class="channel-highlight">
              <div class="channel-highlight-label">What makes it special</div>
              <div class="channel-highlight-value">${meta.highlight}</div>
            </div>
          ` : ''}
          ${topVideo ? `
            <div class="channel-highlight">
              <div class="channel-highlight-label">Top Video</div>
              <div class="channel-highlight-value">"${topVideo.title.substring(0, 60)}${topVideo.title.length > 60 ? '...' : ''}" — ${formatNumber(topVideo.views)} views</div>
            </div>
          ` : ''}
          ${meta.pipeline ? `<div class="channel-pipeline">${meta.pipeline}</div>` : ''}
        </div>
        <div class="channel-card-footer">
          <a href="${meta.youtubeUrl || '#'}" target="_blank" rel="noopener" class="channel-link yt-link">&#9654; YouTube</a>
          ${meta.special ? `<span class="channel-link" style="cursor:default;font-size:0.8rem;color:var(--text-muted)">${meta.special}</span>` : ''}
        </div>
      </div>
    `;
  }).join('');
}

function renderDashboard(data) {
  if (!data || !data.channels) return;

  const channels = data.channels;
  const totals = {
    views: channels.reduce((s, c) => s + (c.total_views || 0), 0),
    subs: channels.reduce((s, c) => s + (c.subscribers || 0), 0),
    videos: channels.reduce((s, c) => s + (c.total_videos || 0), 0),
    likes: channels.reduce((s, c) => s + (c.total_likes || 0), 0),
  };

  // Summary cards
  const summary = document.getElementById('dashboardSummary');
  if (summary) {
    summary.innerHTML = `
      <div class="summary-card animate-in">
        <div class="summary-value">${formatNumber(totals.views)}</div>
        <div class="summary-label">Total Views</div>
      </div>
      <div class="summary-card animate-in">
        <div class="summary-value">${formatNumber(totals.subs)}</div>
        <div class="summary-label">Total Subscribers</div>
      </div>
      <div class="summary-card animate-in">
        <div class="summary-value">${formatNumber(totals.videos)}</div>
        <div class="summary-label">Total Videos</div>
      </div>
      <div class="summary-card animate-in">
        <div class="summary-value">${formatNumber(totals.likes)}</div>
        <div class="summary-label">Total Likes</div>
      </div>
    `;
  }

  // Per-channel cards
  const grid = document.getElementById('dashboardGrid');
  if (grid) {
    const sorted = [...channels].sort((a, b) => (b.total_views || 0) - (a.total_views || 0));
    grid.innerHTML = sorted.map(ch => {
      const meta = CHANNEL_META[ch.slug] || {};
      const topVideos = (ch.top_videos || []).slice(0, 3);

      return `
        <div class="dash-card animate-in">
          <div class="dash-card-header">
            <span class="dash-card-name">${meta.icon || '📺'} ${meta.displayName || ch.name}</span>
            <span class="dash-card-subs">${formatNumber(ch.subscribers || 0)} subs</span>
          </div>
          <div class="dash-card-stats">
            <div class="dash-stat">
              <div class="dash-stat-val">${formatNumber(ch.total_views || 0)}</div>
              <div class="dash-stat-lbl">Views</div>
            </div>
            <div class="dash-stat">
              <div class="dash-stat-val">${ch.public_videos || 0}</div>
              <div class="dash-stat-lbl">Videos</div>
            </div>
            <div class="dash-stat">
              <div class="dash-stat-val">${ch.avg_views_per_video || 0}</div>
              <div class="dash-stat-lbl">Avg Views</div>
            </div>
          </div>
          ${topVideos.length ? `
            <div class="dash-top-videos">
              <h4>Top Videos</h4>
              ${topVideos.map(v => `
                <div class="dash-video">
                  <span class="dash-video-title">${v.title}</span>
                  <span class="dash-video-views">${formatNumber(v.views)}</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  // Bar chart
  renderViewsChart(channels);
}

function renderViewsChart(channels) {
  const container = document.getElementById('viewsChart');
  if (!container) return;

  const sorted = [...channels].sort((a, b) => (b.total_views || 0) - (a.total_views || 0));
  const maxViews = sorted[0]?.total_views || 1;

  container.innerHTML = sorted.map(ch => {
    const meta = CHANNEL_META[ch.slug] || {};
    const pct = ((ch.total_views || 0) / maxViews * 100).toFixed(1);

    return `
      <div class="chart-bar-row">
        <span class="chart-label">${meta.icon || ''} ${meta.displayName || ch.name}</span>
        <div class="chart-bar-wrapper">
          <div class="chart-bar" style="width: 0%; background: linear-gradient(90deg, ${meta.color || '#7c3aed'}, ${meta.color || '#7c3aed'}88)" data-width="${pct}">
            <span class="chart-bar-value">${formatNumber(ch.total_views || 0)}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Animate bars after render
  requestAnimationFrame(() => {
    container.querySelectorAll('.chart-bar').forEach(bar => {
      bar.style.width = bar.dataset.width + '%';
    });
  });
}

// ——— Navigation ———

function initNav() {
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');

  // Scroll effect
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Mobile toggle
  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
    toggle.classList.toggle('active');
  });

  // Close mobile menu on link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.classList.remove('active');
    });
  });
}

// ——— Scroll Animations ———

function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.animate-in').forEach(el => observer.observe(el));
}

// ——— Contact Form ———

function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    // For now, show a success message (integrate with backend later)
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Message Sent!';
    btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.disabled = false;
      form.reset();
    }, 3000);

    // Log for development
    console.log('Contact form submission:', data);
  });
}

// ——— Init ———

document.addEventListener('DOMContentLoaded', async () => {
  initNav();
  initContactForm();

  // Set footer year
  document.getElementById('footerYear').textContent = new Date().getFullYear();

  // Load and render data
  const data = await loadChannelData();
  if (data) {
    renderHeroStats(data);
    renderChannels(data);
    renderDashboard(data);
  }

  // Init scroll animations after content is rendered
  requestAnimationFrame(() => {
    initScrollAnimations();
  });
});
