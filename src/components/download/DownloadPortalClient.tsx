"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  isGitHubReleaseUrl,
  isTrustedApkUrl,
  validateManifestEnvelope,
  validateStoredReleases,
  type ManifestLoadState,
  type ReleasesLoadState,
} from "@/lib/download-types";
import { DownloadNavbar } from "./DownloadNavbar";
import { HeroSection } from "./HeroSection";
import { FeatureGrid } from "./FeatureGrid";
import { AppScreenshotGallery } from "./AppScreenshotGallery";
import {
  LatestReleaseCard,
  type DownloadProgressState,
} from "./LatestReleaseCard";
import { ReleaseHistory } from "./ReleaseHistory";
import { ChangelogSection } from "./ChangelogSection";
import { InstallationGuide } from "./InstallationGuide";
import { FAQSection } from "./FAQSection";
import { DownloadFooter } from "./DownloadFooter";

const IDLE_DOWNLOAD: DownloadProgressState = {
  status: "idle",
  percent: null,
  downloadedBytes: 0,
  totalBytes: null,
  activeUrl: null,
  message: null,
};

export function DownloadPortalClient() {
  const [manifestState, setManifestState] = useState<ManifestLoadState>({
    status: "loading",
  });
  const [releasesState, setReleasesState] = useState<ReleasesLoadState>({
    status: "loading",
  });
  const [refreshing, setRefreshing] = useState(false);
  const [downloadState, setDownloadState] =
    useState<DownloadProgressState>(IDLE_DOWNLOAD);

  const fetchManifest = useCallback(async () => {
    try {
      const res = await fetch(`/api/updates/manifest?t=${Date.now()}`, {
        method: "GET",
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });

      const payload: unknown = await res.json().catch(() => null);

      if (res.status === 404 || res.status === 503) {
        const errObj = (payload ?? {}) as { error?: string; code?: string };
        setManifestState({
          status: "unavailable",
          code: errObj.code || String(res.status),
          message:
            errObj.error ||
            "No release manifest has been published yet. Check back soon.",
        });
        return;
      }

      if (!res.ok) {
        const errObj = (payload ?? {}) as { error?: string; code?: string };
        setManifestState({
          status: "error",
          code: errObj.code || `HTTP_${res.status}`,
          message: errObj.error || "Failed to retrieve the latest release manifest.",
        });
        return;
      }

      const validated = validateManifestEnvelope(payload);
      if (!validated.ok) {
        setManifestState({
          status: "error",
          code: "INVALID_MANIFEST",
          message: validated.error,
        });
        return;
      }

      setManifestState({
        status: "ready",
        envelope: validated.envelope,
        refreshedAt: new Date().toISOString(),
      });
    } catch {
      setManifestState({
        status: "error",
        code: "NETWORK_ERROR",
        message: "Could not reach the release server. Please check your connection and retry.",
      });
    }
  }, []);

  const fetchReleases = useCallback(async () => {
    try {
      const res = await fetch(`/api/updates/releases?t=${Date.now()}`, {
        method: "GET",
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });

      const payload: unknown = await res.json().catch(() => null);

      if (res.status === 503) {
        const errObj = (payload ?? {}) as { error?: string };
        setReleasesState({
          status: "unavailable",
          message: errObj.error || "Release storage is not configured yet.",
        });
        return;
      }

      if (!res.ok) {
        const errObj = (payload ?? {}) as { error?: string };
        setReleasesState({
          status: "error",
          message: errObj.error || "Failed to load archived releases.",
        });
        return;
      }

      const validatedReleases = validateStoredReleases(payload);
      setReleasesState({
        status: "ready",
        releases: validatedReleases,
      });
    } catch {
      setReleasesState({
        status: "error",
        message: "Network error while retrieving previous releases.",
      });
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchManifest(), fetchReleases()]);
    setRefreshing(false);
  }, [fetchManifest, fetchReleases]);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  /**
   * Streams the APK over HTTPS to display real download progress when CORS permits,
   * and gracefully falls back to opening the trusted HTTPS URL directly if blocked.
   */
  const handleDownloadApk = useCallback(async (url: string, filename: string) => {
    if (!isTrustedApkUrl(url)) {
      setDownloadState({
        status: "error",
        percent: null,
        downloadedBytes: 0,
        totalBytes: null,
        activeUrl: url,
        message: "Blocked untrusted download URL. Only HTTPS Vercel Blob or GitHub Release APK links are allowed.",
      });
      return;
    }

    // GitHub Releases redirects to objects.githubusercontent.com (no browser CORS),
    // so trigger the native HTTPS download immediately for instant full-speed progress.
    if (isGitHubReleaseUrl(url)) {
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.rel = "noopener noreferrer";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      setDownloadState({
        status: "completed",
        percent: null,
        downloadedBytes: 0,
        totalBytes: null,
        activeUrl: url,
        message: "Download started via GitHub Releases.",
      });
      return;
    }

    setDownloadState({
      status: "downloading",
      percent: 0,
      downloadedBytes: 0,
      totalBytes: null,
      activeUrl: url,
      message: null,
    });

    try {
      const res = await fetch(url, { mode: "cors", cache: "no-store" });
      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`);
      }

      const contentLengthHeader = res.headers.get("content-length");
      const totalBytes = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : null;
      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      let downloadedBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          downloadedBytes += value.byteLength;
          setDownloadState({
            status: "downloading",
            percent:
              totalBytes && totalBytes > 0
                ? Math.min(100, Math.round((downloadedBytes / totalBytes) * 100))
                : null,
            downloadedBytes,
            totalBytes,
            activeUrl: url,
            message: null,
          });
        }
      }

      const blob = new Blob(chunks, {
        type: "application/vnd.android.package-archive",
      });
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);

      setDownloadState({
        status: "completed",
        percent: 100,
        downloadedBytes,
        totalBytes: totalBytes ?? downloadedBytes,
        activeUrl: url,
        message: "Download complete.",
      });
    } catch {
      // Trigger direct HTTPS browser download fallback if CORS blocks streamed progress
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.rel = "noopener noreferrer";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      setDownloadState({
        status: "completed",
        percent: null,
        downloadedBytes: 0,
        totalBytes: null,
        activeUrl: url,
        message: "Started download via direct HTTPS link.",
      });
    }
  }, []);

  const handleDownloadLatest = useCallback(() => {
    if (manifestState.status !== "ready") return;
    const { manifest } = manifestState.envelope;
    const filename = `avenito-v${manifest.latestVersionName}-vc${manifest.latestVersionCode}.apk`;
    void handleDownloadApk(manifest.apkUrl, filename);
  }, [manifestState, handleDownloadApk]);

  const latestVersionName =
    manifestState.status === "ready"
      ? manifestState.envelope.manifest.latestVersionName
      : null;

  return (
    <div className="avenito-portal">
      <DownloadNavbar latestVersionName={latestVersionName} />
      <main>
        <HeroSection
          manifestState={manifestState}
          onDownloadLatest={handleDownloadLatest}
          isDownloading={downloadState.status === "downloading"}
        />
        <FeatureGrid />
        <AppScreenshotGallery />
        <LatestReleaseCard
          manifestState={manifestState}
          onRefresh={() => void refreshAll()}
          refreshing={refreshing}
          downloadState={downloadState}
          onDownloadApk={(url, filename) => void handleDownloadApk(url, filename)}
        />
        <ReleaseHistory
          releasesState={releasesState}
          manifestState={manifestState}
          downloadState={downloadState}
          onDownloadApk={(url, filename) => void handleDownloadApk(url, filename)}
        />
        <ChangelogSection manifestState={manifestState} />
        <InstallationGuide />
        <FAQSection />
      </main>
      <DownloadFooter />
    </div>
  );
}
