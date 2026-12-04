# Inventory Management API

A documented FastAPI backend for a small inventory workflow. It includes bearer-token authentication, a product catalogue, categories, stock-in/stock-out transactions, paginated queries, and an audit trail.

## Features

- User registration and login with Argon2 password hashing and expiring signed JWTs
- Authenticated product and category endpoints
- Product SKU uniqueness, optional categories, price and quantity validation
- Stock-in and stock-out transactions with insufficient-stock protection
- An append-only movement history recording previous and resulting quantities, actor, timestamp, and note
- Search, category filters, and bounded pagination
- SQLAlchemy 2 models, Alembic migration, PostgreSQL Docker Compose setup
- SQLite-backed API integration tests and GitHub Actions CI

## Run locally with Docker

Copy .env.example to .env, replace JWT_SECRET_KEY with a long random value, then run:

    docker compose up --build

API documentation is available at http://localhost:8000/docs and health status at http://localhost:8000/health.

## Run locally without Docker

Use Python 3.12 or newer and a running PostgreSQL instance (or set DATABASE_URL to a local SQLite URL for experimentation).

    python -m venv .venv
    source .venv/bin/activate
    pip install -r requirements-dev.txt
    export DATABASE_URL=sqlite:///./inventory.db
    export JWT_SECRET_KEY=use-a-long-random-local-secret
    alembic upgrade head
    uvicorn app.main:app --reload

## API outline

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /auth/register | Register an account |
| POST | /auth/login | Obtain a bearer token |
| GET | /auth/me | Read current account |
| GET, POST | /categories | List and create categories |
| GET, POST | /products | Search/page products and create products |
| GET | /products/{id} | Read a product |
| PATCH | /products/{id} | Update product metadata |
| POST | /products/{id}/movements | Record stock-in or stock-out |
| GET | /products/{id}/movements | Read paginated stock audit history |

All inventory and category routes require an Authorization: Bearer token. The API uses JSON login rather than a browser session.

## Tests and quality checks

    pytest
    ruff check app tests
    python -m compileall -q app tests

Tests use an isolated in-memory SQLite database and do not require PostgreSQL or internet access. Production deployments should run the Alembic migration against PostgreSQL.

## Data and security notes

- Stock movements are append-only audit entries; quantity is updated in the same database transaction.
- PostgreSQL row locking is requested when a stock movement is applied. Use PostgreSQL in production; SQLite is only the test/development fallback.
- Configure a unique, high-entropy JWT secret through the environment. The source-code fallback is for local development only.
- Add HTTPS, rate limiting, secret rotation, backups, monitoring, and a security review before exposing the service publicly.
- This is a portfolio demonstration, not a production inventory system with multi-tenant isolation or accounting guarantees.
