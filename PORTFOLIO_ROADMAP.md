# Portfolio roadmap

This roadmap tracks work intended to demonstrate broad Computer Science and Engineering skills for software engineering internships and entry-level roles.

**Status key:** Planned = not started · In progress = actively building · Complete = implemented, tested, documented, and reviewed.

## 1. AlgoLab — DSA Visualizer

- **Area:** Algorithms, data structures, complexity analysis, interactive frontend engineering
- **Stack:** React 18, TypeScript, Vite, CSS, Vitest
- **Status:** Complete (v1) — all 25 unit tests and the production build pass in GitHub Actions.
- **Implemented:** Bubble, Selection, Insertion, Merge, and Quick Sort; Linear and Binary Search; immutable algorithm step snapshots; playback controls; speed and array-size controls; operation counters; Big-O notes; responsive UI; unit tests; GitHub Actions workflow.
- **Next improvements:** Stack, queue, linked-list, tree, and graph visualizations; BFS/DFS/Dijkstra; synchronized code panel; custom input; end-to-end browser tests.
- **Evidence:** [Project folder](projects/DSA-Visualizer/) · [CI workflow](.github/workflows/dsa-visualizer.yml)

## 2. SemesterScore

- **Area:** C programming, input validation, weighted calculations
- **Stack:** C11, Make, GitHub Actions
- **Status:** Complete as a documented starter project; future enhancements remain
- **Evidence:** [Repository](https://github.com/Hisham72005/SemesterScore)

## 3. Student Management System

- **Area:** Full-stack engineering, authentication, relational databases, academic workflows
- **Stack:** React + TypeScript, Python + FastAPI, SQLAlchemy, PostgreSQL, Alembic, Docker
- **Status:** Feature-complete academic MVP; automated backend and frontend CI checks pass.
- **Implemented:** Student registration and login, Argon2 password hashing, expiring JWT access tokens, server-side role checks, student directory, course catalog, enrollment and status management, attendance records, assessment results, student-owned academic views, migrations, Docker Compose, API and architecture documentation, Pytest, GitHub Actions, and a Render deployment blueprint.
- **Still required before production:** Deploy to a hosting account, configure secrets and domain/CORS, complete a security/privacy review, and add operational monitoring, backups, rate limiting, session/token revocation, and browser end-to-end tests.
- **Evidence:** [Repository](https://github.com/Hisham72005/StudentManagementSystem) · [CI checks](https://github.com/Hisham72005/StudentManagementSystem/actions) · [Deployment guide](https://github.com/Hisham72005/StudentManagementSystem/blob/main/DEPLOYMENT.md)

## 4. Operating Systems Simulator

- **Area:** Systems programming and operating systems
- **Proposed stack:** C
- **Status:** Planned
- **Planned capabilities:** FCFS, SJF, Round Robin, priority scheduling, and memory-allocation demonstrations.
- **Definition of done:** Reproducible sample inputs, expected outputs, tests, and explanations of trade-offs.

## 5. Database-backed Inventory API

- **Area:** Backend development, SQL, data modelling
- **Proposed stack:** Python + FastAPI + PostgreSQL
- **Status:** Planned
- **Planned capabilities:** Products, categories, stock movements, validation, pagination, and audit history.
- **Definition of done:** Schema diagram, migrations, API documentation, integration tests, and safe error handling.

## 6. Machine Learning Study Project

- **Area:** Data analysis and applied machine learning
- **Proposed stack:** Python, Pandas, scikit-learn, Jupyter
- **Status:** Planned
- **Planned capabilities:** A clearly sourced public dataset, exploratory analysis, a baseline model, evaluation metrics, and discussion of limitations.
- **Definition of done:** Reproducible notebook or pipeline, documented data provenance, metrics, and no unsupported performance claims.

## 7. Network Monitoring Utility

- **Area:** Computer networks, Linux, observability
- **Proposed stack:** Python
- **Status:** Planned
- **Planned capabilities:** Reachability checks, latency summaries, structured logs, and configurable targets.
- **Definition of done:** Safe defaults, timeouts, tests with mocked network calls, and clear usage documentation.

## Engineering standards for every project

- A README with purpose, features, setup, usage, and limitations
- A clear folder structure and meaningful commit history
- Automated tests for core behavior
- CI for build, lint, and test checks where applicable
- Architecture or design notes for non-trivial systems
- No committed credentials, tokens, database dumps, or personal secrets
- Screenshots or a demo only when they represent working functionality

## Internship preparation

Alongside projects:

- Practice data structures and algorithms consistently.
- Review OOP, DBMS, operating systems, networking, and software engineering.
- Learn Git branching, code review, debugging, and testing workflows.
- Prepare concise explanations of design decisions and trade-offs.
- Keep project claims aligned with what the code actually does.
- Tailor a resume to each role and include links to working, documented projects.
