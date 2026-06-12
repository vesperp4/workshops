# Task Tracker — Docker Demo

A minimal 3-tier app used to demo Docker fundamentals: multi-stage builds,
distroless images, non-root users, healthchecks, named volumes, internal
networks, and Compose orchestration.

## Stack

```
          ╔══ frontend net ══╗      ╔══ backend net (internal) ══╗
          ║                  ║      ║                            ║
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│       web       │      │      api        │      │      db         │
│ React + Vite    │ ───► │  Go 1.22        │ ───► │  Postgres 16    │
│ served by Nginx │ /api │  distroless     │ 5432 │  named volume   │
│  :3000 (host)   │      │  (bridge svc)   │      │  (no egress)    │
└─────────────────┘      └─────────────────┘      └─────────────────┘
        ▲
        │ http://localhost:3000
       you
```

Only the web service is published to the host. The API and DB live on
internal Docker networks. Nginx in the web container proxies
`/api/*` to `http://api:8080`.

### Network segmentation

The compose file defines **two** networks instead of the default single
shared one:

- `frontend` — `web` + `api`. Normal bridge with outbound access.
- `backend` — `api` + `db`. Declared `internal: true`, so the db has
  **no route to the host or the internet** — it can't phone home even if
  compromised.

The api is the only service on both networks, making it the single
chokepoint between the public-facing tier and the data tier. A
compromised web container cannot reach Postgres directly — DNS for
`db` doesn't even resolve from that network.

## Run

```sh
cp .env.example .env        # optional — defaults work
docker compose up --build
```

Open <http://localhost:3000>.

## Wipe data

```sh
docker compose down -v      # -v removes the pgdata volume
```

## Exercise: write the Dockerfiles

Both `web/` and `api/` ship **without** a `Dockerfile` — that's
intentional, and it's your job. Until both exist, `docker compose up
--build` will fail at the missing-Dockerfile step. That's the point.

### Web (`web/Dockerfile`)

Build a multi-stage image that:

1. Installs dependencies in a way that survives source-edit cache busts.
2. Runs `npm run build` to produce the static `dist/` output.
3. Serves `dist/` via nginx using the included `nginx.conf`.
4. Exposes port `80`.

### API (`api/Dockerfile`)

A multi-stage Go build. The reference solution targets a distroless
`:nonroot` final stage — tiny image, no shell, runs as a non-root user.

When both Dockerfiles exist, run `docker compose up --build` — if the
page loads at <http://localhost:3000>, you nailed it.

### Stuck? Solutions are hidden in each directory

```sh
ls -a web/ api/                  # reveal hidden files (Linux/macOS)
# Windows PowerShell:  Get-ChildItem -Force web/, api/
cat web/.Dockerfile.simple           # naive single-stage version
cat web/.Dockerfile.optimized        # multi-stage / nginx version
cat api/.Dockerfile.optimized        # multi-stage / distroless version
```

Compare your attempt against either before peeking — that's where the
learning happens.

## Project layout

```
demo-app/
├── docker-compose.yml
├── db/init.sql              # schema, mounted into postgres entrypoint
├── api/                     # Go REST API (multi-stage → distroless)
└── web/                     # React + Vite (multi-stage → nginx)
```
