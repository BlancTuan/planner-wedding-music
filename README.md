# Wedding Music Planner

A Vietnamese website for planning ceremony music. Guests browse a published catalog. Signed-in users keep a private library, cut audio into immutable revisions, export real MP3 files, arrange playlists and wedding plans, and download a handoff package for the person who plays the music.

The interface copy is Vietnamese. Requirements live in `specs/001-wedding-music-planner/`.

## What this project includes

- **Catalog.** Search and filter published tracks by ceremony stage, mood, style, language, and vocal or instrumental. Matching ignores Vietnamese accents.
- **Accounts.** Google sign-in in production. A local test session on the sign-in page when `AUTH_TEST_MODE=true` and `NODE_ENV` is not `production`.
- **Private audio.** Upload MP3 or WAV, preview, trim on a waveform, set fade and gain, and keep every saved revision. The source file stays unchanged.
- **Export.** A background worker renders a revision to MP3 with FFmpeg.
- **Plans.** Playlists, a suggested Vietnamese ceremony structure, stage cues, a readiness check, and a ZIP handoff that contains the MP3 files, a PDF, and a CSV.
- **Administration.** Catalog management for Google subjects listed in `ADMIN_GOOGLE_SUBS`. The default test subject is `test-admin`.
- **YouTube.** Public metadata can be read when `YOUTUBE_API_KEY` is set. Downloading YouTube media stays blocked. No ready asset is created from a YouTube URL.

The app is one Next.js 15 project (App Router, React 19, TypeScript, Tailwind CSS) with PostgreSQL 16 and files on disk.

| Path | Role |
| --- | --- |
| `src/app/` | Pages and HTTP route handlers |
| `src/server/` | Auth, catalog, library, plans, media |
| `src/worker/` | Upload processing and MP3 export |
| `db/changelog/changelog.sql` | SQL changesets, including the catalog seed |
| `storage/` | Private uploads and exports (created at runtime, not committed) |

Main pages: `/` landing, `/kham-pha` catalog, `/bai-hat/[id]` track, `/dang-nhap` sign-in, `/thu-vien` library, `/tai-len` upload, `/bien-tap/[id]` editor, `/danh-sach-phat` playlists, `/ke-hoach` plans, `/quan-tri` admin.

## Prerequisites

- Node.js 22 and npm
- Docker with Compose, for the database in `docker-compose.yml` (and for the full Docker deploy below)
- FFmpeg and FFprobe on `PATH`

## Configure

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL URL. Local default is `postgres://wedding:wedding@127.0.0.1:5433/wedding_music`. |
| `AUTH_TEST_MODE` | `true` shows the local test sign-in form. Ignored when `NODE_ENV=production`. |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google OAuth client. Required for real sign-in. |
| `AUTH_GOOGLE_REDIRECT_URI` | Callback. Local default is `http://127.0.0.1:3000/api/auth/google/callback`. |
| `ADMIN_GOOGLE_SUBS` | Comma-separated Google subjects that receive the admin role. |
| `YOUTUBE_API_KEY` | Optional. Enables public metadata lookup only. |
| `STORAGE_ROOT` | Directory for private media. Default `storage`. With R2 it is also the local working cache. |
| `STORAGE_DRIVER` | `local` (default) or `r2`. |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Cloudflare R2 credentials. Required when `STORAGE_DRIVER=r2`. |
| `R2_ENDPOINT` | Optional. Defaults to `https://<R2_ACCOUNT_ID>.r2.cloudflarestorage.com`. |
| `APP_ORIGIN` | Public origin of the site. Local default `http://127.0.0.1:3000`. |

## File names and storage

Source audio and MP3 exports use readable storage keys:

| Uploader | Key |
| --- | --- |
| Member | `source-audio/{username}_{song-name}.{ext}` |
| Administrator | `source-audio/{username}_admin_{song-name}.{ext}` |
| MP3 export | `exports/{username}_{revision-or-song-name}.mp3` (`_admin` added for administrators) |

- `{username}` is the user's display name. `{song-name}` is the uploaded file name without its extension. For a catalog track that an administrator uploads, it is the track title. For an export, it is the revision name when there is one.
- Vietnamese letters lose their accents, `đ` becomes `d`, and runs of spaces or special characters become one hyphen. The extension is lowercase and matches the audio format that was detected.
- When a name is already taken, `-` and 8 hex characters go before the extension, for example `tuan-phan_co-nhac-1a2b3c4d.mp3`.
- Waveforms, temporary files, edit sessions, and handoff ZIP files keep UUID keys. The MP3 download uses the export key as its file name.
- Records created before this change keep their UUID keys and still work. Keys are stored in the database and are never rebuilt.

