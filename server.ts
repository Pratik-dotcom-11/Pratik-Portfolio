import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import {createServer as createViteServer} from 'vite';

dotenv.config();

const PORT = 3000;
const GITHUB_USERNAME = (process.env.GITHUB_USERNAME || 'Pratik-dotcom-11').replace(/[^a-zA-Z0-9-]/g, '') || 'Pratik-dotcom-11';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MANUAL_REFRESH_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
const CACHE_DIR = path.join(os.tmpdir(), 'pratik-portfolio-cache');
const GITHUB_CACHE_FILE = path.join(CACHE_DIR, `github-${GITHUB_USERNAME}.json`);
const CONTACT_LOG_FILE = path.join(CACHE_DIR, 'contact-submissions.json');

interface CachedGitHubEntry {
  timestamp: number;
  manualRefreshTimestamp?: number;
  data: any;
}

let memoryCache: CachedGitHubEntry | null = null;
const contactRateLimiter = new Map<string, number[]>();

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3B82F6',
  JavaScript: '#F59E0B',
  Python: '#06B6D4',
  C: '#8B5CF6',
  HTML: '#EC4899',
  CSS: '#6366F1',
  Other: '#94A3B8',
};

function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, {recursive: true});
  }
}

function readDiskCache(): CachedGitHubEntry | null {
  try {
    if (!fs.existsSync(GITHUB_CACHE_FILE)) return null;
    const raw = fs.readFileSync(GITHUB_CACHE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as CachedGitHubEntry;
    if (parsed && typeof parsed.timestamp === 'number' && parsed.data) {
      return parsed;
    }
  } catch {
    // Ignore corrupted cache
  }
  return null;
}

function writeDiskCache(entry: CachedGitHubEntry): void {
  try {
    ensureCacheDir();
    fs.writeFileSync(GITHUB_CACHE_FILE, JSON.stringify(entry), 'utf-8');
  } catch {
    // Non-fatal if cache cannot be written
  }
}

function mapEventLabel(type: string, payload: any): string {
  switch (type) {
    case 'PushEvent': {
      const count = Array.isArray(payload?.commits) ? payload.commits.length : 1;
      return count > 1 ? `Pushed ${count} commits` : 'Pushed commit';
    }
    case 'CreateEvent':
      return payload?.ref_type === 'repository'
        ? 'Created repository'
        : `Created ${payload?.ref_type || 'branch'}`;
    case 'WatchEvent':
      return 'Starred repository';
    case 'ForkEvent':
      return 'Forked repository';
    case 'PullRequestEvent':
      return `${payload?.action || 'Updated'} pull request`;
    case 'IssuesEvent':
      return `${payload?.action || 'Updated'} issue`;
    default:
      return type.replace(/Event$/, '') + ' activity';
  }
}

async function fetchContributionsGraphQL(username: string, token: string) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Pratik-Ghosh-Portfolio',
    },
    body: JSON.stringify({query, variables: {login: username}}),
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`GraphQL HTTP ${response.status}`);
  }

  const json = (await response.json()) as any;
  const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) {
    throw new Error('Missing contributionCalendar in GraphQL response');
  }

  const levelMap: Record<string, 0 | 1 | 2 | 3 | 4> = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  const days = calendar.weeks.flatMap((week: any) =>
    week.contributionDays.map((day: any) => ({
      date: day.date,
      count: Number(day.contributionCount) || 0,
      level: levelMap[day.contributionLevel] ?? 0,
    }))
  );

  return {
    totalLastYear: Number(calendar.totalContributions) || 0,
    days,
    source: 'graphql' as const,
  };
}

async function fetchContributionsPublic(username: string) {
  const response = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
    {
      headers: {'User-Agent': 'Pratik-Ghosh-Portfolio'},
      signal: AbortSignal.timeout(8000),
    }
  );
  if (!response.ok) {
    throw new Error(`Public calendar HTTP ${response.status}`);
  }
  const json = (await response.json()) as any;
  const rawDays = Array.isArray(json?.contributions) ? json.contributions : [];
  const totalLastYear =
    typeof json?.total?.lastYear === 'number'
      ? json.total.lastYear
      : rawDays.reduce((acc: number, item: any) => acc + (Number(item?.count) || 0), 0);

  return {
    totalLastYear,
    days: rawDays.map((d: any) => ({
      date: String(d.date),
      count: Number(d.count) || 0,
      level: Math.min(4, Math.max(0, Number(d.level) || 0)) as 0 | 1 | 2 | 3 | 4,
    })),
    source: 'public-calendar' as const,
  };
}

