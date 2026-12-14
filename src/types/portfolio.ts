export interface GitHubUserProfile {
  login: string;
  name: string;
  bio: string | null;
  avatarUrl: string;
  htmlUrl: string;
  publicRepos: number;
  followers: number;
  following: number;
  location: string | null;
}

export interface GitHubRepoSummary {
  id: number;
  name: string;
  fullName: string;
  htmlUrl: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  topics: string[];
  stargazersCount: number;
  forksCount: number;
  pushedAt: string;
  updatedAt: string;
}

export interface GitHubContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubActivityItem {
  id: string;
  type: string;
  repoName: string;
  repoUrl: string;
  actionLabel: string;
  createdAt: string;
}

export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface GitHubPayload {
  available: boolean;
  stale: boolean;
  cachedAt: string;
  nextRefreshAt: string;
  authMode?: 'token' | 'public';
  refreshThrottled?: boolean;
  profile: GitHubUserProfile | null;
  repos: GitHubRepoSummary[];
  languages: LanguageStat[];
  contributions: {
    totalLastYear: number | null;
    days: GitHubContributionDay[];
    source: 'graphql' | 'public-calendar' | 'unavailable';
  };
  recentActivity: GitHubActivityItem[];
  error?: string;
}

export type ProjectFilterCategory = 'SaaS' | 'Web Experience' | 'Productivity';

export interface ProjectItem {
  id: string;
  indexLabel: string;
  name: string;
  repoName: string;
  category: string;
  filterCategory: ProjectFilterCategory;
  tagline: string;
  description: string;
  highlights: string[];
  image: string;
  imageAlt: string;
  fallbackLiveUrl: string | null;
  stack: string[];
  featured?: boolean;
}

export interface SkillGroup {
  id: string;
  label: string;
  description: string;
  items: {
    name: string;
    tier: 'Core & Practiced' | 'Currently Exploring';
    note: string;
  }[];
}

export type SkillItem = SkillGroup['items'][number];
