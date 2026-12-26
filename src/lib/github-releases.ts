import "server-only";

export const DEFAULT_GITHUB_RELEASES_REPO = "demo22032008-ai/Avenito-apk";

export function getGitHubReleasesRepo(): string {
  const raw = process.env.GITHUB_RELEASES_REPO?.trim();
  if (raw && /^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/.test(raw)) {
    return raw;
  }
  return DEFAULT_GITHUB_RELEASES_REPO;
}

export function isTrustedGitHubApkUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    return (
      parsed.hostname === "github.com" &&
      parsed.pathname.includes("/releases/download/") &&
      parsed.pathname.toLowerCase().endsWith(".apk")
    );
  } catch {
    return false;
  }
}

interface GitHubAsset {
  name?: string;
  size?: number;
  digest?: string | null;
  download_count?: number;
  content_type?: string;
  browser_download_url?: string;
  updated_at?: string;
  created_at?: string;
}

interface GitHubRelease {
  id?: number;
  tag_name?: string;
  name?: string | null;
  body?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string | null;
  created_at?: string;
  html_url?: string;
  assets?: GitHubAsset[];
}

export interface GitHubApkRelease {
  pathname: string;
  url: string;
  sizeBytes: number;
  uploadedAt: string;
  versionName: string;
  versionCode: number | null;
  tagName: string;
  releaseTitle: string;
  releaseUrl: string;
  sha256: string | null;
  changelog: string[];
  releaseDate: string;
  downloadCount: number;
  prerelease: boolean;
  source: "github";
}

function parseVersionFromAssetName(assetName: string, tagName: string): {
  versionName: string;
  versionCode: number | null;
} {
  const match = assetName.match(/^avenito-v([a-zA-Z0-9._-]+)-vc(\d+)\.apk$/i);
  if (match?.[1] && match?.[2]) {
    return {
      versionName: match[1],
      versionCode: Number.parseInt(match[2], 10),
    };
  }
  const cleanTag = tagName.replace(/^v/i, "").trim();
  return {
    versionName: cleanTag || assetName.replace(/\.apk$/i, ""),
    versionCode: null,
  };
}

function parseSha256Digest(digest: string | null | undefined): string | null {
  if (!digest) return null;
  const match = digest.trim().match(/^sha256:([a-fA-F0-9]{64})$/);
  return match?.[1] ? match[1].toLowerCase() : null;
}

function parseChangelogLines(body: string | null | undefined): string[] {
  if (!body) return [];
  return body
    .split(/\r?\n/)
    .map((line) => line.replace(/^[-*•]\s*/, "").trim())
    .filter((line) => line.length > 0)
    // Drop GitHub's auto-generated "Full Changelog: ..." footer line
    .filter((line) => !/^\*{0,2}Full Changelog\*{0,2}:/i.test(line));
}

/**
 * Fetches published APK releases directly from the public GitHub Releases API.
 * Uses optional server-only GITHUB_TOKEN if set (to raise rate limits); never exposes any token.
 */
export async function fetchGitHubApkReleases(): Promise<GitHubApkRelease[]> {
  const repo = getGitHubReleasesRepo();
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "avenito-download-website",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=30`, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`GitHub Releases API returned HTTP ${res.status}.`);
  }

  const data: unknown = await res.json();
  if (!Array.isArray(data)) {
    return [];
  }

  const parsed: GitHubApkRelease[] = [];

  for (const rel of data as GitHubRelease[]) {
    if (!rel || rel.draft) continue;
    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    const tagName = typeof rel.tag_name === "string" ? rel.tag_name : "release";
    const releaseDate = rel.published_at || rel.created_at || new Date().toISOString();
    const changelog = parseChangelogLines(rel.body);

    for (const asset of assets) {
      if (
        !asset ||
        typeof asset.name !== "string" ||
        !asset.name.toLowerCase().endsWith(".apk") ||
        typeof asset.browser_download_url !== "string" ||
        !isTrustedGitHubApkUrl(asset.browser_download_url) ||
        typeof asset.size !== "number" ||
        asset.size <= 0
      ) {
        continue;
      }

      const { versionName, versionCode } = parseVersionFromAssetName(asset.name, tagName);

      parsed.push({
        pathname: `github/${tagName}/${asset.name}`,
        url: asset.browser_download_url,
        sizeBytes: asset.size,
        uploadedAt: asset.updated_at || asset.created_at || releaseDate,
        versionName,
        versionCode,
        tagName,
        releaseTitle: rel.name?.trim() || `Version ${versionName}`,
        releaseUrl: rel.html_url || `https://github.com/${repo}/releases`,
        sha256: parseSha256Digest(asset.digest),
        changelog,
        releaseDate,
        downloadCount: typeof asset.download_count === "number" ? asset.download_count : 0,
        prerelease: Boolean(rel.prerelease),
        source: "github",
      });
    }
  }

  return parsed.sort(
    (a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
  );
}

/**
 * Adapts the latest GitHub Release into the same envelope shape used by the /download UI.
 * Clearly marks `source: "github-releases"` and `algorithm: "GitHub-SHA256"` so the UI
 * NEVER falsely claims ECDSA P-256 signing for an unsigned GitHub Release.
 */
export function buildGitHubManifestEnvelope(latest: GitHubApkRelease) {
  const manifest = {
    schemaVersion: 1 as const,
    packageName: "com.avenito",
    channel: latest.prerelease ? "beta" : "stable",
    latestVersionCode: latest.versionCode ?? 1,
    latestVersionName: latest.versionName,
    minSupportedVersionCode: 1,
    mandatory: false,
    releaseDate: latest.releaseDate,
    changelog: latest.changelog,
    apkUrl: latest.url,
    apkPathname: latest.pathname,
    apkSizeBytes: latest.sizeBytes,
    apkSha256: latest.sha256 ?? "",
  };

  return {
    source: "github-releases" as const,
    algorithm: latest.sha256 ? "GitHub-SHA256" : "GitHub-Release",
    manifestJson: "",
    signature: "",
    manifestSha256: "",
    manifest,
    publishedAt: latest.releaseDate,
    tagName: latest.tagName,
    releaseUrl: latest.releaseUrl,
    downloadCount: latest.downloadCount,
  };
}
