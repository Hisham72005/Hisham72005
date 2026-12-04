# Deployment guide

This repository is a monorepo portfolio. The static portfolio and interactive AlgoLab are deployable as one static site; the Inventory API is a separate Docker web service.

## Hosting plan

The root `render.yaml` defines two Render services:

1. **hisham-portfolio** — static site. Render builds the AlgoLab React/Vite app into `site/lab` and publishes the portfolio from `site/`.
2. **hisham-inventory-api** — Docker-based FastAPI service. It requires a PostgreSQL connection string supplied as the `DATABASE_URL` environment variable. Render generates `JWT_SECRET_KEY`.

### Deploy the portfolio

1. Connect the GitHub account to Render.
2. In Render, choose **New → Blueprint** and select this repository, branch `main`.
3. Review the `hisham-portfolio` static-site service and deploy it.
4. The service URL is shown in the Render dashboard after the build succeeds.

The static site build runs the AlgoLab test suite before publishing.

### Deploy the Inventory API

The API service is included in the same Blueprint, but it cannot safely start until a persistent PostgreSQL database is provisioned and its connection string is supplied as `DATABASE_URL`. Do not use the default local SQLite database for a hosted service: Render web-service filesystems are ephemeral.

Use a managed PostgreSQL provider and paste its connection URL into Render's secret environment variable field. Do not commit database credentials or send them in chat. The API health endpoint is `/health`; interactive API documentation is at `/docs`.

Render's free web services spin down after 15 minutes without traffic. Free Render Postgres databases expire after 30 days and have no backups; do not store important or real student/inventory data in a free database. See [Render free-instance limits](https://render.com/docs/free).

## Student Management System

The separate [StudentManagementSystem repository](https://github.com/Hisham72005/StudentManagementSystem) already contains a Render Blueprint. In Render, choose **New → Blueprint** and connect that repository. Its Blueprint provisions an API, frontend static site, and a free Render Postgres database.

Before deploying, note:
- Render's free Postgres database expires after 30 days and has no backups.
- The Blueprint asks for `ADMIN_EMAIL` and `ADMIN_PASSWORD`; enter these only in Render's protected environment-variable form, never in source control or chat.
- Use synthetic demo records only. This is a student portfolio MVP, not an approved production student-record system.
- Free web services sleep after 15 minutes of inactivity.

## Other repositories

The following are command-line or experiment projects rather than web servers, so they are published as source code, documentation, and CI-tested examples rather than permanently running HTTP services:

- [SemesterScore](https://github.com/Hisham72005/SemesterScore) — C11 CLI.
- CPU Scheduling Simulator — C11 CLI.
- Memory Management Simulator — C11 CLI.
- Network Monitoring Tool — operator-run TCP utility; it should only probe explicitly authorized endpoints.
- Machine Learning Study — reproducible experiment that emits metrics and CSV artifacts in CI.

To turn these into hosted interactive demos, each would need a dedicated browser interface or API wrapper and a separate deployment target.

## Secrets and safety

- Never put tokens, passwords, or database URLs in Git.
- Use each provider's protected environment-variable settings.
- Use synthetic data for public portfolio demos.
- Review authentication, CORS, database backups, rate limits, logging, and privacy before production use.
