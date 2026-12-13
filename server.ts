import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import {GoogleGenAI} from '@google/genai';

import {
  PRATIK_VOICE_IDENTITY,
  buildTtsStylePrompt,
  sanitizeVoiceContextId,
  sanitizeVoicePresetId,
} from './src/data/voiceConfig.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY?.trim() || '';

// speechMetadata and speechConfig require v1beta on @google/genai >= 3.0.0
const ttsAi = GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;
const GITHUB_USERNAME =
  (process.env.GITHUB_USERNAME || 'Pratik-dotcom-11').replace(/[^a-zA-Z0-9-]/g, '') ||
  'Pratik-dotcom-11';
const CACHE_SCHEMA_VERSION = 2;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const PARTIAL_RETRY_TTL_MS = 15 * 60 * 1000; // 15 minutes when contribution graph is temporarily unavailable
const MANUAL_REFRESH_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
const CACHE_DIR = path.join(os.tmpdir(), 'pratik-portfolio-cache');
const GITHUB_CACHE_FILE = path.join(CACHE_DIR, `github-${GITHUB_USERNAME}.json`);
const CONTACT_LOG_FILE = path.join(CACHE_DIR, 'contact-submissions.json');

interface CachedGitHubEntry {
  version: number;
  timestamp: number;
  ttlMs: number;
  manualRefreshTimestamp?: number;
  data: any;
}

let memoryCache: CachedGitHubEntry | null = null;
const contactRateLimiter = new Map<string, number[]>();
const ttsMemoryCache = new Map<string, string>();
const ttsInFlight = new Map<string, Promise<string | null>>();
const TTS_CACHE_DIR = path.join(CACHE_DIR, PRATIK_VOICE_IDENTITY.cacheVersion);

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3B82F6',
  JavaScript: '#F59E0B',
  Python: '#06B6D4',
  C: '#8B5CF6',
  HTML: '#EC4899',
  CSS: '#6366F1',
  Other: '#94A3B8',
};

function sanitizeHttpUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Reject invalid URLs
  }
  return null;
}

