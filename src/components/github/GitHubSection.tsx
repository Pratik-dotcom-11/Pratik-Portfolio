import {useEffect, useMemo, useRef, useState} from 'react';
import {animate, motion, useInView} from 'motion/react';
import {
  Activity,
  ExternalLink,
  FolderGit2,
  GitCommitHorizontal,
  RefreshCw,
  Star,
} from 'lucide-react';
import type {GitHubContributionDay, GitHubPayload} from '../../types/portfolio';
import {PERSONAL_INFO} from '../../data/portfolioData';

interface GitHubSectionProps {
  data: GitHubPayload | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onRefresh: () => void;
}

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#17152B] border-white/5',
  1: 'bg-[#3C2B7A] border-[#7857FF]/35',
  2: 'bg-[#5B3CCF] border-[#7857FF]/55',
  3: 'bg-[#7857FF] border-[#A78BFA]/70',
  4: 'bg-[#00D9FF] border-[#67E8F9]/80',
};

function AnimatedCounter({value}: {value: number | null}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, {once: true, amount: 0.5});
  const [display, setDisplay] = useState<number>(value ?? 0);

  useEffect(() => {
    if (value === null) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !inView) {
      setDisplay(value);
      return;
    }

    const controls = animate(0, value, {
      duration: 1.05,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [value, inView]);

  if (value === null) {
    return <span ref={ref}>—</span>;
  }

  return <span ref={ref}>{display}</span>;
}

function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'});
}

function formatCalendarDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (match) {
    const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
  return formatShortDate(dateStr);
}

function formatRelativeTime(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '';
  const diffDays = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return '1d ago';
  if (diffDays < 30) return `${diffDays}d ago`;
  const months = Math.floor(diffDays / 30);
  return `${months}mo ago`;
}

