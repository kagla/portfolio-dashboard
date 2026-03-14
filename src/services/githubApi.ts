import type { GitHubApiError, GitHubRepo } from "../types";

const API_BASE = "https://api.github.com";

function getToken(): string | null {
  try {
    const raw = localStorage.getItem("github-settings");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.token || null;
  } catch {
    return null;
  }
}

function buildHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github.v3+json",
  };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    return response.json() as Promise<T>;
  }

  const rateLimitRemaining = response.headers.get("X-RateLimit-Remaining");
  const rateLimitReset = response.headers.get("X-RateLimit-Reset");

  if (response.status === 403 && rateLimitRemaining === "0") {
    const resetDate = rateLimitReset
      ? new Date(Number(rateLimitReset) * 1000)
      : null;
    const resetStr = resetDate
      ? ` Rate limit resets at ${resetDate.toLocaleTimeString()}.`
      : "";
    const error: GitHubApiError = {
      status: 403,
      message: `API rate limit exceeded.${resetStr} Add a Personal Access Token in Settings to increase your limit.`,
    };
    throw error;
  }

  if (response.status === 404) {
    const error: GitHubApiError = {
      status: 404,
      message:
        "Repository not found. Please check the URL and make sure the repository is public.",
    };
    throw error;
  }

  if (response.status === 401) {
    const error: GitHubApiError = {
      status: 401,
      message:
        "Authentication failed. Please check your Personal Access Token in Settings.",
    };
    throw error;
  }

  const error: GitHubApiError = {
    status: response.status,
    message: `GitHub API error (${response.status}). Please try again later.`,
  };
  throw error;
}

/**
 * Parse "owner/repo" from a GitHub URL.
 * Supports formats:
 *  - https://github.com/owner/repo
 *  - https://github.com/owner/repo.git
 *  - github.com/owner/repo
 *  - owner/repo
 */
export function parseGitHubUrl(
  url: string,
): { owner: string; repo: string } | null {
  const trimmed = url.trim().replace(/\.git$/, "").replace(/\/+$/, "");

  // Try URL parsing first
  try {
    const parsed = new URL(
      trimmed.startsWith("http") ? trimmed : `https://${trimmed}`,
    );
    if (
      parsed.hostname === "github.com" ||
      parsed.hostname === "www.github.com"
    ) {
      const parts = parsed.pathname.split("/").filter(Boolean);
      if (parts.length >= 2) {
        return { owner: parts[0], repo: parts[1] };
      }
    }
  } catch {
    // Not a URL, try owner/repo format
  }

  // Direct owner/repo format
  const match = trimmed.match(/^([a-zA-Z0-9_.-]+)\/([a-zA-Z0-9_.-]+)$/);
  if (match) {
    return { owner: match[1], repo: match[2] };
  }

  return null;
}

export async function fetchRepoInfo(
  owner: string,
  repo: string,
): Promise<GitHubRepo> {
  const response = await fetch(`${API_BASE}/repos/${owner}/${repo}`, {
    headers: buildHeaders(),
  });
  return handleResponse<GitHubRepo>(response);
}

export async function fetchRepoLanguages(
  owner: string,
  repo: string,
): Promise<Record<string, number>> {
  const response = await fetch(
    `${API_BASE}/repos/${owner}/${repo}/languages`,
    { headers: buildHeaders() },
  );
  return handleResponse<Record<string, number>>(response);
}

export async function fetchRateLimit(): Promise<{
  limit: number;
  remaining: number;
  reset: Date;
}> {
  const response = await fetch(`${API_BASE}/rate_limit`, {
    headers: buildHeaders(),
  });
  const data = await handleResponse<{
    rate: { limit: number; remaining: number; reset: number };
  }>(response);
  return {
    limit: data.rate.limit,
    remaining: data.rate.remaining,
    reset: new Date(data.rate.reset * 1000),
  };
}