function sanitizeRepoSlug(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (/^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._-]+$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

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
    if (
      parsed &&
      parsed.version === CACHE_SCHEMA_VERSION &&
      typeof parsed.timestamp === 'number' &&
      parsed.data?.available === true
    ) {
      return parsed;
    }
  } catch {
    // Ignore corrupted or outdated cache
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
      const count = Array.isArray(payload?.commits)
        ? payload.commits.length
        : typeof payload?.size === 'number' && payload.size > 0
          ? payload.size
          : null;
      if (count !== null && count > 0) {
        return count > 1 ? `Pushed ${count} commits` : 'Pushed 1 commit';
      }
      const ref = typeof payload?.ref === 'string' ? payload.ref : '';
      const branch = ref.replace(/^refs\/heads\//, '').trim();
      return branch ? `Pushed to ${branch}` : 'Pushed commits';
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
    case 'ReleaseEvent':
      return `${payload?.action || 'Published'} release`;
    case 'DeleteEvent':
      return `Deleted ${payload?.ref_type || 'branch'}`;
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
  if (Array.isArray(json?.errors) && json.errors.length > 0) {
    throw new Error(String(json.errors[0]?.message || 'GraphQL returned errors'));
  }
  const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar || !Array.isArray(calendar.weeks)) {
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
    (Array.isArray(week?.contributionDays) ? week.contributionDays : []).map((day: any) => ({
      date: String(day.date),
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
  if (rawDays.length === 0) {
    throw new Error('Public calendar returned no contribution days');
  }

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

async function fetchGitHubRestBundle(username: string, token?: string) {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'Pratik-Ghosh-Portfolio',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const [userRes, reposRes, eventsRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
      headers,
      signal: AbortSignal.timeout(8000),
    }),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`,
      {
        headers,
        signal: AbortSignal.timeout(8000),
      }
    ),
    fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=15`,
      {
        headers,
        signal: AbortSignal.timeout(8000),
      }
    ),
  ]);

  return {userRes, reposRes, eventsRes};
}

async function buildFreshGitHubPayload(previousContributions?: any) {
  const configuredToken = process.env.GITHUB_TOKEN?.trim() || '';
  let authMode: 'token' | 'public' = configuredToken ? 'token' : 'public';

  let {userRes, reposRes, eventsRes} = await fetchGitHubRestBundle(
    GITHUB_USERNAME,
    configuredToken || undefined
  );

  // If a configured GITHUB_TOKEN is invalid/expired/rate-limited, retry cleanly without token
  if (configuredToken && (userRes.status === 401 || reposRes.status === 401)) {
    console.warn('Configured GITHUB_TOKEN was rejected by GitHub; falling back to public REST API.');
    authMode = 'public';
    ({userRes, reposRes, eventsRes} = await fetchGitHubRestBundle(GITHUB_USERNAME));
  }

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

  if (configuredToken && authMode === 'token') {
    try {
      contributions = await fetchContributionsGraphQL(GITHUB_USERNAME, configuredToken);
    } catch {
      try {
        contributions = await fetchContributionsPublic(GITHUB_USERNAME);
      } catch {
        // Handled below
      }
    }
  } else {
    try {
      contributions = await fetchContributionsPublic(GITHUB_USERNAME);
    } catch {
      // Handled below
    }
  }

  // If contributions API had a transient hiccup, preserve prior cached calendar instead of blanking it
  const contributionsDegraded = contributions.source === 'unavailable';
  if (
    contributionsDegraded &&
    previousContributions &&
    previousContributions.source !== 'unavailable' &&
    Array.isArray(previousContributions.days) &&
    previousContributions.days.length > 0
  ) {
    contributions = previousContributions;
  }

  const repos = (Array.isArray(reposJson) ? reposJson : [])
    .filter((r) => !r.fork)
    .map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      fullName: String(r.full_name),
      htmlUrl: sanitizeHttpUrl(r.html_url) || `https://github.com/${GITHUB_USERNAME}`,
      homepage: sanitizeHttpUrl(r.homepage),
      description: typeof r.description === 'string' && r.description.trim() ? r.description.trim() : null,
      language: typeof r.language === 'string' && r.language.trim() ? r.language.trim() : null,
      topics: Array.isArray(r.topics) ? r.topics.map(String) : [],
      stargazersCount: Number(r.stargazers_count) || 0,
      forksCount: Number(r.forks_count) || 0,
      pushedAt: String(r.pushed_at),
      updatedAt: String(r.updated_at),
    }))
    .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt));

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

  const recentActivity = (Array.isArray(eventsJson) ? eventsJson : []).slice(0, 6).map((evt) => {
    const safeSlug = sanitizeRepoSlug(evt.repo?.name);
    return {
      id: String(evt.id),
      type: String(evt.type),
      repoName: safeSlug || GITHUB_USERNAME,
      repoUrl: safeSlug ? `https://github.com/${safeSlug}` : `https://github.com/${GITHUB_USERNAME}`,
      actionLabel: mapEventLabel(String(evt.type), evt.payload),
      createdAt: String(evt.created_at),
    };
  });

  const now = Date.now();
  const ttlMs = contributionsDegraded ? PARTIAL_RETRY_TTL_MS : CACHE_TTL_MS;

  return {
    ttlMs,
    payload: {
      available: true,
      stale: false,
      cachedAt: new Date(now).toISOString(),
      nextRefreshAt: new Date(now + ttlMs).toISOString(),
      authMode,
      profile: {
        login: String(userJson.login || GITHUB_USERNAME),
        name: String(userJson.name || userJson.login || GITHUB_USERNAME),
        bio: typeof userJson.bio === 'string' && userJson.bio.trim() ? userJson.bio.trim() : null,
        avatarUrl: sanitizeHttpUrl(userJson.avatar_url) || '',
        htmlUrl: sanitizeHttpUrl(userJson.html_url) || `https://github.com/${GITHUB_USERNAME}`,
        publicRepos:
          typeof userJson.public_repos === 'number' ? userJson.public_repos : repos.length,
        followers: typeof userJson.followers === 'number' ? userJson.followers : 0,
        following: typeof userJson.following === 'number' ? userJson.following : 0,
        location:
          typeof userJson.location === 'string' && userJson.location.trim()
            ? userJson.location.trim()
            : null,
      },
      repos,
      languages,
      contributions,
      recentActivity,
    },
  };
}