With `STORAGE_DRIVER=r2`, `source-audio/`, `exports/`, `waveforms/`, and `packages/` are mirrored to the R2 bucket under the same keys. Reads fall back to R2 when the local file is missing, so a new container can serve files written before. FFmpeg and ZIP steps still work on local files. Files that exist only locally from before the switch keep working, but they are not copied to R2 automatically.

## Start for development

From the repository root:

```bash
docker compose up -d db
npm install
npm run db:migrate
npm run dev
```

In a second terminal, start the worker. Uploads and MP3 exports stay queued until it is running.

```bash
npm run worker
```

Open `http://127.0.0.1:3000`. The database listens on `127.0.0.1:5433`. `GET /api/health` returns `{ "ok": true }` when the app can reach PostgreSQL.

`npm run db:migrate` applies each unused changeset in `db/changelog/changelog.sql` and records it in `databasechangelog`. The catalog seed is changeset `wedding:002-catalog-seed`.

## Build

```bash
npm run typecheck
npm test
npm run build
```

`npm test` runs Vitest. `npm run test:e2e` runs Playwright and needs a browser runtime this host can launch.

## Deploy with Docker

The `Dockerfile` builds one image (Node.js 22, FFmpeg, production build). `docker-compose.yml` runs four services from it:

| Service | Role |
| --- | --- |
| `db` | PostgreSQL 16 with the `wedding_music_pg` volume |
| `migrate` | Runs `node scripts/migrate.mjs` once, then exits |
| `app` | Next.js site on container port 3000, with a health check on `/api/health` |
| `worker` | Processes uploads and MP3 exports |

`app` and `worker` share the `wedding_music_storage` volume (`/data/storage`). Private audio and exports live there, so keep both volumes across restarts.

The `migrate`, `app`, and `worker` services are in the `app` profile. A plain `docker compose up -d db` still starts only the database for development.

1. Create the environment file and set production values:

```bash
cp .env.example .env
```

Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GOOGLE_REDIRECT_URI`, `APP_ORIGIN`, and `ADMIN_GOOGLE_SUBS`. The containers run with `NODE_ENV=production`, so test sign-in is always off. Compose overrides `DATABASE_URL` and `STORAGE_ROOT`, so the values in `.env` for those two are ignored in Docker.

Optional Compose variables (set in `.env` or the shell):

| Variable | Default | Purpose |
| --- | --- | --- |
| `POSTGRES_PASSWORD` | `wedding` | Database password. Set it before the first start. The volume keeps the first password. |
| `APP_PORT` | `3000` | Host port, bound to `127.0.0.1`. |

2. Build and start everything:

```bash
docker compose --profile app up -d --build
```

3. Check the result:

```bash
docker compose --profile app ps
curl http://127.0.0.1:3000/api/health
```

The health call returns `{ "ok": true }`. Put a reverse proxy in front of `127.0.0.1:3000`, set `APP_ORIGIN` to the public URL, and register the same origin in the Google redirect URI.

Common commands:

```bash
docker compose --profile app logs -f app worker
docker compose --profile app up -d --build
docker compose --profile app down
```

`up -d --build` after a code change rebuilds the image and re-runs `migrate`, so new changesets are applied. `down` keeps the volumes. `down -v` deletes the database and all stored audio.

The image does not include `yt-dlp`. YouTube media download stays blocked, as described above.

## Deploy without Docker

1. Provide PostgreSQL 16 and set `DATABASE_URL`. The compose file publishes Postgres on `127.0.0.1:5433` with user `wedding`, password `wedding`, and database `wedding_music`.
2. Install Node.js 22, FFmpeg, and FFprobe on the app host.
3. Copy `.env.example` to `.env` and set production values. Test sessions are disabled when `NODE_ENV=production`. Set `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GOOGLE_REDIRECT_URI`, `APP_ORIGIN`, and `ADMIN_GOOGLE_SUBS`. Point `STORAGE_ROOT` at a persistent directory.
4. Install dependencies, apply the schema, and build:

```bash
npm install
npm run db:migrate
npm run build
```

`tsx` (used by `npm run worker`) is a dev dependency, so do not omit dev dependencies on the host that runs the worker.

5. Start the site and the worker as two processes:

```bash
npm start
npm run worker
```

`npm start` serves the production build on `http://127.0.0.1:3000`. Put a reverse proxy in front of that port and set `APP_ORIGIN` to the public URL. Register the same origin in the Google redirect URI.

Keep `storage/` (or the configured `STORAGE_ROOT`) and the Postgres volume across restarts. Private audio and export files are not in the database.