export function GitHubSection({
  data,
  loading,
  refreshing,
  error,
  onRefresh,
}: GitHubSectionProps) {
  const [hoveredDay, setHoveredDay] = useState<GitHubContributionDay | null>(null);

  const weeks = useMemo(() => {
    const days = data?.contributions?.days || [];
    if (days.length === 0) return [];

    const columns: (GitHubContributionDay | null)[][] = [];
    let currentWeek: (GitHubContributionDay | null)[] = new Array(7).fill(null);

    for (const day of days) {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day.date);
      const utcDay = match
        ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))).getUTCDay()
        : 0;
      if (utcDay === 0 && currentWeek.some((cell) => cell !== null)) {
        columns.push(currentWeek);
        currentWeek = new Array(7).fill(null);
      }
      currentWeek[utcDay] = day;
    }

    if (currentWeek.some((cell) => cell !== null)) {
      columns.push(currentWeek);
    }

    return columns.slice(-53);
  }, [data?.contributions?.days]);

  const recentRepos = useMemo(() => {
    return (data?.repos || []).slice(0, 6);
  }, [data?.repos]);

  const totalLanguageRepos = useMemo(() => {
    return (data?.languages || []).reduce((sum, lang) => sum + lang.count, 0) || 1;
  }, [data?.languages]);

  const profile = data?.profile;

  return (
    <section id="github" className="relative py-16 sm:py-24 lg:py-32 border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{opacity: 0, y: 18}}
          whileInView={{opacity: 1, y: 0}}
          viewport={{once: true, amount: 0.2}}
          transition={{duration: 0.45, ease: [0.16, 1, 0.3, 1]}}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div>
            <p className="text-xs font-mono tracking-wider text-[#00D9FF] mb-3">
              GitHub Activity
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.025em] text-[#F5F3FF]">
              Open Code &amp; Commit Cadence.
            </h2>
            <p className="mt-3 text-sm text-[#A6A2C4] max-w-2xl">
              Live public statistics from{' '}
              <span className="font-mono text-[#F5F3FF]">
                @{profile?.login || 'Pratik-dotcom-11'}
              </span>
              , cached and refreshed automatically every 24 hours.
              {data?.refreshThrottled && (
                <span className="ml-2 font-mono text-xs text-[#A78BFA]">
                  (Recently synced · 5-min refresh cooldown active)
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading || refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-[#A78BFA]/25 bg-[#151326] hover:border-[#00D9FF]/50 px-4 py-2.5 text-xs font-medium text-[#DED8F7] hover:text-[#F5F3FF] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{refreshing ? 'Syncing...' : 'Refresh Data'}</span>
            </button>

            <a
              href={profile?.htmlUrl || PERSONAL_INFO.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7857FF] to-[#5E3DF5] hover:brightness-110 px-4 py-2.5 text-xs font-semibold text-[#F5F3FF] transition-all whitespace-nowrap shrink-0 shadow-[0_6px_22px_rgba(120,87,255,0.28)]"
            >
              <span>View GitHub Profile</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </motion.div>

        {/* Loading State */}
        {loading && !data && (
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4" aria-busy="true">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="h-28 rounded-2xl border border-white/10 bg-[#151326] animate-pulse p-6"
              />
            ))}
          </div>
        )}

        {/* Error / Stale Banner */}
        {(error || data?.stale || (data && !data.available)) && (
          <div className="mt-8 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-5 py-4 text-sm text-amber-200 flex flex-wrap items-center justify-between gap-4">
            <span>
              {data?.stale
                ? 'Showing cached GitHub snapshot while live GitHub API is temporarily unreachable.'
                : 'Live GitHub data could not be retrieved right now. Visit the GitHub profile directly for the latest activity.'}
            </span>
            <a
              href={PERSONAL_INFO.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold underline underline-offset-4 hover:text-white whitespace-nowrap"
            >
              Open github.com/Pratik-dotcom-11
            </a>
          </div>
        )}

        {/* Live GitHub Dashboard */}
        {data?.available && (
          <div className="mt-10 space-y-6">
            {/* Count-up Metrics Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <motion.div
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.4, delay: 0.04}}
                className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-4 sm:p-6 flex flex-col justify-between hover:border-[#7857FF]/55 transition-colors"
              >
                <p className="text-[11px] sm:text-xs font-mono text-[#8E89B0]">Public Repositories</p>
                <p className="mt-2 font-display text-2xl sm:text-4xl font-semibold text-[#F5F3FF] tabular-nums">
                  <AnimatedCounter value={profile?.publicRepos ?? null} />
                </p>
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.4, delay: 0.1}}
                className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-4 sm:p-6 flex flex-col justify-between hover:border-[#00D9FF]/55 transition-colors"
              >
                <p className="text-[11px] sm:text-xs font-mono text-[#8E89B0]">Contributions (Last Year)</p>
                <p className="mt-2 font-display text-2xl sm:text-4xl font-semibold text-[#00D9FF] tabular-nums">
                  <AnimatedCounter value={data.contributions.totalLastYear} />
                </p>
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.4, delay: 0.16}}
                className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-4 sm:p-6 flex flex-col justify-between hover:border-[#7857FF]/55 transition-colors"
              >
                <p className="text-[11px] sm:text-xs font-mono text-[#8E89B0]">Followers</p>
                <p className="mt-2 font-display text-2xl sm:text-4xl font-semibold text-[#F5F3FF] tabular-nums">
                  <AnimatedCounter value={profile?.followers ?? null} />
                </p>
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 14}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.2}}
                transition={{duration: 0.4, delay: 0.22}}
                className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-4 sm:p-6 flex flex-col justify-between hover:border-[#7857FF]/55 transition-colors"
              >
                <p className="text-[11px] sm:text-xs font-mono text-[#8E89B0]">Following</p>
                <p className="mt-2 font-display text-2xl sm:text-4xl font-semibold text-[#F5F3FF] tabular-nums">
                  <AnimatedCounter value={profile?.following ?? null} />
                </p>
              </motion.div>
            </div>

            {/* Contribution Calendar Reveal */}
            <motion.div
              initial={{opacity: 0, y: 16}}
              whileInView={{opacity: 1, y: 0}}
              viewport={{once: true, amount: 0.15}}
              transition={{duration: 0.5, ease: [0.16, 1, 0.3, 1]}}
              className="rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-5 sm:p-7"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F3FF]">
                    Contribution Calendar
                  </h3>
                  <p className="text-xs font-mono text-[#8E89B0] mt-0.5 min-h-[1rem]">
                    {hoveredDay
                      ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? '' : 's'} on ${formatCalendarDate(hoveredDay.date)}`
                      : data.contributions.source !== 'unavailable'
                        ? 'Hover any cell to inspect daily commit activity'
                        : 'Contribution calendar temporarily unavailable'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#8E89B0]">
                  <span>Less</span>
                  {([0, 1, 2, 3, 4] as const).map((lvl) => (
                    <span
                      key={lvl}
                      className={`h-3 w-3 rounded-[3px] border ${LEVEL_CLASSES[lvl]}`}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>

              {weeks.length > 0 ? (
                <>
                  <div className="overflow-x-auto pb-2">
                    <div className="inline-grid grid-flow-col gap-1 min-w-max">
                      {weeks.map((week, wIdx) => (
                        <div key={wIdx} className="grid grid-rows-7 gap-1">
                          {week.map((day, dIdx) =>
                            day ? (
                              <button
                                key={day.date}
                                type="button"
                                onClick={() => setHoveredDay(day)}
                                onMouseEnter={() => setHoveredDay(day)}
                                onFocus={() => setHoveredDay(day)}
                                aria-label={`${day.count} contributions on ${day.date}`}
                                className={`h-3 w-3 rounded-[3px] border transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00D9FF] ${
                                  LEVEL_CLASSES[day.level]
                                }`}
                              />
                            ) : (
                              <span
                                key={`empty-${wIdx}-${dIdx}`}
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                            )
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-2 text-[11px] font-mono text-[#8E89B0] lg:hidden">
                    Swipe horizontally to inspect full 53-week calendar · Tap any square for details
                  </p>
                </>
              ) : (
                <div className="rounded-xl border border-white/10 bg-[#08090D] p-6 text-center text-sm text-[#A6A2C4]">
                  Contribution graph data could not be loaded right now.
                </div>
              )}
            </motion.div>

            {/* Languages & Recent Activity Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <motion.div
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.45}}
                className="lg:col-span-5 rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#F5F3FF]">
                    Repository Languages
                  </h3>
                  <p className="text-xs text-[#8E89B0] mt-1">
                    Primary language distribution across public repositories
                  </p>
                </div>

                {data.languages.length > 0 ? (
                  <div className="mt-5 flex-1 flex flex-col justify-between">
                    <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[#08090D]">
                      {data.languages.map((lang) => (
                        <div
                          key={lang.name}
                          style={{
                            width: `${(lang.count / totalLanguageRepos) * 100}%`,
                            backgroundColor: lang.color,
                          }}
                          title={`${lang.name}: ${lang.percentage}%`}
                        />
                      ))}
                    </div>

                    <ul className="mt-5 space-y-3">
                      {data.languages.map((lang) => (
                        <li
                          key={lang.name}
                          className="flex items-center justify-between text-sm"
                        >
                          <span className="flex items-center gap-2.5 text-[#DED8F7]">
                            <span
                              className="h-2.5 w-2.5 rounded-sm shrink-0"
                              style={{backgroundColor: lang.color}}
                            />
                            <span>{lang.name}</span>
                          </span>
                          <span className="font-mono text-xs text-[#A6A2C4] tabular-nums">
                            {lang.count} repo{lang.count === 1 ? '' : 's'} · {lang.percentage}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-[#A6A2C4]">No language data available.</p>
                )}
              </motion.div>

              <motion.div
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.15}}
                transition={{duration: 0.45, delay: 0.08}}
                className="lg:col-span-7 rounded-2xl border border-[#A78BFA]/20 bg-[#151326] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#F5F3FF] flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[#00D9FF]" aria-hidden="true" />
                    <span>Recent Public Activity</span>
                  </h3>
                  <span className="text-xs font-mono text-[#8E89B0]">
                    Synced {formatShortDate(data.cachedAt)}
                  </span>
                </div>

                {data.recentActivity.length > 0 ? (
                  <ul className="mt-5 divide-y divide-white/10">
                    {data.recentActivity.map((evt) => (
                      <li
                        key={evt.id}
                        className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <GitCommitHorizontal
                            className="h-4 w-4 text-[#A78BFA] shrink-0"
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <p className="text-sm text-[#F5F3FF] truncate">
                              {evt.actionLabel}
                            </p>
                            <a
                              href={evt.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-mono text-[#00D9FF] hover:underline truncate block"
                            >
                              {evt.repoName}
                            </a>
                          </div>
                        </div>
                        <span className="text-xs font-mono text-[#8E89B0] whitespace-nowrap shrink-0 tabular-nums">
                          {formatRelativeTime(evt.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-5 text-sm text-[#A6A2C4]">
                    No recent public events returned by GitHub.
                  </p>
                )}
              </motion.div>
            </div>

            {/* Staggered Repository Cards */}
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F5F3FF] mb-4">
                Recent Public Repositories
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentRepos.map((repo, idx) => (
                  <motion.a
                    key={repo.id}
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{opacity: 0, y: 14}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.15}}
                    transition={{duration: 0.38, delay: Math.min(idx * 0.06, 0.25)}}
                    whileHover={{y: -3}}
                    className="group rounded-2xl border border-[#A78BFA]/20 bg-[#151326]/85 hover:border-[#00D9FF]/55 hover:shadow-[0_12px_36px_rgba(120,87,255,0.16)] p-5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5F3FF] group-hover:text-white truncate">
                          <FolderGit2
                            className="h-4 w-4 text-[#00D9FF] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="truncate">{repo.name}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-[#A6A2C4] tabular-nums shrink-0">
                          <Star className="h-3 w-3 text-[#F59E0B]" aria-hidden="true" />
                          {repo.stargazersCount}
                        </span>
                      </div>

                      <p className="mt-2.5 text-xs sm:text-sm text-[#A6A2C4] line-clamp-2 leading-relaxed">
                        {repo.description || 'Public software repository on GitHub.'}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono text-[#8E89B0]">
                      <span>{repo.language || 'Code'}</span>
                      <span>Updated {formatRelativeTime(repo.pushedAt)}</span>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
