# Avenito Android Download Website

Official public download portal and release API for the **Avenito** Android application.

## Release Sources

1. **GitHub Releases** (default: `demo22032008-ai/Avenito-apk`) — automatically serves the latest published `.apk` asset, version name/code, file size, release notes, download count, and native SHA-256 digest with **zero tokens required** for public repositories.
2. **Vercel Blob (optional)** — when `BLOB_READ_WRITE_TOKEN` is set and `releases/manifest.json` exists, `GET /api/updates/manifest` serves the exact raw ECDSA P-256 signed manifest bytes verbatim for strict Android in-app signature verification.

## Environment Variables

All environment variables are optional for public GitHub Releases:

```bash
GITHUB_RELEASES_REPO=demo22032008-ai/Avenito-apk
# GITHUB_TOKEN=           # optional server-only token for higher API rate limits
# BLOB_READ_WRITE_TOKEN=  # optional server-only token for signed Blob manifests
```

## Development & Verification

```bash
npm install
npm run dev
npm run typecheck
npm run build
```
