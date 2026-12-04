# Portfolio roadmap

This roadmap tracks work intended to demonstrate broad Computer Science and Engineering skills for software engineering internships and entry-level roles.

**Status key:** Planned = not started · In progress = actively building · Complete = implemented, tested, documented, and reviewed.

## 1. AlgoLab — DSA Visualizer

- **Area:** Algorithms, data structures, complexity analysis, interactive frontend engineering
- **Stack:** React 18, TypeScript, Vite, CSS, Vitest
- **Status:** Complete (v2) — merged into `main`; 50 automated tests and the production build passed in GitHub Actions.
- **Implemented:** Five sorting algorithms; Linear/Binary Search; Stack, Queue, Singly Linked List, BST, AVL, and Red-Black trees; BFS/DFS; weighted Dijkstra and A*; synchronized pseudocode walkthroughs; responsive UI; Vitest coverage; GitHub Actions workflow.
- **Next improvements:** Custom graph editor, editable inputs, rotation/recoloring timelines, browser end-to-end tests, and an actual sandboxed code runner.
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

## 4. CPU Scheduling Simulator

- **Area:** Operating systems, process scheduling, C programming, algorithm analysis
- **Stack:** C11, Make, GCC/Clang, GitHub Actions
- **Status:** In progress — initial implementation committed on a feature branch; CI verification and review pending.
- **Implemented:** FCFS, non-preemptive SJF, non-preemptive Priority, Round Robin, Gantt chart, idle CPU intervals, completion/waiting/turnaround/response metrics, deterministic tie-breaking, input validation, and assertion-based tests.
- **Evidence:** [Project folder](projects/OS-Scheduling-Simulator/) · [CI workflow](.github/workflows/os-scheduling.yml)

## 5. Operating Systems Simulator

- **Area:** Systems programming and operating systems
- **Proposed stack:** C
- **Status:** Planned
- **Planned capabilities:** FCFS, SJF, Round Robin, priority scheduling, and memory-allocation demonstrations.
- **Definition of done:** Reproducible sample inputs, expected outputs, tests, and explanations of trade-offs.

## 6. Database-backed Inventory API

- **Area:** Backend development, SQL, data modelling
- **Proposed stack:** Python + FastAPI + PostgreSQL
- **Status:** Planned
- **Planned capabilities:** Products, categories, stock movements, validation, pagination, and audit history.
- **Definition of done:** Schema diagram, migrations, API documentation, integration tests, and safe error handling.

## 7. Machine Learning Study Project

- **Area:** Data analysis and applied machine learning
- **Proposed stack:** Python, Pandas, scikit-learn, Jupyter
- **Status:** Planned
- **Planned capabilities:** A clearly sourced public dataset, exploratory analysis, a baseline model, evaluation metrics, and discussion of limitations.
- **Definition of done:** Reproducible notebook or pipeline, documented data provenance, metrics, and no unsupported performance claims.

## 8. Network Monitoring Utility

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
