# Docker — Beginner Workshop

Materials for a live, beginner-friendly Docker workshop — slides and a
hands-on demo app to follow along with during the session. Covers images,
containers, volumes, networks, multi-stage builds, and Compose.

## What's here

- **`docker-beginner-presentation.pdf`** — 61-slide deck covering the
  concepts. Run as a presentation alongside the hands-on portion.
- **`demo-app/`** — a runnable 3-tier app (Go API + React/Vite frontend +
  Postgres) wired with `docker-compose`. The `web/` and `api/` directories
  both ship *without* a `Dockerfile` on purpose — learners write those as
  the core exercise. Reference solutions are hidden in each directory as
  `.Dockerfile.simple` and `.Dockerfile.optimized`. See
  [`demo-app/README.md`](demo-app/README.md) for the exercise brief and a
  walkthrough of the architecture.