async function buildFreshGitHubPayload() {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Pratik-Ghosh-Portfolio',
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const [userRes, reposRes, eventsRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }),
    fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?per_page=100&sort=updated`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }),
    fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/events/public?per_page=12`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }),
  ]);

  if (!userRes.ok || !reposRes.ok) {
    throw new Error(`GitHub REST failed (${userRes.status}/${reposRes.status})`);
  }

  const userJson = (await userRes.json()) as any;
  const reposJson = (await reposRes.json()) as any[];
  const eventsJson = eventsRes.ok ? ((await eventsRes.json()) as any[]) : [];

  let contributions: {
    totalLastYear: number | null;
    days: Array<{date: string; count: number; level: 0 | 1 | 2 | 3 | 4}>;
    source: 'graphql' | 'public-calendar' | 'unavailable';
  } = {
    totalLastYear: null,
    days: [],
    source: 'unavailable',
  };

  if (token) {
    try {
      contributions = await fetchContributionsGraphQL(GITHUB_USERNAME, token);
    } catch {
      try {
        contributions = await fetchContributionsPublic(GITHUB_USERNAME);
      } catch {
        // Keep unavailable fallback
      }
    }
  } else {
    try {
      contributions = await fetchContributionsPublic(GITHUB_USERNAME);
    } catch {
      // Keep unavailable fallback
    }
  }

  const repos = (Array.isArray(reposJson) ? reposJson : [])
    .filter((r) => !r.fork)
    .map((r) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      htmlUrl: r.html_url,
      homepage: r.homepage && String(r.homepage).trim().length > 0 ? String(r.homepage).trim() : null,
      description: r.description || null,
      language: r.language || null,
      topics: Array.isArray(r.topics) ? r.topics : [],
      stargazersCount: Number(r.stargazers_count) || 0,
      forksCount: Number(r.forks_count) || 0,
      pushedAt: r.pushed_at,
      updatedAt: r.updated_at,
    }));

  const langCounts = new Map<string, number>();
  for (const repo of repos) {
    const lang = repo.language || 'Other';
    langCounts.set(lang, (langCounts.get(lang) || 0) + 1);
  }
  const totalLangRepos = Array.from(langCounts.values()).reduce((sum, val) => sum + val, 0) || 1;
  const languages = Array.from(langCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / totalLangRepos) * 100),
      color: LANGUAGE_COLORS[name] || LANGUAGE_COLORS.Other,
    }));

  const recentActivity = (Array.isArray(eventsJson) ? eventsJson : []).slice(0, 6).map((evt) => ({
    id: String(evt.id),
    type: String(evt.type),
    repoName: String(evt.repo?.name || `${GITHUB_USERNAME}`),
    repoUrl: `https://github.com/${evt.repo?.name || GITHUB_USERNAME}`,
    actionLabel: mapEventLabel(String(evt.type), evt.payload),
    createdAt: String(evt.created_at),
  }));

  const now = Date.now();
  return {
    available: true,
    stale: false,
    cachedAt: new Date(now).toISOString(),
    nextRefreshAt: new Date(now + CACHE_TTL_MS).toISOString(),
    profile: {
      login: userJson.login,
      name: userJson.name || 'Pratik Ghosh',
      bio: userJson.bio || null,
      avatarUrl: userJson.avatar_url,
      htmlUrl: userJson.html_url,
      publicRepos: Number(userJson.public_repos) || repos.length,
      followers: Number(userJson.followers) || 0,
      following: Number(userJson.following) || 0,
      location: userJson.location || 'Kolkata, India',
    },
    repos,
    languages,
    contributions,
    recentActivity,
  };
}

