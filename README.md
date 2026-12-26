# Avenito Android Download Website

Official public download portal for the **Avenito** Android application.

## Architecture

This standalone Next.js (App Router) site connects directly to the existing **Avenito website admin** release endpoints without duplicating Vercel Blob storage or exposing any private keys/tokens:

- `GET /api/updates/manifest` — proxies the latest ECDSA P-256 signed release manifest with `no-store` headers.
- `GET /api/updates/releases` — proxies the preserved list of immutable APK releases stored in Vercel Blob.

## Environment Variables

Copy `.env.example` to `.env.local` (or set in Vercel project settings):

```bash
RELEASE_API_BASE_URL=https://your-avenito-admin.vercel.app
```

> Never put `BLOB_READ_WRITE_TOKEN`, `UPDATE_SIGNING_PRIVATE_KEY_PEM`, or `RELEASE_PUBLISH_TOKEN` in this repository.

## Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run typecheck
npm run build
```

## Adding Real Screenshots

Place real Android device captures in `public/images/screenshots/`:
- `home.png`
- `groups.png`
- `library.png`
- `tools.png`