async function getGitHubData(forceRefresh = false) {
  const now = Date.now();
  if (!memoryCache) {
    memoryCache = readDiskCache();
  }

  const effectiveTtl = memoryCache?.ttlMs ?? CACHE_TTL_MS;
  if (memoryCache && !forceRefresh && now - memoryCache.timestamp < effectiveTtl) {
    return memoryCache.data;
  }

  if (
    memoryCache &&
    forceRefresh &&
    memoryCache.manualRefreshTimestamp &&
    now - memoryCache.manualRefreshTimestamp < MANUAL_REFRESH_COOLDOWN_MS
  ) {
    return {
      ...memoryCache.data,
      refreshThrottled: true,
    };
  }

  try {
    const {ttlMs, payload} = await buildFreshGitHubPayload(memoryCache?.data?.contributions);
    const entry: CachedGitHubEntry = {
      version: CACHE_SCHEMA_VERSION,
      timestamp: now,
      ttlMs,
      manualRefreshTimestamp: forceRefresh ? now : memoryCache?.manualRefreshTimestamp,
      data: payload,
    };
    memoryCache = entry;
    writeDiskCache(entry);
    return payload;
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
      nextRefreshAt: new Date(now + PARTIAL_RETRY_TTL_MS).toISOString(),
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

function sanitizeSpeechText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .replace(/[^\S\n]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({limit: '64kb'}));
  app.use((err: any, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ok: false, error: 'Invalid JSON request payload.'});
      return;
    }
    next(err);
  });

  app.get('/api/github', async (req, res) => {
    const force = req.query.refresh === '1';
    const data = await getGitHubData(force);
    if (
      force ||
      !data.available ||
      data.stale ||
      data.contributions?.source === 'unavailable'
    ) {
      res.setHeader('Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'private, max-age=300');
    }
    res.json(data);
  });

  app.get('/api/resume/status', (_req, res) => {
    const resumeFile = path.resolve(
      process.cwd(),
      'public',
      'assets',
      'aistudio',
      'Pratik_Ghosh_Resume_2__7ed7c9dd.pdf'
    );
    const available = fs.existsSync(resumeFile);
    res.json({
      available,
      url: available ? '/assets/aistudio/Pratik_Ghosh_Resume_2__7ed7c9dd.pdf' : null,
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
    if (contactRateLimiter.size > 500) {
      for (const [ip, timestamps] of contactRateLimiter.entries()) {
        const active = timestamps.filter((ts) => now - ts < 15 * 60 * 1000);
        if (active.length === 0) contactRateLimiter.delete(ip);
        else contactRateLimiter.set(ip, active);
      }
    }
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

  app.post('/api/avatar/tts', async (req, res) => {
    const rawText = sanitizeSpeechText(
      req.body?.text,
      PRATIK_VOICE_IDENTITY.maxSpeechChars
    );
    if (!rawText) {
      res.status(400).json({ok: false, error: 'Speech text is required.'});
      return;
    }

    if (!ttsAi) {
      res.status(503).json({
        ok: false,
        error: 'Server voice synthesis is not configured. Please check server environment settings.',
      });
      return;
    }

    const sectionId = sanitizeVoiceContextId(req.body?.sectionId);
    const presetId = sanitizeVoicePresetId(req.body?.presetId);
    const stylePrompt = buildTtsStylePrompt(sectionId, presetId);

    const cacheKey = crypto
      .createHash('sha256')
      .update(
        [
          PRATIK_VOICE_IDENTITY.cacheVersion,
          PRATIK_VOICE_IDENTITY.model,
          PRATIK_VOICE_IDENTITY.prebuiltVoiceName,
          sectionId,
          presetId,
          stylePrompt,
          rawText,
        ].join('|')
      )
      .digest('hex')
      .slice(0, 28);

    const voiceMeta = {
      model: PRATIK_VOICE_IDENTITY.model,
      voiceName: PRATIK_VOICE_IDENTITY.prebuiltVoiceName,
      sectionId,
      presetId,
    };

    const memoryHit = ttsMemoryCache.get(cacheKey);
    if (memoryHit) {
      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.json({
        ok: true,
        audioBase64: memoryHit,
        mimeType: 'audio/wav',
        cached: true,
        voice: voiceMeta,
      });
      return;
    }

    const diskPath = path.join(TTS_CACHE_DIR, `${cacheKey}.wav`);
    try {
      if (fs.existsSync(diskPath)) {
        const diskBase64 = fs.readFileSync(diskPath).toString('base64');
        if (diskBase64) {
          ttsMemoryCache.set(cacheKey, diskBase64);
          res.setHeader('Cache-Control', 'private, max-age=86400');
          res.json({
            ok: true,
            audioBase64: diskBase64,
            mimeType: 'audio/wav',
            cached: true,
            voice: voiceMeta,
          });
          return;
        }
      }
    } catch {
      // Proceed to synthesize if disk cache read fails
    }

    try {
      let pending = ttsInFlight.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          const response = await ttsAi.models.generateContent({
            model: PRATIK_VOICE_IDENTITY.model,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: rawText,
                    speechMetadata: {
                      style: stylePrompt,
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: PRATIK_VOICE_IDENTITY.prebuiltVoiceName,
                  },
                },
              },
            },
          });

          const audioBase64 =
            response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
          if (!audioBase64) {
            return null;
          }

          if (ttsMemoryCache.size > 60) {
            const firstKey = ttsMemoryCache.keys().next().value;
            if (firstKey) ttsMemoryCache.delete(firstKey);
          }
          ttsMemoryCache.set(cacheKey, audioBase64);

          try {
            if (!fs.existsSync(TTS_CACHE_DIR)) {
              fs.mkdirSync(TTS_CACHE_DIR, {recursive: true});
            }
            fs.writeFileSync(diskPath, Buffer.from(audioBase64, 'base64'));
          } catch {
            // Non-fatal if disk cache write fails
          }

          return audioBase64;
        })().finally(() => {
          ttsInFlight.delete(cacheKey);
        });
        ttsInFlight.set(cacheKey, pending);
      }

      const audioBase64 = await pending;
      if (!audioBase64) {
        res.status(502).json({ok: false, error: 'Voice model returned empty audio.'});
        return;
      }

      res.setHeader('Cache-Control', 'private, max-age=86400');
      res.json({
        ok: true,
        audioBase64,
        mimeType: 'audio/wav',
        cached: false,
        voice: voiceMeta,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TTS generation failed';
      res.status(502).json({ok: false, error: message});
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ok: false, error: 'API endpoint not found.'});
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portfolio server running at http://localhost:${PORT}`);
  });
}

startServer();
