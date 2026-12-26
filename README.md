# Avenito Android Download Website

Official public download portal and update API for the **Avenito** Android application.

## Architecture

Single Vercel project reading directly from Vercel Blob (`@vercel/blob`, server-only):

- `GET /api/updates/manifest` — serves the exact raw `releases/manifest.json` bytes from Vercel Blob (cross-checked against `releases/manifest.sig`) with `no-store` headers so Android ECDSA P-256 verification remains 100% intact.
- `GET /api/updates/releases` — lists preserved immutable APK releases (`releases/avenito-v<name>-vc<code>.apk`) directly from Vercel Blob, enriched with changelog metadata from archived `releases/manifest-vc<code>.json` snapshots.
- `/` and `/download` — public download portal UI.

## Environment Variables

Copy `.env.example` to `.env.local` (or set in Vercel Project Settings → Environment Variables):

```bash
BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
```

> Never put `BLOB_READ_WRITE_TOKEN`, `UPDATE_SIGNING_PRIVATE_KEY_PEM`, or `RELEASE_PUBLISH_TOKEN` in client code or git. Manifest signing remains strictly outside this public website.

## Development & Verification

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

## Adding Real Screenshots

Place real Android device captures in `public/images/screenshots/`:
- `home.png`
- `groups.png`
- `library.png`
- `tools.png`
