# ReproDesk — Product Requirements Document

| | |
| --- | --- |
| **Product** | ReproDesk, a bug tracking and issue management system |
| **Document status** | Draft v1.0 (living document) |
| **Author** | Project owner |
| **Scope** | The complete intended product, not just the current frontend |

**Status legend** (used throughout this document)

| Label | Meaning |
| --- | --- |
| ✅ **Implemented** | Works in the current application (frontend only, on in-memory mock data) |
| 🟡 **Partial** | Exists but is incomplete, or is a placeholder/mock |
| 📋 **Planned** | Not yet built; part of the intended product |

**Priority legend:** **P0** = must have for a usable product, **P1** = should have, **P2** = nice to have.

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Problem Statement](#2-problem-statement)
3. [Product Vision](#3-product-vision)
4. [Target Audience](#4-target-audience)
5. [User Roles and Responsibilities](#5-user-roles-and-responsibilities)
6. [Goals and Objectives](#6-goals-and-objectives)
7. [Functional Requirements](#7-functional-requirements)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Detailed Feature Descriptions](#9-detailed-feature-descriptions)
10. [Expected Behavior of Important Features](#10-expected-behavior-of-important-features)
11. [Application Modules](#11-application-modules)
12. [Main User Workflows](#12-main-user-workflows)
13. [High-Level System Architecture](#13-high-level-system-architecture)
14. [Database Entities and Relationships](#14-database-entities-and-relationships)
15. [High-Level REST API Requirements](#15-high-level-rest-api-requirements)
16. [Authentication and Authorization Requirements](#16-authentication-and-authorization-requirements)
17. [Security Considerations](#17-security-considerations)
18. [Development Phases and Milestones](#18-development-phases-and-milestones)
19. [Acceptance Criteria](#19-acceptance-criteria)
20. [Future Enhancements](#20-future-enhancements)

---

## 1. Product Overview

ReproDesk is a web-based bug tracking and issue management platform for small software teams. Users organize work into **projects**, report **bugs** against them, assign owners, move bugs through a status lifecycle, discuss them in **comments**, and monitor progress on a **dashboard** and in **reports**.

### 1.1 Current state of the application

The repository currently contains only a React 18 + Vite 5 frontend (`client/`). There is no backend, database, authentication or API. All data is an in-memory array seeded from `client/src/data/mockBugs.js`, delivered through a simulated async service (`client/src/Services/bugService.js`, an 800 ms timer). Changes are lost on page refresh.

This section was written from an inspection of the source code.

| Capability | Status | Evidence / notes |
| --- | --- | --- |
| Dashboard with Total / Open / In Progress / Resolved / Closed stat cards | ✅ Implemented | `DashboardPage.jsx` derives counts from the bug list |
| Create bug form (title, description, priority) with validation | ✅ Implemented | `CreateBugForm.jsx`; title ≥ 5 chars, description required; new bugs default to Open |
| Bug table with priority and status badges | ✅ Implemented | `RecentBugsTable.jsx`, `BugBadge.jsx` |
| Update bug status (Open, In Progress, Resolved, Closed) | ✅ Implemented | Dropdown in the table on the All Bugs page only |
| App shell: sidebar, header, page switching | ✅ Implemented | State-based navigation in `App.jsx`; no URL routing |
| Loading and error states for bug fetch | ✅ Implemented | `isLoading` / `error` state in `App.jsx` |
| "Recent bugs" on dashboard | 🟡 Partial | Shows all bugs, not just the most recent, and does not sort by date |
| Bug fields | 🟡 Partial | Mock bugs have id, title, priority, status, createdAt. The form captures a description, but no screen displays it and mock bugs have none. No reporter, assignee or modified timestamp |
| Data access layer | 🟡 Partial | `bugService.fetchBugs()` is a seam for a future API but returns mock data. Create and status change are handled directly in `App.jsx` state |
| Header user area | 🟡 Partial | Hard-coded name, role and initials. Header title is always "Dashboard" |
| Reports page, Settings page | 🟡 Partial | Placeholder text only |
| Bug details page, edit bug, delete bug | 📋 Planned | |
| Search, filter, sort, pagination | 📋 Planned | |
| Priority breakdown, charts, activity overview | 📋 Planned | |
| Everything on the backend, database, auth, projects, collaboration | 📋 Planned | |

### 1.2 Known gaps to address in Phase 1

- Navigation is state-based: no URLs, no browser back button, refresh returns to the Dashboard.
- Bug IDs (`BUG-101`…) are generated on the client; `createdAt` is a date-only string.
- `isSubmitting` in the create form is never set to true because submit is synchronous.
- Creation is only available from the Dashboard and status change only from All Bugs.
- No automated tests or linting configuration.
- The folder `Services/` is capitalized while its siblings (`data`, `pages`, `components`) are lowercase.

---

## 2. Problem Statement

Small development teams often track bugs in chat messages, email threads and spreadsheets. As a result:

- Bugs are lost or reported twice, and there is no single source of truth.
- It is unclear who owns a bug, how severe it is, or what state it is in.
- Context is scattered: reproduction details and discussion live in different places.
- There is no history of who changed what, and when.
- Project managers cannot easily see overall progress or where the backlog is growing.

Large tools such as Jira solve these problems but are heavy to configure for small teams and student projects. ReproDesk provides the essential bug lifecycle without enterprise complexity.

---

## 3. Product Vision

> A focused, easy-to-understand bug tracker where every bug has a clear owner, priority, status and history, and where a team can see the health of a project at a glance.

**Design principles**

1. **Simple over comprehensive.** Do the core bug workflow well before adding features.
2. **One clear lifecycle.** Four statuses and four priorities, applied consistently everywhere.
3. **Traceable.** Important changes are recorded with who made them and when.
4. **Project-scoped.** Data and permissions are organized around projects.
5. **Honest scope.** Each phase ships something that works end to end.

---

## 4. Target Audience

- Software developers who investigate and fix bugs.
- QA engineers and testers who find and report bugs and verify fixes.
- Project managers and team leads who prioritize work and track progress.
- Small development teams, including student teams building software projects.

**Out of scope audiences:** large enterprises with complex workflow, compliance or multi-tenant administration needs; end-customers filing support tickets (a possible future enhancement).

---

## 5. User Roles and Responsibilities

Roles are assigned **per project** through project membership. There is no global admin in the initial product. A user who creates a project becomes its Manager.

| Role | Typical person | Responsibilities |
| --- | --- | --- |
| **Manager** | Project manager, team lead | Creates and configures the project, manages members and their roles, sets priorities, assigns bugs, can delete bugs and moderate comments, reviews dashboards and reports |
| **Developer** | Software developer | Works on bugs: updates status, adjusts priority, assigns bugs, comments |
| **Tester** | QA engineer | Reports bugs, comments, edits their own reports, verifies fixes by closing or reopening bugs |

### 5.1 Permission matrix (proposed)

| Action | Manager | Developer | Tester |
| --- | :---: | :---: | :---: |
| View project, bugs, comments, activity, dashboard | ✔ | ✔ | ✔ |
| Create bug | ✔ | ✔ | ✔ |
| Edit title / description | ✔ | Own bugs | Own bugs |
| Change priority | ✔ | ✔ | — |
| Change status (any transition) | ✔ | ✔ | Close or reopen only |
| Assign / reassign bug | ✔ | ✔ | — |
| Delete bug | ✔ | — | — |
| Add comment | ✔ | ✔ | ✔ |
| Edit / delete own comment | ✔ | ✔ | ✔ |
| Delete any comment | ✔ | — | — |
| Add / remove members, change member roles | ✔ | — | — |
| Edit project details, delete project | ✔ | — | — |

"Close or reopen only" means a Tester may move a bug from Resolved to Closed, or from Resolved or Closed back to Open. The matrix is a starting point and may be simplified (for example, merging Developer and Tester permissions) if it proves too complex to implement and test.

---

## 6. Goals and Objectives

### 6.1 Product goals

| # | Goal | Measure of success |
| --- | --- | --- |
| G1 | Centralized bug tracking | A team can run its whole bug lifecycle in ReproDesk |
| G2 | Clear ownership and priority | Every bug shows reporter, assignee, priority and status |
| G3 | Project-wise issue management | Bugs, members and statistics are scoped to projects |
| G4 | Team collaboration | Comments and activity history on every bug |
| G5 | Secure access | Only authenticated members can see project data; actions follow the role matrix |
| G6 | Progress visibility | Dashboard and reports reflect current project state |

### 6.2 Engineering goals (portfolio)

The project should let its author explain and demonstrate: frontend/backend separation, RESTful API design, relational schema design with migrations, input validation, authentication and authorization, centralized error handling, a modular backend, environment-based configuration, secure handling of secrets, and automated testing of critical paths.

### 6.3 Non-goals

Real-time collaboration (WebSockets), mobile apps, third-party integrations (GitHub, Slack), custom workflows, multi-tenant organizations, billing, and microservices are explicitly out of scope for the initial product.

---

## 7. Functional Requirements

Requirement IDs are stable references for planning and tests.

### 7.1 Bug management (BUG)

| ID | Requirement | Priority | Status |
| --- | --- | :---: | --- |
| BUG-01 | Create a bug with title, description and priority; status defaults to Open | P0 | ✅ Implemented (in-memory) |
| BUG-02 | View a list of bugs with ID, title, priority, status and created date | P0 | ✅ Implemented (in-memory) |
| BUG-03 | Change a bug's status among Open, In Progress, Resolved, Closed | P0 | ✅ Implemented (in-memory, All Bugs page) |
| BUG-04 | View a dedicated details page for one bug | P0 | 📋 Planned |
| BUG-05 | Edit a bug's title, description and priority | P0 | 📋 Planned |
| BUG-06 | Delete a bug (with confirmation) | P0 | 📋 Planned |
| BUG-07 | Record the reporter automatically | P0 | 📋 Planned (Phase 4) |
| BUG-08 | Assign a bug to a project member; unassign | P0 | 📋 Planned (Phase 5) |
| BUG-09 | Store creation and last-modified timestamps | P0 | 🟡 Partial (createdAt only, date-only) |
| BUG-10 | Priority levels: Critical, High, Medium, Low | P0 | ✅ Implemented |
| BUG-11 | Optional structured reproduction fields (steps to reproduce, expected vs. actual) | P2 | 📋 Planned (description covers this initially) |

### 7.2 Search, filtering and sorting (SRC)

| ID | Requirement | Priority | Status |
| --- | --- | :---: | --- |
| SRC-01 | Search bugs by title or description (case-insensitive substring) | P0 | 📋 Planned |
| SRC-02 | Filter by status | P0 | 📋 Planned |
| SRC-03 | Filter by priority | P0 | 📋 Planned |
| SRC-04 | Filter by assignee (including "Unassigned" and "Assigned to me") | P1 | 📋 Planned |
| SRC-05 | Sort by created date, priority or status, ascending or descending | P0 | 📋 Planned |
| SRC-06 | Paginate the bug list (server-side once the API exists) | P1 | 📋 Planned |
| SRC-07 | Filters, sort and page are reflected in the URL so views can be shared and survive refresh | P2 | 📋 Planned |

### 7.3 Dashboard (DSH)

| ID | Requirement | Priority | Status |
| --- | --- | :---: | --- |
| DSH-01 | Show total bugs and counts for Open, In Progress, Resolved, Closed | P0 | ✅ Implemented (client-side counts) |
| DSH-02 | Show priority-wise breakdown | P0 | 📋 Planned |
| DSH-03 | Show the N most recently reported bugs (default 5), newest first | P0 | 🟡 Partial (shows all bugs) |
| DSH-04 | Show recent project activity (latest status, assignment and comment events) | P1 | 📋 Planned (needs activity history) |
| DSH-05 | Show simple charts: status distribution and priority distribution | P1 | 📋 Planned |
| DSH-06 | Project selector; dashboard figures are scoped to the selected project | P0 | 📋 Planned (needs projects) |

### 7.4 Authentication and user management (AUTH)

| ID | Requirement | Priority | Status |
| --- | --- | :---: | --- |
| AUTH-01 | Register with name, email and password | P0 | 📋 Planned |
| AUTH-02 | Log in with email and password; log out | P0 | 📋 Planned |
| AUTH-03 | Passwords stored only as salted hashes | P0 | 📋 Planned |
| AUTH-04 | Protected routes on the frontend; protected endpoints on the backend | P0 | 📋 Planned |
| AUTH-05 | Role-based authorization using project roles | P0 | 📋 Planned |
| AUTH-06 | View and edit own profile (name); change password | P1 | 📋 Planned |
| AUTH-07 | Header shows the real signed-in user | P0 | 🟡 Partial (hard-coded placeholder) |

### 7.5 Project management (PRJ)

| ID | Requirement | Priority | Status |
| --- | --- | :---: | --- |
| PRJ-01 | Create a project (name, short key, description); creator becomes Manager | P0 | 📋 Planned |
| PRJ-02 | List the projects the user belongs to; switch between them | P0 | 📋 Planned |
| PRJ-03 | Edit and delete a project (Manager only) | P1 | 📋 Planned |
| PRJ-04 | Every bug belongs to exactly one project | P0 | 📋 Planned |
| PRJ-05 | Add an existing user to a project by email with a role; change role; remove member | P0 | 📋 Planned |
| PRJ-06 | Project-level permissions enforced per the matrix in §5.1 | P0 | 📋 Planned |
| PRJ-07 | Project-specific dashboard | P0 | 📋 Planned |

### 7.6 Collaboration (COL)

| ID | Requirement | Priority | Status |
| --- | --- | :---: | --- |
| COL-01 | Add comments to a bug; show author and time | P0 | 📋 Planned |
| COL-02 | Edit or delete own comment; Manager can delete any | P1 | 📋 Planned |
| COL-03 | Record activity when status, priority or assignee changes (old value, new value, actor, time) | P0 | 📋 Planned |
| COL-04 | Record bug creation and title/description edits in activity history | P1 | 📋 Planned |
| COL-05 | Show a chronological activity timeline on the bug details page | P0 | 📋 Planned |

### 7.7 Reporting (RPT)

| ID | Requirement | Priority | Status |
| --- | --- | :---: | --- |
| RPT-01 | Open vs. resolved/closed counts for a project | P0 | 📋 Planned |
| RPT-02 | Priority distribution | P0 | 📋 Planned |
| RPT-03 | Bugs reported over time (daily or weekly buckets) | P1 | 📋 Planned |
| RPT-04 | Bugs opened vs. resolved over time (trend) | P1 | 📋 Planned |
| RPT-05 | Per-assignee workload (open bugs per member) | P1 | 📋 Planned |
| RPT-06 | Cross-project summary for a user | P2 | 📋 Planned |

---

## 8. Non-Functional Requirements

Targets are sized for a portfolio project, not a large production system.

| Category | Requirement |
| --- | --- |
| **Performance** | Bug list, search and dashboard endpoints respond in under 500 ms for a project with 1,000 bugs on a typical development machine or free-tier host. List endpoints are always paginated. Add indexes for common filters |
| **Security** | See §17. No secrets in source control; all input validated on the server |
| **Usability** | Consistent badges and terminology; clear empty, loading and error states; inline form validation; destructive actions require confirmation |
| **Responsiveness** | Usable on desktop and tablet widths; basic mobile layout (a mobile breakpoint already exists in the current CSS) |
| **Accessibility** | Semantic HTML, labelled form controls, keyboard-operable controls, sufficient color contrast; status and priority are conveyed by text, not only color |
| **Reliability** | Consistent error responses; the server never crashes on bad input; database writes that touch multiple tables use transactions |
| **Maintainability** | Modular backend (routes, controllers, services, data access); reusable frontend components; consistent naming; formatting and linting configured |
| **Testability** | Backend API tests cover auth, authorization and bug CRUD. Frontend tests cover critical components and helpers. Tests run with a single command |
| **Data integrity** | Foreign keys, NOT NULL and CHECK constraints enforce valid statuses, priorities and relationships at the database level |
| **Portability** | Runs on Node.js 20 LTS (Vite 5 requires Node 18+). Configuration through environment variables |
| **Observability** | Request logging in development; errors logged server-side with no sensitive data |
| **Documentation** | README kept accurate; PRD updated as scope changes; API endpoints documented; `.env.example` provided |

---

## 9. Detailed Feature Descriptions

### 9.1 Bug lifecycle

Each bug has a **status** and a **priority**.

| Status | Meaning |
| --- | --- |
| Open | Reported, not yet being worked on |
| In Progress | Someone is actively working on it |
| Resolved | A fix has been made, awaiting verification |
| Closed | Verified or otherwise finished; no further work expected |

| Priority | Meaning |
| --- | --- |
| Critical | System unusable or data at risk; needs immediate attention |
| High | Major feature broken; no reasonable workaround |
| Medium | Feature partly impaired or a workaround exists (default) |
| Low | Minor or cosmetic |

The initial product allows **any transition** between the four statuses (this matches the current UI). Every transition is recorded in the activity history. Stricter workflow rules (for example, requiring Resolved before Closed) can be introduced later if useful.

### 9.2 Bug identifiers

Each project has a short key (for example `RD`). Each bug receives a per-project sequence number, shown as `RD-12`. This replaces the current client-generated `BUG-101` style IDs. The database primary key is separate and internal.

### 9.3 Bug details page

Shows the full title and description, status, priority, reporter, assignee, created and last-updated timestamps, comments, and the activity timeline. Users with the right permissions can edit fields, change status and priority, reassign, and delete from this page.

### 9.4 Bug list

A paginated table of the selected project's bugs with a search box, status/priority/assignee filters and sortable columns. Each row links to the details page. Quick status change from the list is retained for permitted roles.

### 9.5 Dashboard

Per-project view containing stat cards (total and per status), a priority breakdown, the latest bugs, recent activity and two simple charts (status and priority distribution). Figures come from dedicated statistics endpoints so they remain correct when the list is paginated.

### 9.6 Projects and membership

A project has a name, a unique short key and an optional description. Managers add existing users by email and choose a role. A project must always have at least one Manager.

### 9.7 Comments and activity history

**Comments** are plain-text messages on a bug. **Activity entries** are system-generated records of changes: creation, status, priority, assignee, and title/description edits. Both appear in a chronological timeline on the bug details page; comments are authored by users, activity entries are written by the server and cannot be edited.

### 9.8 Reports

A Reports page, scoped to the selected project, showing open vs. closed counts, priority distribution, bugs over time, opened-vs-resolved trend and per-assignee workload. Charts should be simple and readable; accuracy matters more than variety.

---

## 10. Expected Behavior of Important Features

### 10.1 Creating a bug

1. The user opens the create form from the project's bug list or dashboard.
2. **Title:** required, trimmed, 5 to 150 characters. **Description:** required, trimmed, up to 5,000 characters. **Priority:** one of the four values; defaults to Medium.
3. Invalid input shows field-level messages and no request is sent. The server validates again and returns 400 with per-field details.
4. On success: the bug is created with status Open, the reporter is the signed-in user, a per-project bug number is assigned, an activity entry "created" is recorded, and the user lands on the bug details page (or sees the new bug at the top of the list).
5. While the request is in flight the submit button is disabled and shows a submitting label.

### 10.2 Changing status, priority or assignee

- Only permitted roles (§5.1) can change these fields; others do not see the controls, and the server returns 403 if they try.
- The change is saved immediately; the UI updates on success and shows an error message and reverts on failure.
- If the new value equals the old value, nothing is recorded.
- Each real change creates exactly one activity entry containing the actor, field, old value, new value and timestamp. The bug's `updated_at` is refreshed. The bug update and activity insert happen in one transaction.

### 10.3 Deleting a bug

The user confirms in a dialog. The bug and its comments and activity are removed (cascade). A deleted bug's URL shows a "Bug not found" page. Only Managers can delete.

### 10.4 Search, filter, sort and pagination

- Search matches the title or description, case-insensitive, ignoring leading/trailing whitespace; an empty search returns everything.
- Filters combine with AND. Search, filters, sort and page can be combined.
- Default sort is newest first. Sorting by priority follows severity (Critical, High, Medium, Low), not alphabetical order.
- Changing a filter, search term or sort resets to page 1.
- An empty result shows a "No bugs match your filters" state with a clear-filters action.
- Default page size 10 (maximum 50).

### 10.5 Registration and login

- Registration requires a name, a valid email (unique, case-insensitive) and a password of at least 8 characters. Duplicate emails return 409.
- Login with wrong email or wrong password returns the same generic error ("Invalid email or password") to avoid revealing which accounts exist.
- A logged-out user visiting a protected page is redirected to the login page and returned to the originally requested page after logging in.
- Logging out clears the session; protected API calls then return 401.

### 10.6 Project membership

- Adding a member requires that the user already has an account (matched by email). An unknown email shows a clear message.
- The last Manager cannot be removed or demoted.
- Removing a member does not delete their past bugs, comments or activity; their name remains on historical records. Bugs assigned to a removed member become unassigned, and the unassignment is recorded in the activity history.

### 10.7 Comments

Comments are plain text (1 to 2,000 characters), displayed oldest first with author and time, and rendered as text, never as HTML.

---

## 11. Application Modules

| Module | Frontend responsibility | Backend responsibility | Phase |
| --- | --- | --- | :---: |
| **Layout and navigation** | App shell, sidebar, header, routing, protected routes | — | 1, 4 |
| **Bugs** | List, create/edit form, details page, badges, filters | Bug CRUD, search/filter/sort, pagination, validation | 1, 3 |
| **Dashboard** | Stat cards, charts, recent bugs/activity | Statistics endpoints | 1, 3, 7 |
| **Auth and users** | Register, login, profile, auth state | Registration, login, password hashing, token handling, auth middleware | 4 |
| **Projects and members** | Project switcher, project settings, member management | Project CRUD, membership, role checks | 5 |
| **Collaboration** | Comment box, timeline | Comments API, activity logging | 6 |
| **Reports** | Report charts and tables | Aggregation queries | 7 |
| **Shared / platform** | Reusable UI components, API client, error and loading handling | Config, database access, error handler, validation, logging | 1, 2 |

---

## 12. Main User Workflows

### 12.1 Report and resolve a bug

1. Tester logs in and opens the project.
2. Tester creates a bug with title, description and priority.
3. Manager or Developer reviews it, adjusts priority and assigns it to a developer.
4. Developer sets the status to In Progress and comments with findings.
5. Developer fixes the problem and sets status to Resolved.
6. Tester verifies the fix and sets status to Closed, or reopens it with a comment.
7. Every step is visible in the bug's activity timeline.

### 12.2 Set up a project

1. A registered user creates a project (name, key, description) and becomes its Manager.
2. The Manager adds team members by email and assigns roles.
3. Members see the project in their project list and can start reporting bugs.

### 12.3 Find the right bug

1. User opens the bug list, types a search term, filters by status or priority, and sorts.
2. User opens a bug from the list to read details and discuss.

### 12.4 Review progress

1. Manager opens the project dashboard to see status and priority distribution and recent activity.
2. Manager opens Reports to review the trend and per-assignee workload, then reprioritizes or reassigns bugs.

---

## 13. High-Level System Architecture

### 13.1 Overview

```text
┌─────────────────────┐   HTTPS / JSON    ┌──────────────────────────┐        ┌──────────────┐
│  React SPA (Vite)   │ ────────────────▶ │  Express REST API        │ ─────▶ │  PostgreSQL  │
│  client/            │ ◀──────────────── │  server/                 │ ◀───── │              │
└─────────────────────┘                   └──────────────────────────┘        └──────────────┘
  routing, UI, forms                       auth, validation, business          persistent data,
  calls API via a                          rules, authorization,               constraints,
  single API client                        error handling                      migrations
```

The frontend and backend are separate applications in one repository. They communicate only through the REST API.

### 13.2 Repository structure

**Today**

```text
ReproDesk/
├── client/
├── docs/PRD.md
├── .gitignore
└── README.md
```

**Target (folders are added only when work begins on them)**

```text
ReproDesk/
├── client/
│   └── src/
│       ├── api/            # API client (replaces mock data access)
│       ├── components/
│       ├── context/        # auth (and project) context
│       ├── data/           # mock data until Phase 3, then removed
│       ├── hooks/
│       ├── pages/
│       ├── services/       # bug service etc. (calls the API from Phase 3)
│       └── utils/
├── server/
│   ├── migrations/         # versioned SQL schema changes
│   ├── src/
│   │   ├── config/         # env loading and validation
│   │   ├── db/             # connection pool, query helpers
│   │   ├── middleware/     # auth, role checks, validation, error handler
│   │   ├── modules/        # auth, users, projects, bugs, comments, reports
│   │   │   └── bugs/       #   bugs.routes.js, bugs.controller.js,
│   │   │                   #   bugs.service.js, bugs.repository.js, bugs.schema.js
│   │   ├── app.js          # Express app setup (no listen)
│   │   └── server.js       # starts the HTTP server
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── PRD.md
│   ├── api.md              # endpoint reference (added in Phase 3)
│   └── screenshots/        # added when screenshots exist
├── .gitignore
└── README.md
```

Each backend module separates concerns: **routes** (URL and middleware wiring), **controllers** (HTTP in/out), **services** (business rules, permissions, transactions) and **repositories** (SQL only). This keeps SQL out of controllers and makes services testable.

### 13.3 Technology stack evaluation

The intended stack (React + Vite + JavaScript + CSS, Node.js + Express, PostgreSQL, REST + JSON) is **appropriate and should be kept**.

- **PostgreSQL** is a good fit: the data is relational (users, projects, members, bugs, comments), integrity constraints matter, and SQL aggregation suits the reports.
- **Express** is minimal and widely used, which makes the architecture visible rather than hidden behind a framework.
- **REST + JSON** maps cleanly to the resources. GraphQL would add complexity without benefit here.
- **JavaScript** is fine. Migrating to TypeScript is not required and would slow early progress.

**Additions that are justified**, introduced only in the phase that needs them:

| Library | Purpose | Phase |
| --- | --- | :---: |
| `react-router-dom` | URL routes for bug details, login and protected routes; replaces state-based page switching | 1 |
| `pg` | PostgreSQL driver with connection pooling; hand-written parameterized SQL | 2 |
| SQL migration runner (for example `node-pg-migrate`) | Versioned, repeatable schema changes | 2 |
| `dotenv` (or Node's `--env-file`) | Load environment variables from `.env` | 2 |
| `cors` | Allow the frontend origin if not using the Vite dev proxy | 2 |
| `zod` (or `express-validator`) | Request validation with clear error messages | 2–3 |
| `bcrypt` (or `bcryptjs`) | Password hashing | 4 |
| `jsonwebtoken` | Signed session tokens | 4 |
| `cookie-parser` | Read the auth cookie (if the cookie approach is chosen) | 4 |
| `helmet`, `express-rate-limit` | Security headers; throttle login attempts | 4, 7 |
| Vitest + React Testing Library | Frontend tests (integrates with Vite) | 1 or 7 |
| Jest or Vitest + Supertest | Backend API tests | 3 onward |
| A small chart library (for example `recharts`) | Dashboard and report charts | 7 |
| Docker Compose (optional) | One-command local PostgreSQL | 2 |

**Deliberately not added:** Redux or other global state libraries (React state and context are enough), a CSS framework (the existing design tokens in `index.css` are sufficient), GraphQL, WebSockets, microservices.

**Open decision (ORM vs. SQL):** The plan uses `pg` with hand-written SQL, which teaches schema design, joins and transactions and is easy to explain in interviews. An ORM such as Prisma is a reasonable alternative; record the decision when Phase 2 starts.

### 13.4 Frontend architecture notes

- Replace state-based navigation with React Router in Phase 1.
- Keep all data access behind `services/` so swapping mock data for HTTP calls in Phase 3 does not touch pages and components.
- Expose a single API client that attaches credentials and handles 401 responses globally (Phase 4).
- During development, use the Vite dev-server proxy to forward `/api` to the Express server so the browser sees a single origin (no CORS or cross-site cookie issues).

### 13.5 Backend architecture notes

- Centralized error-handling middleware converts thrown errors into the standard error response (§15.2).
- Request validation runs as middleware before controllers.
- Authentication middleware attaches the user; a project-role middleware checks membership and role for project-scoped routes.
- Configuration is read once at startup and validated; the server fails fast if required variables are missing.
- A `GET /api/health` endpoint checks that the server and database are reachable.

### 13.6 Deployment (Phase 7)

A static host for the built frontend, a Node host for the API and a managed PostgreSQL instance, with environment variables set in the hosting dashboard. Specific providers are chosen at deployment time.

---

## 14. Database Entities and Relationships

### 14.1 Entity-relationship diagram

```mermaid
erDiagram
    USERS ||--o{ PROJECT_MEMBERS : "belongs to projects via"
    PROJECTS ||--o{ PROJECT_MEMBERS : "has"
    PROJECTS ||--o{ BUGS : "contains"
    USERS ||--o{ BUGS : "reports"
    USERS |o--o{ BUGS : "is assigned"
    BUGS ||--o{ COMMENTS : "has"
    USERS ||--o{ COMMENTS : "writes"
    BUGS ||--o{ BUG_ACTIVITY : "has"
    USERS |o--o{ BUG_ACTIVITY : "performs"
```

### 14.2 Tables

Six tables. Names use `snake_case`; timestamps are `timestamptz`. Enumerations are `text` columns with `CHECK` constraints (simpler to migrate than native enum types).

**users**

| Column | Type | Constraints |
| --- | --- | --- |
| id | bigint, identity | PK |
| name | text | NOT NULL |
| email | text | NOT NULL, UNIQUE (stored lowercased) |
| password_hash | text | NOT NULL |
| created_at | timestamptz | NOT NULL, default now() |

**projects**

| Column | Type | Constraints |
| --- | --- | --- |
| id | bigint, identity | PK |
| name | text | NOT NULL |
| key | text | NOT NULL, UNIQUE, 2–6 uppercase letters |
| description | text | |
| next_bug_number | integer | NOT NULL, default 1 |
| created_by | bigint | FK → users.id |
| created_at | timestamptz | NOT NULL, default now() |

**project_members** (join table between users and projects)

| Column | Type | Constraints |
| --- | --- | --- |
| project_id | bigint | FK → projects.id ON DELETE CASCADE |
| user_id | bigint | FK → users.id ON DELETE CASCADE |
| role | text | NOT NULL, CHECK in (`manager`, `developer`, `tester`) |
| joined_at | timestamptz | NOT NULL, default now() |
| | | PRIMARY KEY (project_id, user_id) |

**bugs**

| Column | Type | Constraints |
| --- | --- | --- |
| id | bigint, identity | PK |
| project_id | bigint | NOT NULL, FK → projects.id ON DELETE CASCADE |
| bug_number | integer | NOT NULL; UNIQUE (project_id, bug_number) |
| title | text | NOT NULL |
| description | text | NOT NULL |
| status | text | NOT NULL, default `Open`, CHECK in (`Open`, `In Progress`, `Resolved`, `Closed`) |
| priority | text | NOT NULL, default `Medium`, CHECK in (`Critical`, `High`, `Medium`, `Low`) |
| reporter_id | bigint | NOT NULL, FK → users.id |
| assignee_id | bigint | NULL, FK → users.id ON DELETE SET NULL |
| created_at | timestamptz | NOT NULL, default now() |
| updated_at | timestamptz | NOT NULL, default now() |

**comments**

| Column | Type | Constraints |
| --- | --- | --- |
| id | bigint, identity | PK |
| bug_id | bigint | NOT NULL, FK → bugs.id ON DELETE CASCADE |
| author_id | bigint | NOT NULL, FK → users.id |
| body | text | NOT NULL, length 1–2000 |
| created_at | timestamptz | NOT NULL, default now() |
| updated_at | timestamptz | NOT NULL, default now() |

**bug_activity**

| Column | Type | Constraints |
| --- | --- | --- |
| id | bigint, identity | PK |
| bug_id | bigint | NOT NULL, FK → bugs.id ON DELETE CASCADE |
| actor_id | bigint | NULL, FK → users.id ON DELETE SET NULL |
| action | text | NOT NULL, CHECK in (`created`, `status_changed`, `priority_changed`, `assignee_changed`, `title_changed`, `description_changed`) |
| old_value | text | NULL |
| new_value | text | NULL |
| created_at | timestamptz | NOT NULL, default now() |

For `assignee_changed`, `old_value` and `new_value` hold user IDs (or NULL for unassigned), which the API resolves to names when it returns the timeline.

### 14.3 Relationships

| Relationship | Type | Notes |
| --- | --- | --- |
| Users ↔ Projects | many-to-many via `project_members` | The role lives on the membership, not the user |
| Project → Bugs | one-to-many | A bug belongs to exactly one project |
| User → Bugs (reporter) | one-to-many | Required |
| User → Bugs (assignee) | one-to-many | Optional |
| Bug → Comments | one-to-many | Cascade delete |
| Bug → Activity | one-to-many | Cascade delete |
| User → Comments / Activity | one-to-many | Preserved on user changes (activity actor set to NULL if a user is removed) |

### 14.4 Design decisions

- **Roles on membership** rather than on the user, so the same person can be a Manager in one project and a Tester in another. No separate `roles` table; three fixed roles don't justify one.
- **Per-project bug numbers** use `projects.next_bug_number`, incremented inside the bug-creation transaction (`UPDATE … RETURNING`) so concurrent creates never collide.
- **`updated_at`** is set by the application on every bug change (a trigger is an alternative).
- **Hard delete** for bugs in the initial product; soft delete is a possible enhancement.
- **No user deletion** in the initial product, which avoids orphaned history. Users are removed from projects, not from the system.
- **Activity is append-only.** Rows are never updated.
- **Indexes** (added with the migration that needs them): `bugs(project_id, status)`, `bugs(project_id, priority)`, `bugs(project_id, created_at DESC)`, `bugs(assignee_id)`, `comments(bug_id, created_at)`, `bug_activity(bug_id, created_at)`, `project_members(user_id)`. Search starts with `ILIKE`; PostgreSQL full-text search is an option if needed.

### 14.5 Schema evolution plan

Because bug APIs (Phase 3) come before users and projects (Phases 4 and 5), the schema is built incrementally with migrations:

| Phase | Migration |
| --- | --- |
| 3 | `bugs` with title, description, status, priority, timestamps, plus a CHECK constraint on status and priority |
| 4 | `users`; add `bugs.reporter_id`; existing rows are assigned to a seeded demo user |
| 5 | `projects`, `project_members`; add `bugs.project_id`, `bug_number`, `assignee_id`; existing bugs are moved into a default project |
| 6 | `comments`, `bug_activity` |

This keeps every phase shippable and gives real experience with schema evolution. The end state is the schema above.

---

## 15. High-Level REST API Requirements

### 15.1 Conventions

- Base path `/api`. JSON request and response bodies. Resource names are plural nouns; HTTP methods carry the meaning.
- Success codes: 200 (OK), 201 (created, with the new resource), 204 (no content, for deletes).
- Error codes: 400 (validation), 401 (not authenticated), 403 (not permitted), 404 (not found), 409 (conflict, such as a duplicate email), 500 (unexpected).
- Lists accept `page`, `limit`, `sort` and filter parameters and return `{ data: [...], meta: { page, limit, total } }`.
- Field names in JSON use `camelCase` (the current mock data already does).

### 15.2 Standard error response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [{ "field": "title", "message": "Title must be at least 5 characters" }]
  }
}
```

Unexpected errors return a generic message; stack traces are never sent to clients.

### 15.3 Endpoints

All endpoints except registration, login and health require authentication.

| Area | Method and path | Purpose | Min. role |
| --- | --- | --- | --- |
| Health | `GET /api/health` | Server and database check (public) | — |
| Auth | `POST /api/auth/register` | Create account (public) | — |
| | `POST /api/auth/login` | Log in (public) | — |
| | `POST /api/auth/logout` | Log out | any |
| | `GET /api/auth/me` | Current user | any |
| Users | `PATCH /api/users/me` | Update own profile | any |
| | `PATCH /api/users/me/password` | Change own password | any |
| Projects | `POST /api/projects` | Create project (creator becomes Manager) | any |
| | `GET /api/projects` | Projects the user belongs to | any |
| | `GET /api/projects/:projectId` | Project details | member |
| | `PATCH /api/projects/:projectId` | Update project | manager |
| | `DELETE /api/projects/:projectId` | Delete project | manager |
| Members | `GET /api/projects/:projectId/members` | List members | member |
| | `POST /api/projects/:projectId/members` | Add member by email with role | manager |
| | `PATCH /api/projects/:projectId/members/:userId` | Change role | manager |
| | `DELETE /api/projects/:projectId/members/:userId` | Remove member | manager |
| Bugs | `GET /api/projects/:projectId/bugs` | List with `q`, `status`, `priority`, `assigneeId`, `sort`, `order`, `page`, `limit` | member |
| | `POST /api/projects/:projectId/bugs` | Create bug | member |
| | `GET /api/projects/:projectId/bugs/:bugNumber` | Bug details | member |
| | `PATCH /api/projects/:projectId/bugs/:bugNumber` | Update fields (permission depends on field) | per §5.1 |
| | `DELETE /api/projects/:projectId/bugs/:bugNumber` | Delete bug | manager |
| Comments | `GET /api/projects/:projectId/bugs/:bugNumber/comments` | List comments | member |
| | `POST /api/projects/:projectId/bugs/:bugNumber/comments` | Add comment | member |
| | `PATCH /api/comments/:commentId` | Edit own comment | author |
| | `DELETE /api/comments/:commentId` | Delete comment | author or manager |
| Activity | `GET /api/projects/:projectId/bugs/:bugNumber/activity` | Bug timeline | member |
| | `GET /api/projects/:projectId/activity` | Recent project activity | member |
| Statistics | `GET /api/projects/:projectId/stats` | Totals by status and priority, recent bugs | member |
| Reports | `GET /api/projects/:projectId/reports/trends` | Bugs opened/resolved over time | member |
| | `GET /api/projects/:projectId/reports/workload` | Open bugs per assignee | member |

**Phase 3 note (before projects exist):** bugs are initially exposed at `/api/bugs` and `/api/bugs/stats`, then moved under `/api/projects/:projectId` in Phase 5. The frontend `bugService` is the only place that needs to change.

---

## 16. Authentication and Authorization Requirements

### 16.1 Authentication

- Passwords are hashed with bcrypt (cost factor 10–12) and never logged, returned or stored in plain text.
- Minimum password length 8. Email format validated; email normalized to lowercase.
- Login failures return one generic message. Login endpoint is rate-limited (Phase 7 at the latest).
- Sessions use a signed JWT with a limited lifetime (for example 24 hours). Preferred delivery: an `HttpOnly`, `SameSite=Lax` cookie (`Secure` in production), so scripts cannot read the token. Alternative: a bearer token in the `Authorization` header. **The final choice is made at the start of Phase 4** and recorded here. Refresh tokens are out of scope.
- The signing secret comes from an environment variable and is never committed.
- Frontend: an auth context holds the current user (loaded via `GET /api/auth/me`); protected routes redirect to login; a 401 from any API call clears the user and redirects to login.

### 16.2 Authorization

- **Authentication first, authorization second.** Auth middleware identifies the user; project-role middleware loads the user's membership for `:projectId` and rejects non-members.
- Non-members receive 404 for project resources (so project existence is not leaked); members lacking permission receive 403.
- Permissions follow the matrix in §5.1 and are enforced **on the server**. Hiding buttons in the UI is a convenience, not security.
- Authorization rules live in one place (a small permissions helper) rather than scattered across handlers, so they are easy to test.
- Bugs, comments and activity are always fetched through the project they belong to; an ID alone never grants access.

---

## 17. Security Considerations

| Risk | Mitigation |
| --- | --- |
| SQL injection | Parameterized queries only; never concatenate user input into SQL |
| Broken access control | Server-side membership and role checks on every project-scoped route; tests for forbidden cases |
| Weak credentials | bcrypt hashing, minimum length, generic login errors, login rate limiting |
| Token theft (XSS) | HttpOnly cookie for the token; React escapes output by default; comments rendered as text, never as raw HTML |
| CSRF (if cookies are used) | `SameSite` cookies, JSON-only API, strict CORS allowlist |
| Insecure CORS | Allow only the known frontend origin; no wildcard with credentials |
| Mass assignment | Validate and whitelist accepted fields; never pass `req.body` straight into SQL |
| Sensitive data exposure | Never return `password_hash`; no secrets or stack traces in responses or logs |
| Secrets in source control | `.env` files git-ignored; `.env.example` with placeholder values; secrets set in the hosting environment |
| Vulnerable dependencies | Minimal dependencies; run `npm audit` periodically; keep packages updated |
| Missing HTTP hardening | `helmet` for security headers; request body size limit |
| Abuse / brute force | Rate limiting on auth endpoints |
| Data loss | Foreign keys and constraints; transactions for multi-step writes; database backups on the deployed instance |

---

## 18. Development Phases and Milestones

The phases adjust the original outline to the actual state of the project. Phases are sequential unless noted. Effort is indicative for a single part-time developer: **S** ≈ a few days, **M** ≈ 1–2 weeks, **L** ≈ 2–3 weeks.

### Phase 0: Documentation and repository setup (✅ this document)

README, PRD, repository structure, first push to GitHub.

---

### Phase 1: Frontend stabilization (M)

**Objectives:** Turn the demo-quality UI into a coherent single-page app, and settle the bug data model the API will later serve. Keep scope disciplined: the backend is the larger portfolio value.

**Features**

1. Adopt React Router with routes such as `/` (dashboard), `/bugs`, `/bugs/:id`, `/reports`, `/settings`; remove state-based page switching; make the header title follow the route.
2. Enrich the bug model (still mock): description on every bug, `reporter` and `assignee` (as simple names for now), ISO `createdAt`, `updatedAt`.
3. Extend `bugService` with async `fetchBugs`, `fetchBugById`, `createBug`, `updateBug`, `deleteBug` operating on in-memory data, so pages never touch `App.jsx` state directly for data changes.
4. Bug details page (BUG-04).
5. Edit and delete bug with confirmation (BUG-05, BUG-06).
6. Client-side search, status/priority filters and sorting on the bug list, with an empty state (SRC-01 to SRC-03, SRC-05).
7. Dashboard improvements: true "most recent 5, newest first", priority breakdown, dynamic header.
8. Housekeeping: rename `Services/` to `services/` (use `git mv`), add ESLint and Prettier config, add a handful of tests for pure helpers (filter and sort).

**Dependencies:** none (builds on the current code).

**Outcome:** A polished frontend that fully exercises the bug workflow on mock data, with a data model and service interface that match the planned API.

**Acceptance criteria**

- Every page has a URL; refreshing or using the back button works.
- A bug can be created, viewed, edited, status-changed and deleted without errors.
- Search, filter and sort work together and show an empty state.
- Dashboard shows five latest bugs and a priority breakdown.
- `npm run build` succeeds with no lint errors.

---

### Phase 2: Backend foundation (M)

**Objectives:** A running, well-structured Express server connected to PostgreSQL, ready for features.

**Features**

1. Create `server/` with the module layout from §13.2.
2. Environment configuration with validation and `.env.example`.
3. PostgreSQL connection pool and a migration tool; first migration (empty or `bugs`).
4. Centralized error handling, request validation middleware, request logging.
5. `GET /api/health` including a database check.
6. Vite dev proxy for `/api`. Optional Docker Compose for local PostgreSQL.
7. Backend test setup with one passing test.

**Dependencies:** PostgreSQL installed locally (or via Docker).

**Outcome:** `npm run dev` in `server/` starts an API that reports healthy and talks to the database.

**Acceptance criteria**

- Server fails fast with a clear message when required environment variables are missing.
- Health endpoint returns OK only when the database is reachable.
- Invalid JSON or unknown routes return the standard error format.
- Migrations can be applied to an empty database with one command.
- `.env` is not tracked by git; `.env.example` is.

---

### Phase 3: Core bug management APIs and persistence (L)

**Objectives:** Replace mock data with real, persistent data.

**Features**

1. `bugs` table migration with constraints (§14.5).
2. Bug endpoints: create, list (search, filter, sort, pagination), get, update, delete.
3. `GET /api/bugs/stats` for dashboard counts (needed because the list is now paginated).
4. Server-side validation using the same rules as the frontend form.
5. Frontend `bugService` switched from mock data to HTTP; loading, error and empty states reviewed; mock data removed.
6. Seed script with sample bugs.
7. API tests for bug CRUD and validation; endpoint documentation in `docs/api.md`.

**Dependencies:** Phases 1 and 2.

**Outcome:** Bugs persist across refreshes and server restarts; the UI works against the real API.

**Acceptance criteria**

- All CRUD operations persist in PostgreSQL.
- Invalid input returns 400 with field-level details; unknown IDs return 404.
- Search, filter, sort and pagination are performed by the database and match the behavior in §10.4.
- Dashboard counts come from the stats endpoint and remain correct beyond the first page.
- API tests pass.

---

### Phase 4: Authentication and authorization (L)

**Objectives:** Know who the user is and protect the data.

**Features**

1. `users` migration; `bugs.reporter_id` (existing bugs assigned to a seeded demo user).
2. Register, login, logout, `me`; bcrypt hashing; JWT session (decision recorded in §16.1).
3. Auth middleware; all bug endpoints require authentication; reporter set from the session.
4. Frontend: login and registration pages, auth context, protected routes, API client with 401 handling, real user shown in the header, logout.
5. Profile page (name, change password).
6. Auth and access-control tests.

**Dependencies:** Phase 3.

**Outcome:** Only signed-in users can use the app; every new bug records its reporter.

**Acceptance criteria**

- Passwords are stored only as hashes; the hash is never returned by any endpoint.
- Protected endpoints return 401 without a valid session; protected pages redirect to login.
- Duplicate email registration is rejected; login errors are generic.
- Logout ends the session.

---

### Phase 5: Projects and team management (L)

**Objectives:** Organize bugs by project and enforce role-based permissions.

**Features**

1. `projects` and `project_members` migrations; `bugs.project_id`, `bug_number`, `assignee_id`; existing bugs moved into a default project.
2. Project CRUD; creator becomes Manager.
3. Member management by email with roles; last-Manager protection.
4. Bug endpoints move under `/api/projects/:projectId`; membership and role middleware; permission helper implementing §5.1.
5. Bug assignment; assignee filter; "Assigned to me".
6. Frontend: project list and switcher, project settings and members page, project-scoped bug list and dashboard, role-aware UI controls.
7. Tests for membership and permission rules.

**Dependencies:** Phase 4.

**Outcome:** Multiple teams can use one deployment; each sees only its own projects, with permissions by role.

**Acceptance criteria**

- Non-members cannot see or modify a project's data (404).
- Each role can perform exactly the actions in §5.1 (verified by tests).
- Bug numbers are unique and sequential per project, including under concurrent creates.
- A project always has at least one Manager.

---

### Phase 6: Collaboration (M)

**Objectives:** Make bugs a place for discussion and traceability.

**Features**

1. `comments` and `bug_activity` migrations.
2. Comments API and UI (add, edit own, delete).
3. Activity logging for creation, status, priority, assignee and title/description changes, written in the same transaction as the change.
4. Activity timeline on the bug details page; recent-activity panel on the dashboard.
5. Tests for activity creation and comment permissions.

**Dependencies:** Phase 5.

**Outcome:** Every meaningful change to a bug is visible, attributed and time-stamped.

**Acceptance criteria**

- Changing status, priority or assignee creates exactly one activity entry with the correct old and new values and actor.
- A failed update creates no activity entry.
- Comments display in order with author and time; users can only edit or delete what the matrix allows.

---

### Phase 7: Reporting, quality and deployment (M–L)

**Objectives:** Deliver the reporting features, harden the application and put it online.

**Features**

1. Reports page: open vs. closed, priority distribution, bugs over time, opened-vs-resolved trend, per-assignee workload; dashboard charts.
2. Test coverage review for critical paths (auth, permissions, bug CRUD, activity); frontend component tests.
3. Security pass against §17: Helmet, rate limiting, CORS allowlist, dependency audit.
4. Accessibility and responsive review.
5. Deployment of frontend, API and database; production environment variables; seeded demo data and a demo account.
6. Final README update with live link, screenshots and architecture summary.

**Dependencies:** Phase 6.

**Outcome:** A deployed, documented, tested application suitable for demonstration.

**Acceptance criteria**

- Report figures match the database (verified against known seed data).
- All tests pass in a single command; no known high-severity audit findings.
- The deployed app works end to end with the demo account.
- README and PRD match what was built.

---

### 18.1 First milestone after documentation

**Milestone 1 (inside Phase 1): "Core bug workflow in the frontend."**
Scope: React Router, enriched bug model and expanded `bugService`, bug details page, edit and delete, and client-side search/filter/sort. Complete the dashboard fixes and housekeeping afterward as a second small milestone.

Why first: it is the smallest step that makes the UI match the product, it fixes the data shape (description, reporter, assignee, timestamps) before the database schema is designed from it, and the service interface it creates is exactly what Phase 3 will replace with HTTP calls.

---

## 19. Acceptance Criteria

Written as testable statements. They apply once the relevant phase is complete.

### 19.1 Bug creation (BUG-01)

- Submitting with an empty or too-short title, or an empty description, shows field errors and creates nothing.
- A valid submission creates a bug with status Open, the chosen priority, the signed-in user as reporter and a creation timestamp.
- The new bug appears in the list and on the dashboard counts without a manual refresh.
- After a page reload the bug still exists (from Phase 3).

### 19.2 Edit and delete (BUG-05, BUG-06)

- Editing saves changes and updates `updatedAt`.
- A user without permission cannot edit or delete; the API returns 403.
- Delete requires confirmation; after deletion the bug is gone from lists and its details URL shows "not found".

### 19.3 Status, priority and assignment (BUG-03, BUG-08, COL-03)

- Selecting a new status updates the badge and persists.
- Each change adds one activity entry showing actor, old value, new value and time.
- Setting a value to what it already is creates no activity.
- Only project members can be assigned; assigning a non-member returns 400.

### 19.4 Search, filter, sort, pagination (SRC-01 to SRC-06)

- Searching "safari" returns bugs whose title or description contains "safari" in any letter case.
- Status and priority filters combine with search and with each other.
- Sorting by priority orders Critical, High, Medium, Low (or reverse).
- Pagination shows the correct page and total; changing filters returns to page 1.
- No matches shows an empty state with a way to clear filters.

### 19.5 Registration and login (AUTH-01 to AUTH-04)

- A new user can register with a valid, unused email and a password of at least 8 characters.
- Registering an existing email returns a conflict message.
- Valid credentials log the user in; invalid credentials show one generic error.
- Visiting a protected route while logged out redirects to login.
- No API response ever contains a password or password hash.

### 19.6 Projects and membership (PRJ-01 to PRJ-06)

- Creating a project makes the creator its Manager.
- A Manager can add a registered user by email with a role; unknown emails produce a clear error.
- The last Manager cannot be removed or demoted.
- A user who is not a member receives 404 for that project's bugs.
- A Tester cannot delete bugs; a Developer cannot manage members (403).

### 19.7 Comments and activity (COL-01 to COL-05)

- A member can add a comment; it appears immediately with author and time.
- A user can edit or delete only their own comments (Managers may delete any).
- The details page shows comments and activity in a single chronological timeline.
- Comment text containing HTML is displayed as plain text.

### 19.8 Dashboard and reports (DSH, RPT)

- Dashboard totals equal the number of bugs in the selected project, and status counts add up to the total.
- Priority breakdown matches the data.
- Switching project updates all figures.
- Report figures match the database for a known seed dataset.

### 19.9 Quality gates (project level)

- A fresh clone can be installed and run by following the README.
- The test command passes.
- No secrets are present in the repository.

---

## 20. Future Enhancements

Not part of the initial product. Consider only after Phase 7 and only if they serve the core workflow.

| Idea | Value |
| --- | --- |
| Screenshot or file attachments on bugs | Better reproduction evidence |
| Labels or tags and a component field | Finer categorization and filtering |
| Email or in-app notifications (assigned to you, mentioned) | Keeps people informed |
| @mentions in comments | Direct collaboration |
| Kanban board view with drag-and-drop status change | Alternative to the list |
| Structured reproduction fields (steps, expected, actual, environment, severity vs. priority) | More consistent reports |
| Duplicate detection / linking related bugs | Reduces noise |
| Workflow rules (allowed status transitions) | Process control |
| Soft delete and restore | Safer deletion |
| CSV export | Offline reporting |
| Dark mode | User preference |
| Saved filters | Faster daily use |
| Refresh tokens, email verification, password reset | Production-grade account management |
| GitHub integration (link commits and pull requests to bugs) | Developer workflow |
| Public issue-submission form for end users | External bug reports |
| Real-time updates (WebSockets) | Live collaboration |

---

*This PRD is a living document. When scope changes, update it in the same commit as the code, and update the status labels in both this document and the README.*