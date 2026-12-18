# ReproDesk

**A bug tracking and issue management system for software development teams.**

> 🚧 **Under active development.** This README describes the plan for ReproDesk and where the project is today. Only the frontend exists so far, running on mock data. Everything else below is planned.

## The Plan

Teams lose track of bugs reported over chat, email and spreadsheets. ReproDesk will give developers, QA engineers and project managers one place to report, assign, track and resolve bugs, organized by project.

It is being built as a full-stack portfolio project: a React app talking to a Node/Express REST API backed by PostgreSQL, with authentication and role-based authorization.

### What we are building

- **Bug management:** create, view, edit and delete bugs with status (Open, In Progress, Resolved, Closed) and priority (Critical, High, Medium, Low)
- **Search and filtering:** by title/description, status, priority and assignee, with sorting and pagination
- **Accounts and roles:** registration, login, protected routes, role-based permissions
- **Projects and teams:** bugs organized under projects, members with project-level roles, bug assignment
- **Collaboration:** comments and an activity history of status, priority and assignment changes
- **Dashboard and reports:** status and priority breakdowns, recent bugs and activity, trend charts

Full requirements, database design and API plan: [docs/PRD.md](docs/PRD.md).

### Planned architecture

```text
React + Vite (client/)  ──REST/JSON──▶  Express API (server/)  ──▶  PostgreSQL
```

### Roadmap

| Phase | Focus | Status |
| --- | --- | --- |
| 1 | **Frontend stabilization:** routing, bug details page, edit/delete, search/filter/sort | 🔄 Next |
| 2 | Backend foundation: Express, PostgreSQL, migrations, error handling | 📋 Planned |
| 3 | Bug APIs and persistence: replace mock data | 📋 Planned |
| 4 | Authentication and authorization | 📋 Planned |
| 5 | Projects, team membership, assignment | 📋 Planned |
| 6 | Comments and activity history | 📋 Planned |
| 7 | Reports, testing, security, deployment | 📋 Planned |

### Up next: Phase 1

1. Add React Router so every page has a URL
2. Enrich the bug model (description, reporter, assignee, timestamps)
3. Build the bug details page, plus edit and delete
4. Add search, filters and sorting to the bug list
5. Fix the dashboard: show only the latest bugs, add a priority breakdown

## Where It Stands Today

| Feature | Status |
| --- | --- |
| Dashboard with status counts | ✅ Works (mock data) |
| Create bug with validation | ✅ Works (mock data) |
| Bug list with badges; change status | ✅ Works (mock data) |
| Everything else in the plan | 📋 Not started |

Data is held in memory and resets on page refresh.

## Tech Stack

| Layer | Technology | Status |
| --- | --- | --- |
| Frontend | React 18, Vite 5, JavaScript, CSS | In use |
| Backend | Node.js, Express | Planned |
| Database | PostgreSQL | Planned |
| API | REST, JSON | Planned |

## Project Structure

```text
ReproDesk/
├── client/        # React + Vite frontend
├── docs/
│   └── PRD.md
└── README.md
```

A `server/` folder will be added in Phase 2.

## Getting Started

Requires [Node.js](https://nodejs.org/) 18+ and npm.

```bash
git clone https://github.com/PriyanshuSundrani23/ReproDesk.git
cd ReproDesk/client
npm install
npm run dev
```

Open **http://localhost:3000**. No environment variables are needed yet.