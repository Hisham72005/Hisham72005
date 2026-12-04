# Hi, I'm Hisham 👋

**Computer Science & Engineering undergraduate at Daffodil International University**  
**Aspiring Software Engineer · Open to internship opportunities**

I enjoy turning computer-science concepts into practical software. This portfolio demonstrates application development, backend engineering, databases, systems programming, algorithms, machine learning, and networking—with an emphasis on readable code, tests, and honest documentation.

## Project CI

[![Student Management System CI](https://github.com/Hisham72005/StudentManagementSystem/actions/workflows/ci.yml/badge.svg)](https://github.com/Hisham72005/StudentManagementSystem/actions/workflows/ci.yml)
[![AlgoLab CI](https://github.com/Hisham72005/Hisham72005/actions/workflows/dsa-visualizer.yml/badge.svg)](https://github.com/Hisham72005/Hisham72005/actions/workflows/dsa-visualizer.yml)
[![SemesterScore CI](https://github.com/Hisham72005/SemesterScore/actions/workflows/ci.yml/badge.svg)](https://github.com/Hisham72005/SemesterScore/actions/workflows/ci.yml)
[![CPU Scheduling CI](https://github.com/Hisham72005/Hisham72005/actions/workflows/os-scheduling.yml/badge.svg)](https://github.com/Hisham72005/Hisham72005/actions/workflows/os-scheduling.yml)
[![Inventory API CI](https://github.com/Hisham72005/Hisham72005/actions/workflows/inventory-api.yml/badge.svg)](https://github.com/Hisham72005/Hisham72005/actions/workflows/inventory-api.yml)
[![ML Study CI](https://github.com/Hisham72005/Hisham72005/actions/workflows/ml-study.yml/badge.svg)](https://github.com/Hisham72005/Hisham72005/actions/workflows/ml-study.yml)
[![Network Monitor CI](https://github.com/Hisham72005/Hisham72005/actions/workflows/network-monitor.yml/badge.svg)](https://github.com/Hisham72005/Hisham72005/actions/workflows/network-monitor.yml)
[![Memory Simulator CI](https://github.com/Hisham72005/Hisham72005/actions/workflows/memory-simulator.yml/badge.svg)](https://github.com/Hisham72005/Hisham72005/actions/workflows/memory-simulator.yml)

## About me

- 🎓 BSc in Computer Science & Engineering — Daffodil International University
- 💼 Career goal: Software Engineering Internship / Graduate Software Engineer
- 🧩 Interested in full-stack development, backend systems, databases, algorithms, operating systems, networking, and AI/ML
- 🛠️ I value maintainable code, automated tests, clear technical writing, and practical problem solving
- 🌱 Continuously learning by building and improving projects

## Featured projects

### 1. [AlgoLab — DSA Visualizer](projects/DSA-Visualizer/)

An interactive algorithms and data-structures lab built with React, TypeScript, Vite, and Vitest.

- Five sorting algorithms and Linear/Binary Search with synchronized pseudocode walkthroughs
- Stack, Queue, Singly Linked List, Binary Search Tree, AVL Tree, and Red-Black Tree playgrounds
- Animated BFS and DFS plus weighted Dijkstra and A* pathfinding
- Live graph distances, frontier state, shortest-path highlighting, and operation explanations
- 50 automated tests and a production build passing in GitHub Actions

**Status:** v2 merged into main.

### 2. [Student Management System](https://github.com/Hisham72005/StudentManagementSystem)

A full-stack academic records application built with React, TypeScript, FastAPI, SQLAlchemy, and PostgreSQL.

- Student registration, Argon2 password hashing, JWT access tokens, and server-side role-based authorization
- Student directory, course catalogue, enrolment, attendance, and assessment results
- Alembic migrations, Docker Compose, Pytest, and GitHub Actions
- Render deployment blueprint and setup documentation

**Status:** Feature-complete academic MVP. Hosting, production security review, monitoring, backups, and operational hardening remain separate steps; it is not an institution-approved production system.

### 3. [SemesterScore](https://github.com/Hisham72005/SemesterScore)

A C11 command-line GPA calculator.

- Credit-weighted semester GPA and cumulative GPA estimation
- Input validation and documented calculation assumptions
- Make-based build, regression tests, and GCC/Clang CI

### 4. [CPU Scheduling Simulator](projects/OS-Scheduling-Simulator/)

A C11 command-line simulator for classic operating-systems CPU scheduling.

- FCFS, non-preemptive SJF, non-preemptive Priority, and Round Robin
- Gantt chart with CPU idle intervals
- Completion, waiting, turnaround, and response-time metrics
- Deterministic tie-breaking, bounded state, and input validation
- Strict C11 build and assertion-based tests passing in GitHub Actions

**Status:** Merged into main.

### 5. [Inventory Management API](projects/Inventory-Management-API/)

A FastAPI backend with PostgreSQL-ready persistence.

- Argon2 password hashing and expiring JWT bearer authentication
- Product and category management, SKU uniqueness, search, filters, and pagination
- Stock-in/stock-out transactions and append-only audit history
- SQLAlchemy 2, Alembic migration, Dockerfile, and PostgreSQL Docker Compose
- API integration tests, Ruff lint, compile checks, and migration smoke test passing in CI

**Status:** Portfolio implementation complete. Production deployment and security hardening remain future operational work.

### 6. [Reproducible Machine Learning Study](projects/ML-Wine-Classification/)

A repeatable multiclass classification experiment using scikit-learn's bundled Wine Recognition dataset.

- Dataset provenance and fixed-seed stratified train/test split
- Most-frequent baseline compared with StandardScaler + LogisticRegression
- Accuracy, balanced accuracy, macro precision/recall/F1, class report, and confusion matrix
- Reproducible JSON/CSV metrics and prediction artifacts
- Repeatability tests and CI execution

### 7. [Network Monitoring Tool](projects/Network-Monitoring-Tool/)

A Python standard-library TCP endpoint monitor.

- Explicit HOST:PORT and bracketed IPv6 targets
- Configurable count, interval, and connection timeout
- Reachability and latency checks with UTC timestamps
- Structured JSON Lines logs and availability summary
- Mocked network tests; CI does not scan or contact external hosts

### 8. [Memory Management Simulator](projects/Memory-Management-Simulator/)

A C11 educational simulator for virtual-memory and contiguous-allocation concepts.

- FIFO, LRU, and Optimal page replacement with frame-by-frame snapshots
- First Fit, Best Fit, and Worst Fit contiguous memory allocation
- Page hit/fault totals, victim details, allocation results, and remaining space
- Strict C11 build and assertion-based tests passing in GitHub Actions

## Technologies used in projects

**Languages:** C11, Python, TypeScript  
**Frontend:** React, Vite, HTML, CSS  
**Backend:** FastAPI, REST APIs, SQLAlchemy  
**Data:** PostgreSQL, SQLite, Pandas  
**Machine learning:** scikit-learn  
**Testing & engineering:** Pytest, Vitest, Git, GitHub Actions, Docker Compose, Alembic, Make, GCC, Clang

## Computer science interests

- Data Structures & Algorithms
- Object-Oriented Programming and software design
- Database Management Systems
- Operating Systems and systems programming
- Computer Networks and cybersecurity fundamentals
- Artificial Intelligence and Machine Learning

I keep project experience separate from topics I am still studying. The repositories and their documentation are the best source for what is actually implemented.

## Portfolio roadmap

See [PORTFOLIO_ROADMAP.md](PORTFOLIO_ROADMAP.md) for project status, evidence, limitations, and next engineering improvements. See [DEPLOYMENT.md](DEPLOYMENT.md) for hosting configuration, deployment steps, and production-safety notes.

## Connect

- GitHub: [@Hisham72005](https://github.com/Hisham72005)
- University: Daffodil International University

---

*Learning continuously. Building deliberately. Improving one project at a time.*
