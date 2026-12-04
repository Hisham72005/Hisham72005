# Portfolio roadmap

This roadmap tracks work intended to demonstrate broad Computer Science and Engineering skills for software engineering internships and entry-level roles.

**Status key:** Complete = implemented, documented, tested, and CI-validated for the stated scope. Production deployment and operational readiness are tracked separately.

## 1. AlgoLab — DSA Visualizer

- **Area:** Algorithms, data structures, complexity analysis, interactive frontend engineering
- **Stack:** React 18, TypeScript, Vite, CSS, Vitest
- **Status:** Complete (v2) — merged into main; 50 automated tests and the production build pass in GitHub Actions.
- **Implemented:** Five sorting algorithms; Linear/Binary Search; Stack, Queue, Singly Linked List, BST, AVL, and Red-Black trees; BFS/DFS; weighted Dijkstra and A*; synchronized pseudocode walkthroughs; responsive UI.
- **Next improvements:** Custom graph editor, editable inputs, rotation/recoloring timelines, browser end-to-end tests, and a sandboxed code runner.
- **Evidence:** [Project folder](projects/DSA-Visualizer/) · [CI workflow](.github/workflows/dsa-visualizer.yml)

## 2. SemesterScore

- **Area:** C programming, input validation, weighted calculations
- **Stack:** C11, Make, GCC, Clang, GitHub Actions
- **Status:** Complete as a documented command-line GPA calculator with regression tests.
- **Implemented:** Credit-weighted GPA calculations, cumulative GPA estimation, input validation, build automation, and CI.
- **Evidence:** [Repository](https://github.com/Hisham72005/SemesterScore)

## 3. Student Management System

- **Area:** Full-stack engineering, authentication, relational databases, academic workflows
- **Stack:** React + TypeScript, Python + FastAPI, SQLAlchemy, PostgreSQL, Alembic, Docker
- **Status:** Feature-complete academic MVP; automated backend and frontend CI checks pass.
- **Implemented:** Student registration and login, Argon2 password hashing, expiring JWT access tokens, server-side role checks, student directory, course catalogue, enrolment and status management, attendance records, assessment results, migrations, Docker Compose, API and architecture documentation, Pytest, GitHub Actions, and a Render deployment blueprint.
- **Still required before production:** Deploy to a hosting account, configure secrets and domain/CORS, complete a security/privacy review, and add operational monitoring, backups, rate limiting, session/token revocation, and browser end-to-end tests.
- **Evidence:** [Repository](https://github.com/Hisham72005/StudentManagementSystem) · [CI checks](https://github.com/Hisham72005/StudentManagementSystem/actions) · [Deployment guide](https://github.com/Hisham72005/StudentManagementSystem/blob/main/DEPLOYMENT.md)

## 4. CPU Scheduling Simulator

- **Area:** Operating systems, process scheduling, C programming, algorithm analysis
- **Stack:** C11, Make, GCC/Clang, GitHub Actions
- **Status:** Complete — merged into main; strict C11 build and test suite pass in CI.
- **Implemented:** FCFS, non-preemptive SJF, non-preemptive Priority, Round Robin, Gantt chart, idle CPU intervals, completion/waiting/turnaround/response metrics, deterministic tie-breaking, bounded state, and assertion-based tests.
- **Next improvements:** Preemptive SRTF and Priority, context-switch overhead, and priority aging.
- **Evidence:** [Project folder](projects/OS-Scheduling-Simulator/) · [CI workflow](.github/workflows/os-scheduling.yml)

## 5. Inventory Management API

- **Area:** Backend engineering, REST APIs, authentication, SQL, transaction design
- **Stack:** Python 3.12, FastAPI, SQLAlchemy 2, PostgreSQL, Alembic, Docker, Pytest
- **Status:** Complete portfolio implementation — merged into main; lint, compile, API integration tests, and migration smoke test pass in CI.
- **Implemented:** Argon2 password hashing, expiring JWT bearer tokens, categories, product CRUD, SKU uniqueness, search and pagination, stock-in/stock-out transactions, insufficient-stock checks, append-only audit history, PostgreSQL Compose setup, and an initial schema migration.
- **Still required before production:** Deploy to a managed PostgreSQL host, replace development secrets, add rate limiting/token revocation, perform a security review, and add live PostgreSQL concurrency tests and operational monitoring.
- **Evidence:** [Project folder](projects/Inventory-Management-API/) · [CI workflow](.github/workflows/inventory-api.yml)

## 6. Reproducible Machine Learning Study

- **Area:** Data analysis, supervised learning, experiment reproducibility, model evaluation
- **Stack:** Python, Pandas, NumPy, scikit-learn, Pytest
- **Status:** Complete baseline study — merged into main; tests and the reproducible experiment run in CI.
- **Implemented:** Scikit-learn bundled Wine Recognition dataset with provenance, stratified fixed-seed split, majority-class baseline, scaled logistic regression, accuracy/balanced accuracy/macro metrics, class report, confusion matrix, and JSON/CSV artifacts.
- **Limitations:** Small curated dataset and a single holdout split; not a production model or a basis for broad generalization.
- **Next improvements:** Repeated stratified cross-validation, calibrated probability analysis, and comparison with a small set of additional baseline models.
- **Evidence:** [Project folder](projects/ML-Wine-Classification/) · [CI workflow](.github/workflows/ml-study.yml)

## 7. Network Monitoring Tool

- **Area:** Computer networks, Python systems utilities, latency measurement, observability
- **Stack:** Python standard library, Pytest
- **Status:** Complete initial utility — merged into main; mocked tests and lint pass in CI.
- **Implemented:** Explicit TCP host/port targets, bracketed IPv6 parsing, configurable timeout and cadence, reachability/latency checks, UTC timestamps, JSON Lines logs, and summary statistics.
- **Safety boundary:** No host discovery, port-range scanning, service authentication, or exploitation. Only use against systems owned or explicitly authorized.
- **Next improvements:** Optional HTTP health checks, alert thresholds, and a scheduled monitoring mode with conservative rate limits.
- **Evidence:** [Project folder](projects/Network-Monitoring-Tool/) · [CI workflow](.github/workflows/network-monitor.yml)

## 8. Memory Management Simulator

- **Area:** Operating systems, virtual memory, page replacement, contiguous allocation
- **Stack:** C11, Make, GCC/Clang, GitHub Actions
- **Status:** Complete initial simulator — merged into main; strict C11 build and assertion-based tests pass in CI.
- **Implemented:** FIFO, LRU, Optimal page replacement with frame snapshots and hit/fault counts; First Fit, Best Fit, and Worst Fit allocation with split free blocks and remaining-capacity reports.
- **Limitations:** Fixed-size educational simulation; allocation deallocation/coalescing and real kernel memory management are out of scope.
- **Next improvements:** Free/coalesce operations, fragmentation metrics, and additional page replacement policies.
- **Evidence:** [Project folder](projects/Memory-Management-Simulator/) · [CI workflow](.github/workflows/memory-simulator.yml)

## Engineering standards

Every project should maintain:

- A README with purpose, features, setup, usage, and limitations
- Clear source/test separation and meaningful commit history
- Automated tests for core behavior
- CI for build, lint, and tests where applicable
- Architecture or design notes for non-trivial systems
- No committed credentials, tokens, database dumps, or personal secrets
- Screenshots or a demo only when they represent working functionality

## Internship preparation

Alongside project development:

- Practice data structures and algorithms consistently.
- Review OOP, DBMS, operating systems, networking, and software engineering.
- Learn Git branching, code review, debugging, and testing workflows.
- Prepare concise explanations of design decisions and trade-offs.
- Keep project claims aligned with what the code actually does.
- Tailor a resume to each role and include links to working, documented projects.
