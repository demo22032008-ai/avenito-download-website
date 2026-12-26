# Avenito Android Download Website

Official public download portal for the **Avenito** Android application, powered 100% by **GitHub Releases** version control.

## How It Works

Every time you publish a new release with an `.apk` asset in **`demo22032008-ai/Avenito-apk`**, this website updates automatically with zero code changes:

- `GET /api/updates/manifest` — returns the latest published APK release (version, build code, file size, changelog, HTTPS URL, and GitHub's native SHA-256 digest) with `no-store` headers.
- `GET /api/updates/releases` — returns the full release history sorted newest-first.
- `/` and `/download` — public download portal UI.

## Environment Variables

No environment variables are required for public GitHub Releases. Optional overrides:

```bash
GITHUB_RELEASES_REPO=demo22032008-ai/Avenito-apk
# GITHUB_TOKEN=   # optional server-only token for higher GitHub API rate limits
```

## Development & Verification

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Recommended APK Naming

For automatic version/build detection, name uploaded GitHub Release assets:

```text
avenito-v<versionName>-vc<versionCode>.apk
```

Example: `avenito-v1.1.1-vc6.apk`