async function getGitHubData(forceRefresh = false) {
  const now = Date.now();
  if (!memoryCache) {
    memoryCache = readDiskCache();
  }

  if (memoryCache && !forceRefresh && now - memoryCache.timestamp < CACHE_TTL_MS) {
    return memoryCache.data;
  }

  if (
    memoryCache &&
    forceRefresh &&
    memoryCache.manualRefreshTimestamp &&
    now - memoryCache.manualRefreshTimestamp < MANUAL_REFRESH_COOLDOWN_MS
  ) {
    return memoryCache.data;
  }

  try {
    const freshData = await buildFreshGitHubPayload();
    const entry: CachedGitHubEntry = {
      timestamp: now,
      manualRefreshTimestamp: forceRefresh ? now : memoryCache?.manualRefreshTimestamp,
      data: freshData,
    };
    memoryCache = entry;
    writeDiskCache(entry);
    return freshData;
  } catch (err) {
    if (memoryCache?.data) {
      return {
        ...memoryCache.data,
        stale: true,
      };
    }
    return {
      available: false,
      stale: false,
      cachedAt: new Date(now).toISOString(),
      nextRefreshAt: new Date(now + 15 * 60 * 1000).toISOString(),
      profile: null,
      repos: [],
      languages: [],
      contributions: {
        totalLastYear: null,
        days: [],
        source: 'unavailable',
      },
      recentActivity: [],
      error: err instanceof Error ? err.message : 'Unable to reach GitHub API',
    };
  }
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '64kb'}));

  app.get('/api/github', async (req, res) => {
    const force = req.query.refresh === '1';
    const data = await getGitHubData(force);
    res.setHeader('Cache-Control', 'public, max-age=3600, stale-while-revalidate=82800');
    res.json(data);
  });

  app.get('/api/resume/status', (_req, res) => {
    const resumeFile = path.resolve(process.cwd(), 'public', 'resume', 'Pratik_Ghosh_Resume.pdf');
    const available = fs.existsSync(resumeFile);
    res.json({
      available,
      url: available ? '/resume/Pratik_Ghosh_Resume.pdf' : null,
      filename: 'Pratik_Ghosh_Resume.pdf',
    });
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    const recent = (contactRateLimiter.get(clientIp) || []).filter((ts) => now - ts < 15 * 60 * 1000);
    if (recent.length >= 5) {
      res.status(429).json({
        ok: false,
        error: 'Too many submissions. Please wait a few minutes or email pratikghosh161@gmail.com directly.',
      });
      return;
    }

    const honeypot = sanitizeText(req.body?.website, 100);
    if (honeypot.length > 0) {
      res.status(400).json({ok: false, error: 'Invalid submission.'});
      return;
    }

    const name = sanitizeText(req.body?.name, 80);
    const email = sanitizeText(req.body?.email, 120);
    const subject = sanitizeText(req.body?.subject, 120);
    const message = sanitizeText(req.body?.message, 2000);

    if (name.length < 2) {
      res.status(400).json({ok: false, error: 'Please enter your name (at least 2 characters).'});
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ok: false, error: 'Please provide a valid email address.'});
      return;
    }
    if (subject.length < 2) {
      res.status(400).json({ok: false, error: 'Please enter a short subject.'});
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ok: false, error: 'Please write a message of at least 10 characters.'});
      return;
    }

    recent.push(now);
    contactRateLimiter.set(clientIp, recent);

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || 'pratikghosh161@gmail.com';

    if (resendKey) {
      try {
        const mailRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Portfolio Contact <onboarding@resend.dev>',
            to: [toEmail],
            reply_to: email,
            subject: `[Portfolio] ${subject}`,
            text: `From: ${name} <${email}>\n\n${message}`,
          }),
          signal: AbortSignal.timeout(8000),
        });
        if (!mailRes.ok) {
          throw new Error(`Mail relay status ${mailRes.status}`);
        }
        res.json({
          ok: true,
          mode: 'emailed',
          message: 'Message delivered to Pratik Ghosh. Thank you for reaching out.',
        });
        return;
      } catch {
        res.status(502).json({
          ok: false,
          error: 'Email delivery service could not be reached. Please email pratikghosh161@gmail.com directly.',
        });
        return;
      }
    }

    // Store validated submission locally on server when no email relay key is configured
    try {
      ensureCacheDir();
      let existing: any[] = [];
      if (fs.existsSync(CONTACT_LOG_FILE)) {
        existing = JSON.parse(fs.readFileSync(CONTACT_LOG_FILE, 'utf-8'));
        if (!Array.isArray(existing)) existing = [];
      }
      existing.push({
        id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        email,
        subject,
        message,
        receivedAt: new Date(now).toISOString(),
      });
      fs.writeFileSync(CONTACT_LOG_FILE, JSON.stringify(existing.slice(-200), null, 2), 'utf-8');
    } catch {
      // Non-fatal
    }

    res.json({
      ok: true,
      mode: 'recorded',
      message:
        'Your inquiry has been saved on the server. Because live email relay is not configured in this preview environment, you can also send it directly via your email client below.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer();
