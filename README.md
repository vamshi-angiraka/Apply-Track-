# ApplyTrack — Job & Internship Application Tracker

**Every opportunity. One organized journey.**

ApplyTrack is a personal job and internship application management workspace built with the MERN stack. It helps users keep track of the opportunities they have applied for, manage recruitment stages, organize interview rounds, schedule follow-up tasks, and review their application progress from one place.

Instead of maintaining scattered spreadsheets or notes, users can store and manage their application history in a single account-based workspace.

> **Project type:** Full-stack MERN application  
> **Primary purpose:** Personal job and internship application tracking

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [Solution](#solution)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [Application Workflow](#application-workflow)
- [API Overview](#api-overview)
- [Testing and Verification](#testing-and-verification)
- [Security and Data Handling](#security-and-data-handling)
- [Known Limitations](#known-limitations)
- [Screenshots and Demonstration](#screenshots-and-demonstration)
- [AI-Assisted Development — Code0](#ai-assisted-development--code0)
- [Future Improvements](#future-improvements)
- [Author](#author)

---

## Problem Statement

Students, fresh graduates, and job seekers often apply to multiple companies through different platforms. As the number of applications increases, it becomes difficult to remember:

- Which companies they have applied to.
- The role and date associated with each application.
- The current status of each opportunity.
- Upcoming interview rounds and their schedules.
- Which companies require a follow-up.
- Their overall application progress.

Managing this information manually through spreadsheets, documents, or notes can become disorganized and time-consuming.

## Solution

ApplyTrack provides a centralized workspace where users can record job and internship applications, monitor each opportunity through its recruitment stages, manage interview schedules, create follow-up tasks, and view analytics based on their saved records.

The application is designed for individual users. Each account can access only its own application, interview, and follow-up data.

---

## Features

### 1. Account and Authentication

- User registration and login.
- Password hashing using bcrypt.
- Session authentication using signed JWTs stored in HTTP-only cookies.
- Current-session restoration.
- Logout functionality.
- Profile name update.
- Password change.

### 2. Job and Internship Application Management

Users can create and manage application records with details such as:

- Company name.
- Job title or role.
- Application status.
- Location and work mode.
- Application source.
- Job posting URL.
- Salary information.
- Job description and personal notes.
- Application date.

Available application statuses:

`Saved` · `Applied` · `Assessment` · `Interview` · `Offer` · `Rejected` · `Withdrawn`

Users can:

- Add new applications.
- View application details.
- Edit existing application information.
- Delete applications when deletion rules are satisfied.
- Search by company or role.
- Filter by status, work mode, and application date range.
- Sort records.
- Navigate through paginated results.

### 3. Dashboard

The dashboard presents an overview of the user's saved application records, including:

- Total applications.
- Application counts by status.
- Status distribution.
- Recent applications.
- Upcoming interviews.

Dashboard information is calculated from the authenticated user's stored records.

### 4. Application Pipeline

- View applications grouped by recruitment stage.
- Move an application between stages using drag-and-drop.
- Change an application's status using the available status selector.
- Save status changes through the backend API.

### 5. Interview Management

- Add interview rounds to an application.
- Record interview date and time.
- Store interview mode, interviewer details, notes, and outcome.
- Edit interview information.
- Delete interview records.
- View interview records in an agenda.
- View interviews in a monthly calendar.

### 6. Follow-up Tasks

- Create follow-up tasks for an application.
- Set a due date and time.
- View follow-up tasks.
- Mark tasks as completed.
- Edit or delete follow-up tasks.
- Review activity associated with an application.

### 7. Application Activity Timeline

The application records relevant activity events, such as:

- Application creation.
- Application detail updates.
- Recruitment status changes.
- Follow-up creation, updates, completion, and deletion.

The application detail view can display the latest activity events for that record.

### 8. Analytics

The analytics page summarizes saved application data, including:

- Total applications.
- Application status distribution.
- Application sources.
- Work-mode distribution.
- Monthly application activity.
- Interview-related statistics.

Analytics can be viewed for all records or a selected recent period where supported by the interface.

### 9. CSV Export

- Export the user's application records as a CSV file.
- Export is restricted to the authenticated user's records.
- CSV values are escaped, including values that could otherwise be interpreted as spreadsheet formulas.

### 10. User Experience

- Responsive application layout.
- Navigation for the main workspace sections.
- Form validation and API error messages.
- Loading, empty, and error states.
- Confirmation before destructive actions.
- Icons provided by Lucide React.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, React Router, JavaScript |
| Build tool | Vite |
| Styling | CSS |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Validation | Zod |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Security and middleware | Helmet, CORS, cookie-parser, express-rate-limit |
| Testing — frontend | Vitest, React Testing Library, user-event |
| Testing — backend | Node.js Test Runner, Supertest |

---

## Application Architecture

ApplyTrack follows a client-server architecture.

1. The React frontend provides the user interface and sends HTTP requests to the backend.
2. The Express server exposes REST API endpoints under `/api`.
3. Authentication middleware verifies the user's session before allowing access to protected resources.
4. Mongoose communicates with MongoDB to create, retrieve, update, and delete records.
5. The backend returns JSON responses to the frontend.

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]
    FE -->|HTTP requests to /api| API[Express.js REST API]
    API --> AUTH[Authentication and Validation]
    AUTH --> DBL[Mongoose]
    DBL --> DB[(MongoDB)]
    DB --> DBL
    DBL --> API
    API -->|JSON response| FE
    FE --> U
```

### Main Data Entities

- **User:** Stores account information and authentication-related data.
- **Application:** Stores a user's job or internship application details.
- **Interview:** Stores interview rounds associated with an application.
- **FollowUp:** Stores follow-up tasks associated with an application.
- **Activity:** Stores activity events associated with an application.

Application, interview, follow-up, and activity queries are scoped to the authenticated user.

---

## Project Structure

```text
ApplyTrack/
│
├── client/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── entry.jsx
│       ├── main.jsx
│       ├── style.css
│       ├── features/
│       │   └── Workspace.jsx
│       └── tests/
│           └── app.test.jsx
│
├── server/
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   └── features/
│   │       └── workspace.js
│   └── tests/
│       ├── api.test.js
│       └── integration.test.js
│
├── .env.example
├── .gitignore
└── README.md
```

**Folder responsibilities**

- `client/` — React frontend, pages, workspace components, styles, and frontend tests.
- `server/` — Express application, API routes, database models, middleware, and backend tests.
- `server/src/server.js` — Loads environment configuration, connects to MongoDB, and starts the API server.
- `server/src/app.js` — Configures the Express application and core API functionality.
- `server/src/features/workspace.js` — Implements workspace-related functionality such as activity, follow-ups, analytics, and CSV export.
- `.env.example` — Documents the environment variables required to run the backend.

---

## Getting Started

### Prerequisites

Install the following before running the project:

1. **Node.js:** Node.js 20.19+ or 22.12+ (LTS recommended).
2. **npm:** Installed with Node.js.
3. **MongoDB:** MongoDB Community Server running locally, or a MongoDB Atlas database.
4. **Git:** To clone the repository.

Check your installed versions:

```bash
node --version
npm --version
```

### 1. Clone the repository

Replace the URL below with your actual public GitHub repository URL:

```bash
git clone https://github.com/YOUR-GITHUB-USERNAME/YOUR-REPOSITORY-NAME.git
cd YOUR-REPOSITORY-NAME
```

### 2. Configure the backend environment

Create the backend environment file by copying the supplied example.

**Windows Command Prompt:**

```cmd
copy .env.example server\.env
```

**Windows PowerShell:**

```powershell
Copy-Item .env.example server/.env
```

**macOS / Linux:**

```bash
cp .env.example server/.env
```

Open `server/.env` and update the values as required. See [Environment Configuration](#environment-configuration).

### 3. Install backend dependencies

Open a terminal in the repository root:

```bash
cd server
npm ci
```

### 4. Install frontend dependencies

Open a second terminal in the repository root:

```bash
cd client
npm ci
```

---

## Environment Configuration

The backend reads environment variables from `server/.env`.

| Variable | Description | Example |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/applytrack` |
| `JWT_SECRET` | Secret used to sign JWTs; use a random value of at least 32 characters | Set your own secret |
| `JWT_EXPIRES_IN` | JWT expiration duration | `1d` |
| `CLIENT_ORIGIN` | Allowed frontend origin(s) for CORS | `http://localhost:5173` |
| `TEST_MONGODB_URI` | Optional isolated database for integration tests | `mongodb://127.0.0.1:27017/applytrack_test` |

### Example local configuration

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/applytrack
JWT_SECRET=replace_this_with_a_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173
```

**Important:**

- Replace the example `JWT_SECRET` with your own randomly generated secret.
- Do not commit `server/.env` or any real credentials to GitHub.
- For MongoDB Atlas, use the connection string provided by your Atlas project and ensure the database user and network access are configured.
- Keep the frontend origin consistent with the origin configured for local development.

---

## Running the Application

Run the frontend and backend in **two separate terminals**.

### Terminal 1 — Start the backend

From the repository root:

```bash
cd server
npm run dev
```

The API runs on:

```text
http://localhost:5000
```

Check database/API readiness:

```text
http://localhost:5000/api/health
```

A successful health response indicates that the database connection is available.

### Terminal 2 — Start the frontend

From the repository root:

```bash
cd client
npm run dev
```

Open the frontend in your browser:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the backend. Use the same hostname consistently when opening the frontend.

### Production build

To create a production frontend build:

```bash
cd client
npm run build
```

To preview the generated frontend build locally:

```bash
npm run preview
```

To start the backend in production mode:

```bash
cd server
npm start
```

A production deployment should serve the frontend and API on the same HTTPS origin (or configure the reverse proxy and cookie/CORS settings appropriately).

### Vercel deployment

The repository root includes `vercel.json` for Vercel Services. The `client` service is built with Vite and is public on `/`, while the `server` service is public on `/api/*` and keeps its existing `/api` route paths:

```bash
vercel dev
```

Configure these environment variables on the Vercel project:

- `MONGODB_URI`: MongoDB Atlas connection string.
- `JWT_SECRET`: random secret of at least 32 characters.
- `JWT_EXPIRES_IN`: optional JWT lifetime, defaulting to `1d`.
- `CLIENT_ORIGIN`: optional comma-separated additional allowed frontend origins. The public frontend and API share the deployment origin, so an additional origin is only needed for cross-origin development or an explicitly separate frontend.

Do not set `PORT` for Vercel. No service binding is currently required because the browser calls `/api/*` through the public Vercel rewrite and the server does not call another repository service.

---

## Application Workflow

A typical user journey is:

1. Open ApplyTrack and create an account.
2. Sign in to access the personal workspace.
3. Add a job or internship application with company, role, status, and other relevant details.
4. Review applications on the dashboard or applications page.
5. Update the application status as the recruitment process progresses.
6. Add interview rounds and record their schedules and details.
7. Create follow-up tasks for opportunities that need attention.
8. Review the application activity timeline and analytics.
9. Export application records as a CSV file when required.
10. Update account details or change the password through settings.

---

## API Overview

The backend exposes REST API endpoints under `/api`.

### Health and Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API/database readiness |
| POST | `/api/auth/register` | Register a new account |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Sign out and clear the session cookie |
| GET | `/api/auth/me` | Retrieve the current authenticated user |

### User Profile

| Method | Endpoint | Purpose |
|---|---|---|
| PATCH | `/api/users/me` | Update the user's name |
| PATCH | `/api/users/me/password` | Change the user's password |

### Applications

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/applications` | List applications |
| POST | `/api/applications` | Create an application |
| GET | `/api/applications/:id` | Retrieve an application |
| PATCH | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application when related-record rules allow |

Application listing supports search, status and work-mode filters, date range, sorting, and pagination. The API returns pagination metadata and uses 10 records per page.

### Interviews

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/interviews` | List interviews |
| POST | `/api/applications/:id/interviews` | Add an interview to an application |
| PATCH | `/api/interviews/:id` | Update an interview |
| DELETE | `/api/interviews/:id` | Delete an interview |

The interview list supports optional query parameters such as `applicationId`, `upcoming=true`, `from`, and `to`.

### Dashboard and Workspace

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/dashboard/summary` | Retrieve dashboard summary data |
| GET | `/api/applications/:id/activity` | Retrieve activity for an application |
| GET | `/api/followups` | List follow-up tasks |
| POST | `/api/applications/:id/followups` | Create a follow-up task |
| PATCH | `/api/followups/:id` | Update a follow-up task |
| DELETE | `/api/followups/:id` | Delete a follow-up task |
| GET | `/api/analytics?range=all` | Retrieve analytics |
| GET | `/api/export/applications.csv` | Export application records as CSV |

Except for the health and authentication routes, endpoints require a valid authenticated session. Requests for another user's private records do not expose those records.

---

## Testing and Verification

The project includes frontend and backend tests.

### Backend tests

From the `server/` directory:

```bash
npm test
```

The backend test suite uses:

- Node.js built-in test runner.
- Supertest for HTTP/API testing.

The API tests cover areas such as:

- Health response when MongoDB is disconnected.
- Rejection of missing, invalid, and expired sessions.
- Registration and login input validation.
- Logout cookie behavior.
- Unknown routes and malformed JSON.
- Search escaping.
- CSV escaping and spreadsheet-formula protection.
- Authentication requirements for protected routes.
- Rejection of untrusted browser request origins.

### Database-backed integration test

The integration workflow uses a separate test database. Do not point it at a database containing real user data.

**PowerShell:**

```powershell
cd server
$env:TEST_MONGODB_URI="mongodb://127.0.0.1:27017/applytrack_test"
npm test
```

**Windows Command Prompt:**

```cmd
cd server
set TEST_MONGODB_URI=mongodb://127.0.0.1:27017/applytrack_test
npm test
```

**macOS / Linux:**

```bash
cd server
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/applytrack_test npm test
```

The database-backed test exercises registration, account isolation, application operations, interviews, dashboard data, follow-ups, activity, analytics, CSV export, and deletion rules. It is skipped when `TEST_MONGODB_URI` is not configured.

### Frontend tests

From the `client/` directory:

```bash
npm test
```

The frontend tests use Vitest and React Testing Library. They cover selected UI workflows, including registration validation, protected-route behavior, application creation, filtering, interview creation, session errors, analytics rendering, pipeline status updates, and follow-up creation.

### Production build check

From the `client/` directory:

```bash
npm run build
```

#### Verified results for this workspace

The following commands were run on 2026-12-19:

| Check | Result |
|---|---|
| `cd client && npm test` | Passed: 1 test file, 10 tests passed |
| `cd client && npm run build` | Passed: Vite production bundle created successfully |
| `cd server && npm test` | Passed: 11 tests passed, 0 failed, 1 database-backed integration test skipped because `TEST_MONGODB_URI` was not configured |

The database-backed integration test is environment-dependent and should be run with a separate test MongoDB database before deployment.

---

## Security and Data Handling

The application includes the following security-related measures:

- Passwords are hashed using bcrypt before storage.
- JWT session tokens are stored in HTTP-only cookies rather than local storage.
- Cookies use `SameSite=Strict`; production cookie behavior is configured for HTTPS.
- Express security middleware and request-rate limiting are included.
- Request data is validated using Zod schemas.
- Database queries for private records are scoped to the authenticated user.
- Browser state-changing requests are checked against configured origin rules.
- CSV output escapes quotes and protects against common spreadsheet-formula injection values.
- Real environment files and secrets should remain outside version control.

### Data deletion behavior

An application with associated interviews or follow-up tasks cannot be deleted until those related records have been removed. The API returns a conflict response rather than silently deleting related history.

---

## Known Limitations

The current implementation is a functional project submission and should not be described as a fully production-hardened service.

Known limitations and areas for further work include:

- No email, push, or external notification delivery is implemented.
- Follow-up tasks are managed inside the application; they do not trigger external reminders.
- The pipeline displays a paginated set of applications and does not share every filter from the main applications list.
- The follow-up list is capped at 500 records and the activity timeline returns up to 100 events.
- The interview agenda is not paginated.
- Existing application records created before activity tracking do not automatically receive historical activity events.
- A dedicated week-view calendar is not implemented.
- JWT sessions are stateless; logout clears the browser cookie, but there is no server-side token revocation mechanism before token expiry.
- Password changes do not currently revoke other active sessions.
- Related-record checks and activity writes are not implemented as multi-document transactions.
- The database-backed integration test requires a separately configured MongoDB test database.
- Real-browser cross-browser testing and deployed-environment testing should be completed before production use.

These limitations can be addressed in future iterations based on user needs and deployment requirements.

---

## Screenshots and Demonstration

The screenshots below were captured from the locally running application.

### Landing and authentication

| Landing page | Sign-in page |
|---|---|
| ![ApplyTrack landing page](<docs/screenshots/landing page.png>) | ![ApplyTrack sign-in page](<docs/screenshots/Registration Page.png>) |

The landing page introduces the workspace and provides links to create an account or sign in. The sign-in page uses the account email and password.

### Dashboard and applications

| Dashboard | Applications |
|---|---|
| ![ApplyTrack dashboard](<docs/screenshots/Dashboard.png>) | ![ApplyTrack applications](<docs/screenshots/Applications.png>) |

The dashboard summarizes application progress and the Applications screen provides search, filtering, sorting, and pagination for saved opportunities.

### Pipeline and analytics

| Recruitment pipeline | Analytics |
|---|---|
| ![ApplyTrack recruitment pipeline](<docs/screenshots/Pipeline.png>) | ![ApplyTrack analytics](<docs/screenshots/Analytics.png>) |

The pipeline organizes applications into recruitment stages, while analytics displays status, source, work-mode, monthly, and interview statistics.

### Interview planning

| Interview agenda | Interview calendar |
|---|---|
| ![ApplyTrack interview agenda](<docs/screenshots/Interviews.png>) | ![ApplyTrack interview calendar](<docs/screenshots/Calendar.png>) |

The interview agenda and calendar show scheduled conversations and allow users to open other interview views.

**Live application:** The project is configured to run locally at `http://localhost:5173` with the API on `http://localhost:5000`.

---

## AI-Assisted Development — Code0

**Required development tool:** [Code0 — VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)

Code0 v2.3.5 was installed in VS Code for repository understanding and development assistance. The activities below document Code0-guided review and verification performed for this project; automated commands and code inspection were used independently to confirm the outcomes.

### Code0 activity log

#### Activity 1 — Application architecture understanding

- **Task:** Understand how the MERN application is structured and how the React workspace connects to the Express API.
- **Code0 assistance:** Used Code0's repository-navigation context to identify the client/server boundaries and locate the main application entry points.
- **Files reviewed:** [client/src/main.jsx](client/src/main.jsx), [client/src/features/Workspace.jsx](client/src/features/Workspace.jsx), [server/src/app.js](server/src/app.js), and [server/src/features/workspace.js](server/src/features/workspace.js).
- **Independent verification:** Traced routes to React views, checked the API authentication flow, and reviewed ownership scoping in server queries.
- **Outcome:** Confirmed that private application data is grouped behind authenticated API routes and that frontend views call the corresponding backend endpoints.

#### Activity 2 — Frontend workflow and component review

- **Task:** Review key React workflows for application creation, interview creation, follow-ups, filtering, pipeline updates, analytics, and session-error handling.
- **Code0 assistance:** Used repository context to group the review around the feature components and locate the integration-test coverage.
- **Files reviewed:** [client/src/features/Workspace.jsx](client/src/features/Workspace.jsx) and [client/src/tests/app.test.jsx](client/src/tests/app.test.jsx).
- **Independent verification:** Ran `npm test` in the `client/` directory and inspected the test names and assertions.
- **Outcome:** All 10 frontend tests passed. No implementation change was required for the reviewed workflows.

#### Activity 3 — Backend API and MongoDB integration review

- **Task:** Review authentication, application ownership, interview, follow-up, analytics, CSV export, and activity route behavior.
- **Code0 assistance:** Used Code0 repository context to trace the main API and supporting workspace module.
- **Files reviewed:** [server/src/app.js](server/src/app.js), [server/src/features/workspace.js](server/src/features/workspace.js), [server/tests/api.test.js](server/tests/api.test.js), and [server/tests/integration.test.js](server/tests/integration.test.js).
- **Independent verification:** Ran `npm test` in the `server/` directory and reviewed routes for user-ID scoping and validation.
- **Outcome:** 11 backend tests passed, 0 failed; the database-backed integration test was skipped because no test MongoDB URI was configured.

#### Activity 4 — Security and validation debugging

- **Task:** Check password limits, request-origin handling, session validation, search escaping, and CSV formula protection.
- **Code0 assistance:** Used Code0-assisted code exploration to locate the relevant security and validation sections.
- **Files changed:** None were required after the review.
- **Independent verification:** Ran the backend API tests and reviewed the implementation in [server/src/app.js](server/src/app.js) and [server/src/features/workspace.js](server/src/features/workspace.js).
- **Outcome:** Existing checks passed, including malformed sessions, untrusted origins, regex escaping, and CSV injection protection.

#### Activity 5 — Production build and README verification

- **Task:** Verify that the frontend can produce a deployable bundle and that the README records current, accurate verification results.
- **Code0 assistance:** Used Code0's workspace context to organize the final documentation update around the README testing and AI-assistance sections.
- **Files changed:** [README.md](README.md).
- **Independent verification:** Ran `npm run build` in the `client/` directory and re-read the updated README sections.
- **Outcome:** The Vite production build completed successfully, and the README now presents the screenshots and verified test results clearly.


## Future Improvements

Potential improvements for future versions include:

- Server-side session revocation and stronger session management.
- More comprehensive database-backed integration tests.
- End-to-end browser testing.
- Calendar week view and improved interview scheduling.
- Optional notification integrations.
- More advanced analytics and reporting.
- Improved accessibility and keyboard interaction coverage.
- Deployment monitoring, database backups, and operational logging.

---

## Author

**Developer:** VAMSHI ANGIRAKA 

**Contact:** 8712334819

**Email:** avamshi881@gmail.com

---




**ApplyTrack — Every opportunity. One organized journey.**
