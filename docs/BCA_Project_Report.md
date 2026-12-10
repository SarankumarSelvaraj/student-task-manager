# STUDENT TASK & ASSIGNMENT MANAGER

## BCA Final-Year Project Report

**Submitted in partial fulfillment of the requirements for the degree of**

**Bachelor of Computer Applications (BCA)**

| Detail | Information |
|---|---|
| Student name | `[Enter student name]` |
| Register / roll number | `[Enter register number]` |
| Project guide | `[Enter guide name and designation]` |
| Department | `[Enter department name]` |
| Institution | `[Enter college / university name]` |
| Academic year | `[Enter academic year]` |

> Replace every bracketed item with approved information from the college. Add the institution's required formatting, signatures, page numbers, and actual application screenshots before submission.

---

## Certificate

This is to certify that the project report entitled **"Student Task & Assignment Manager"** is a record of the project work carried out by **[Student name]**, Register Number **[Register number]**, in partial fulfillment of the requirements for the award of the degree of Bachelor of Computer Applications during the academic year **[Academic year]**.

| Project Guide | Head of Department | External Examiner |
|---|---|---|
| Signature: __________ | Signature: __________ | Signature: __________ |
| Name: _______________ | Name: _______________ | Date: ______________ |

## Declaration

I, **[Student name]**, declare that this project report titled **"Student Task & Assignment Manager"** is submitted as part of the requirements for the Bachelor of Computer Applications degree. The report describes the implementation and testing status of the project as of **10 December 2026**. Any external material used is acknowledged in the references.

**Place:** ____________________  
**Date:** _____________________  
**Student signature:** _____________________

## Acknowledgement

I would like to thank **[Project guide name]**, **[Head of Department]**, and the faculty of **[Department / institution]** for their guidance and support. I also thank my family and friends for their encouragement during the development of this project.

> Personalize this section before submission. Do not list a person or organization unless they actually contributed.

---

## Abstract

College students commonly manage assignments, daily academic tasks, and submission dates using separate notes, calendars, or messaging applications. This makes it difficult to see the complete workload, identify approaching deadlines, and measure progress.

The **Student Task & Assignment Manager** is a web application designed to bring this information into one student workspace. A student can create an account, sign in, manage tasks and assignments, set subjects, due dates, priorities and statuses, and review progress through a dashboard, calendar, and analytics views. Assignments are stored as tasks with an `Assignment` category so both kinds of academic work use one consistent data model.

The system is developed with React and TypeScript on the frontend and Node.js, Express, TypeScript, MongoDB, and Mongoose on the backend. The API validates incoming data, hashes passwords with bcrypt, uses JWT authentication in an HTTP-only cookie, and scopes task queries to the signed-in user. Dashboard totals and analytics are calculated from stored task records rather than hard-coded sample data.

The current implementation includes the core API and client pages. Automated API smoke tests, TypeScript builds, and frontend checks have been run. End-to-end verification against a live MongoDB instance remains a deployment/testing step and must be completed before describing the system as fully tested.

**Keywords:** Student productivity, task management, assignment tracking, deadlines, MERN, React, Express, MongoDB.

---

## Table of Contents

1. Introduction
2. System Study and Requirements
3. System Design
4. Implementation
5. Testing and Results
6. User Guide
7. Conclusion and Future Enhancements
8. References
9. Appendix: Viva Questions and Answers

---

# Chapter 1: Introduction

## 1.1 Background

Students handle multiple subjects, assignments, tests, and everyday academic responsibilities at the same time. When deadlines are tracked in different places, important work can be overlooked. A centralized application can provide a single view of tasks, deadlines, priorities, and completion progress.

## 1.2 Problem Statement

Students need a simple way to record academic work and monitor it. Disconnected tools make it harder to answer practical questions such as:

- What is due soon?
- Which tasks are already overdue?
- What work is still pending or in progress?
- How much work has been completed?
- Which subjects currently have the most tasks?

The project addresses this problem by providing one authenticated workspace with task management, deadline views, and progress summaries.

## 1.3 Objectives

- Provide student registration, sign-in, session persistence, and logout.
- Allow students to create, view, edit, search, filter, sort, and delete their own tasks.
- Represent assignments as tasks with a separate category.
- Track subject, due date, priority, and status for each item.
- Calculate overdue status from due date and completion status.
- Present dashboard summaries, upcoming deadlines, a calendar, and analytics.
- Protect passwords and restrict access to each student's records.
- Keep the code separated into reusable frontend and backend modules.

## 1.4 Project Scope

The application is intended for individual student accounts. It covers:

- Authentication and profile management.
- General tasks and academic assignments.
- Deadline and status tracking.
- Dashboard statistics and recent/upcoming work.
- Monthly calendar display.
- Completion and subject/priority analytics.

The current scope does not include teacher accounts, class enrollment, file attachments, email reminders, collaborative task sharing, or a native mobile application.

## 1.5 Development Method

The project is developed incrementally:

1. Create the client/server TypeScript foundations and environment configuration.
2. Implement backend models, validation, authentication, task APIs, dashboard, and analytics.
3. Build the client routes, reusable layout, forms, charts, calendar, and profile pages.
4. Connect the client to the API using Axios and cookie-based authentication.
5. Validate builds and API behavior, then complete database-backed and responsiveness testing.

## 1.6 Definitions

| Term | Meaning |
|---|---|
| Task | A piece of work owned by a student. |
| Assignment | A task whose category is `Assignment`. |
| Priority | The relative urgency: Low, Medium, or High. |
| Status | Pending, In Progress, or Completed. |
| Overdue | A non-completed task whose due date is earlier than the current UTC calendar day. |
| JWT | JSON Web Token used to represent an authenticated session. |
| REST API | HTTP endpoints organized around application resources. |

---

# Chapter 2: System Study and Requirements

## 2.1 Existing Approach

Without a dedicated student planner, work may be split across paper notes, spreadsheets, calendar entries, and messaging tools. These approaches can work for small workloads, but they do not automatically provide an integrated task list, ownership-protected records, or progress analytics.

## 2.2 Proposed System

The proposed system provides a responsive web application with a browser-based interface and a REST API. A student signs in, and all task operations are associated with that student's account. The same task model supports general work and assignments, while category filters keep the views logically separate.

## 2.3 User Class

The current system has one user class: **Student**.

The student can register, sign in, manage their profile, manage tasks and assignments, and view personal dashboard and analytics information. There is no administrator or instructor role in the current version.

## 2.4 Functional Requirements

### Authentication

- Register using name, email, and password.
- Sign in and retrieve the authenticated user's profile.
- Persist the session using an HTTP-only JWT cookie.
- Log out by clearing the authentication cookie.
- Reject protected requests without a valid session.

### Task and Assignment Management

- Create, list, read, update, and delete tasks.
- Store title, description, subject, category, due date, priority, and status.
- Search by task title.
- Filter by category, status, priority, and subject.
- Sort by due date, creation date, or title through the API.
- Paginate list results.
- Use the assignment page to manage records categorized as `Assignment`.

### Dashboard and Analytics

- Calculate task totals by status and overdue count.
- Return upcoming and recently created tasks.
- Calculate completion percentage.
- Return seven-day completion data.
- Group task totals by subject and priority.

### Profile

- Read and update name and email.
- Change password after checking the current password.
- Log out from the application layout.

## 2.5 Non-Functional Requirements

- **Security:** Password hashes are not returned; private endpoints require authentication; queries are scoped to the current user.
- **Reliability:** Input is validated and errors use a consistent response shape.
- **Usability:** The interface provides loading, empty, and error states and works at mobile and desktop widths.
- **Maintainability:** UI, API services, route handlers, validation, business logic, and database schemas are separated.
- **Performance:** Common task queries have user-scoped indexes; large frontend pages are loaded as route chunks.
- **Compatibility:** The client is built with modern browsers and a supported Node.js/npm environment.

## 2.6 Hardware and Software Requirements

### Development Hardware

- A computer capable of running Node.js and a modern browser.
- Internet access if using a hosted MongoDB database or installing packages.

### Software

- Node.js 20.19+ or 22.12+.
- npm.
- MongoDB Community Server or a MongoDB connection string.
- Visual Studio Code or another TypeScript editor.
- A modern browser such as Chrome, Edge, or Firefox.

---

# Chapter 3: System Design

## 3.1 Architecture

```text
+-------------------------------+
| Student browser               |
| React + TypeScript + Tailwind |
+---------------+---------------+
                |
                | Axios, REST/JSON, HTTP-only session cookie
                v
+-------------------------------+
| Express + TypeScript API      |
| Routes / Controllers /        |
| Services / Validation         |
+---------------+---------------+
                |
                | Mongoose
                v
+-------------------------------+
| MongoDB                       |
| Users and Tasks collections   |
+-------------------------------+
```

The client handles navigation, forms, and visualization. The API enforces authentication, validation, ownership, and business rules. MongoDB stores user and task records.

## 3.2 Module Design

| Module | Responsibility |
|---|---|
| Authentication | Registration, login, logout, current-user lookup, cookie session. |
| Task management | User-scoped task CRUD, search, filters, sorting, and pagination. |
| Assignment management | Task management filtered to the `Assignment` category. |
| Dashboard | Statistics, upcoming deadlines, and recent tasks. |
| Calendar | Monthly view of task due dates and selected-day details. |
| Analytics | Completion, weekly, subject, status, and priority summaries. |
| Profile | Student details and password change. |

## 3.3 Database Design

### Users Collection

| Field | Type | Constraints / Purpose |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier. |
| `name` | String | Required, trimmed, 2-80 characters. |
| `email` | String | Required, lowercase, unique, trimmed. |
| `password` | String | Required bcrypt hash; excluded from normal queries and JSON output. |
| `createdAt` | Date | Added by Mongoose timestamps. |
| `updatedAt` | Date | Added by Mongoose timestamps. |

### Tasks Collection

| Field | Type | Constraints / Purpose |
|---|---|---|
| `_id` | ObjectId | MongoDB document identifier. |
| `userId` | ObjectId | Required reference to the owning user. |
| `title` | String | Required, trimmed, up to 160 characters. |
| `description` | String | Optional, up to 4,000 characters. |
| `subject` | String | Subject name; defaults to `General`. |
| `category` | String | `Task` or `Assignment`; defaults to `Task`. |
| `dueDate` | Date | Required deadline. |
| `priority` | String | `Low`, `Medium`, or `High`; defaults to `Medium`. |
| `status` | String | `Pending`, `In Progress`, or `Completed`. |
| `completedAt` | Date or null | Records when the task was marked completed for weekly analytics. |
| `createdAt` | Date | Added by Mongoose timestamps. |
| `updatedAt` | Date | Added by Mongoose timestamps. |

The task collection has indexes for `{ userId, dueDate }`, `{ userId, status }`, and `{ userId, category }`. Email has a unique index.

### Relationship

One user can own many tasks. Every task has one required `userId`. Task retrieval, updates, and deletion use both the task ID and authenticated user ID, preventing one student from accessing another student's task.

## 3.4 API Design

Successful responses use:

```json
{
  "success": true,
  "data": {}
}
```

Errors use:

```json
{
  "success": false,
  "error": {
    "message": "A human-readable error message"
  }
}
```

### Authentication Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create student account and session. |
| POST | `/api/auth/login` | Public | Validate credentials and create session. |
| POST | `/api/auth/logout` | Public | Clear the session cookie. |
| GET | `/api/auth/me` | Protected | Return signed-in student details. |

### Task Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/tasks` | Protected | Create a task or assignment. |
| GET | `/api/tasks` | Protected | List the student's tasks with filters and pagination. |
| GET | `/api/tasks/:id` | Protected | Get one owned task. |
| PUT | `/api/tasks/:id` | Protected | Update one owned task. |
| DELETE | `/api/tasks/:id` | Protected | Delete one owned task. |

Assignments are selected through the task API using the `category=Assignment` query parameter.

### Dashboard and Analytics Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/dashboard/stats` | Protected | Return totals, status counts, overdue count, and completion percentage. |
| GET | `/api/dashboard/upcoming` | Protected | Return the next non-completed deadlines. |
| GET | `/api/dashboard/recent` | Protected | Return recently created tasks. |
| GET | `/api/analytics/overview` | Protected | Return completion, weekly, subject, and priority metrics. |

### Profile Endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/users/profile` | Protected | Read the current student's profile. |
| PUT | `/api/users/profile` | Protected | Update name and/or email. |
| PUT | `/api/users/change-password` | Protected | Verify current password and save a new hash. |

## 3.5 Security Design

- Passwords are hashed with bcrypt; plaintext passwords are not stored.
- The password field is excluded from normal Mongoose queries and removed from JSON output.
- JWTs are sent in an HTTP-only cookie rather than stored in browser local storage.
- The cookie uses `SameSite=Lax`; it is marked `Secure` in production.
- Credentialed CORS is restricted to the configured client origin.
- State-changing requests from a different browser origin are rejected.
- Zod schemas validate request bodies and query values.
- Protected routes verify the JWT before running student-only operations.
- Task database filters include the authenticated `userId`.
- Unexpected server errors return a generic message rather than internal details.
- Environment secrets are stored in `.env`, not committed to source control.

---

# Chapter 4: Implementation

## 4.1 Technology Stack

### Frontend

- React and TypeScript.
- Vite development server and production bundler.
- Tailwind CSS.
- React Router.
- Axios with credentialed requests.
- React Hook Form and Zod validation.
- Recharts visualizations.
- Lucide React icons.
- React Hot Toast notifications.

### Backend and Database

- Node.js and Express.
- TypeScript.
- MongoDB and Mongoose.
- bcrypt password hashing.
- JWT authentication.
- Zod validation.
- Helmet, CORS, cookie-parser, and dotenv.

## 4.2 Source Organization

```text
client/
  src/
    components/     Reusable UI, task form, badges, loading and empty states
    context/        Authentication provider and context
    hooks/          Authentication hook
    layouts/        Responsive application layout and navigation
    pages/          Login, registration, dashboard, tasks, assignments,
                    calendar, analytics, and profile
    services/       Axios client and API service functions
    types/          Client-side API and domain types
    utils/          Date and display formatting helpers

server/
  src/
    config/         Environment validation and MongoDB connection
    controllers/    HTTP request and response handling
    middleware/     Authentication, origin guard, and error handling
    models/         Mongoose user and task models
    routes/         REST endpoint registration
    services/       Database and business logic
    types/          Express request type extension
    utils/          API errors, constants, and helpers
    validators/     Zod request schemas
  tests/            Database-independent API smoke tests
```

## 4.3 Main Processing Flows

### Sign-In Flow

1. The student submits email and password.
2. The API validates the input.
3. The API finds the student by normalized email and compares the password with the stored bcrypt hash.
4. On success, the API issues a JWT in an HTTP-only cookie and returns public user details.
5. Protected requests send the cookie through Axios credentials.
6. The authentication middleware verifies the token and attaches the user ID to the request.

### Task Creation Flow

1. The client validates the task form.
2. Axios sends the task fields to `POST /api/tasks`.
3. The API validates the body and obtains the authenticated user ID.
4. The service creates the task with that `userId`.
5. The API returns the created record using the common success response format.

### Dashboard Flow

1. The client requests dashboard statistics, upcoming tasks, recent tasks, and analytics.
2. Each request is authenticated.
3. The API queries MongoDB using the current user's ID.
4. The dashboard renders the returned data and displays loading, empty, or error states as appropriate.

## 4.4 Environment Configuration

The server reads `PORT`, `NODE_ENV`, `CLIENT_ORIGIN`, `MONGODB_URI`, and `JWT_SECRET` from `server/.env`. Example values are provided in `server/.env.example`. The client can set `VITE_API_URL` in `client/.env`; its example is in `client/.env.example`.

Do not include real database credentials or JWT secrets in this report or in source control.

## 4.5 Current Implementation Status

| Area | Status |
|---|---|
| Backend authentication and protected route foundation | Implemented. |
| User and task schemas | Implemented. |
| Task/assignment API, dashboard, analytics, and profile API | Implemented. |
| Client authentication screens and protected navigation | Implemented. |
| Client dashboard, task/assignment pages, calendar, analytics, profile | Implemented. |
| Frontend build and backend TypeScript build | Passed locally. |
| Database-independent API smoke tests | 6 passed locally. |
| Live MongoDB CRUD and full client/server integration | Not yet verified in this environment. |
| Final screenshots and production deployment | To be completed after live-data verification. |

---

# Chapter 5: Testing and Results

## 5.1 Testing Approach

Testing is performed in layers:

- TypeScript compilation and production build checks.
- API smoke tests that do not require a database.
- Browser checks for authentication form rendering and client-side validation.
- Database-backed integration tests and full workflow checks after MongoDB is available.

## 5.2 Automated Tests Completed

| Test | Expected result | Result |
|---|---|---|
| Health endpoint | HTTP 200 and standard success response. | Passed |
| Private tasks route without a session | HTTP 401. | Passed |
| Invalid registration input | HTTP 400 before any database operation. | Passed |
| Malformed JSON request | HTTP 400. | Passed |
| State-changing request from an untrusted origin | HTTP 403. | Passed |
| Task due-date validation | ISO date accepted; null rejected. | Passed |

## 5.3 Build and Browser Checks

- Backend TypeScript production build: passed.
- Frontend production build: passed.
- Frontend lint command: exits successfully; it reports non-blocking React effect warnings for asynchronous data-loading effects.
- Browser check: registration form rendered and displayed validation errors for empty fields.
- Responsive check: registration screen had no horizontal overflow at a 375-pixel viewport.

## 5.4 Tests Still Required

The following checks require a reachable MongoDB instance and should be completed before final submission:

- Register a new student and verify the stored password is a bcrypt hash.
- Sign in, refresh the page, and confirm the cookie session restores.
- Confirm a logged-out user cannot access protected pages or APIs.
- Create, read, update, and delete tasks and assignments.
- Attempt to read/update/delete another user's task and confirm access is denied.
- Verify dashboard counts, overdue calculations, and analytics against known database records.
- Verify profile updates and password changes.
- Test at desktop, tablet, and mobile widths using actual application data.

Do not mark these tests as passed until they have been run.

## 5.5 Result Summary

The project compiles and the database-independent API checks pass. The interface and API modules are implemented, but database-backed workflows remain subject to the live MongoDB verification listed above.

---

# Chapter 6: User Guide

## 6.1 Prerequisites

- Node.js 20.19+ or 22.12+ and npm.
- MongoDB running locally or a valid MongoDB connection string.
- A browser.

## 6.2 Configure and Start the Backend

From PowerShell:

```powershell
Set-Location server
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `server/.env` and set `MONGODB_URI` and a private `JWT_SECRET` with at least 32 characters. Keep this file private. Then run:

```powershell
npm install
npm run dev
```

The API listens on port 4000 by default. MongoDB must be reachable for the server to start.

## 6.3 Start the Frontend

In another terminal:

```powershell
Set-Location client
npm install
npm run dev
```

Open the local Vite URL. The default server origin is `http://localhost:5173`; use that origin unless `CLIENT_ORIGIN` is updated on the server.

## 6.4 Typical Application Use

1. Register with a name, email, and password.
2. Sign in to open the dashboard.
3. Add a task or assignment and supply its subject and deadline.
4. Use filters to search and sort the relevant list.
5. Update status as work progresses or mark a task completed.
6. Review upcoming items on the dashboard and calendar.
7. Review completion data on the analytics page.
8. Update account information or change the password from the profile page.
9. Log out using the navigation panel.

## 6.5 Screenshot Checklist

Insert real screenshots from a running, database-connected application:

1. Registration page.
2. Login page.
3. Dashboard with actual student task records.
4. Task list with search/filter controls.
5. Assignment list.
6. Monthly calendar with due-date events.
7. Analytics page.
8. Profile page.

Add a short caption below each image and ensure no personal data or credentials are exposed.

---

# Chapter 7: Conclusion and Future Enhancements

## 7.1 Conclusion

The Student Task & Assignment Manager provides a structured approach to organizing individual academic work. It combines task and assignment tracking, deadline awareness, a dashboard, a calendar, analytics, and student profile features. The modular MERN architecture separates the user interface, API logic, validation, and database schemas. Security controls such as bcrypt password hashing, HTTP-only JWT cookies, request validation, and user-scoped task queries form part of the implementation.

The implementation has passed local build checks and database-independent API smoke tests. Full database integration and end-to-end verification remain necessary before the project can be considered completely validated for deployment.

## 7.2 Future Enhancements

- Add reminder notifications for approaching deadlines.
- Add downloadable reports or CSV export.
- Add optional dark theme.
- Add recurring tasks and academic-term organization.
- Add collaboration or instructor features with role-based access.
- Add file attachments for assignment requirements.
- Add automated integration tests using an isolated test database.
- Deploy the client and API with HTTPS and a managed MongoDB database.

---

# References

1. React Documentation, https://react.dev/
2. Vite Documentation, https://vite.dev/
3. Tailwind CSS Documentation, https://tailwindcss.com/docs
4. Express Documentation, https://expressjs.com/
5. MongoDB Manual, https://www.mongodb.com/docs/
6. Mongoose Documentation, https://mongoosejs.com/docs/
7. Zod Documentation, https://zod.dev/
8. JSON Web Token (JWT), RFC 7519, https://www.rfc-editor.org/rfc/rfc7519

---

# Appendix: Viva Questions and Answers

### 1. What is the objective of this project?

It provides students with one place to manage academic tasks, assignments, deadlines, priorities, and completion progress.

### 2. Why did you choose the MERN stack?

The stack uses JavaScript/TypeScript across the client and server, MongoDB for flexible document storage, Express for REST APIs, and React for reusable user interfaces.

### 3. What does MERN stand for?

MongoDB, Express.js, React, and Node.js.

### 4. Why is TypeScript used?

TypeScript adds static types to JavaScript. It helps identify type errors during development and makes API data structures clearer.

### 5. Why are assignments stored as tasks?

An assignment has the same core fields as a task. A category field distinguishes assignments without duplicating database structures and CRUD logic.

### 6. How are passwords protected?

Passwords are hashed with bcrypt before storage. The original password is not stored, and the password hash is excluded from normal queries and API responses.

### 7. What is a JWT?

A JSON Web Token is a signed token that can carry claims about an authenticated session. The server verifies its signature before allowing protected operations.

### 8. Where is the JWT stored in this application?

It is sent in an HTTP-only cookie, which browser JavaScript cannot directly read. The cookie is configured as Secure in production and uses SameSite=Lax.

### 9. What is middleware in Express?

Middleware is a function that runs during the request-response cycle. This project uses middleware for authentication, origin checks, and centralized error handling.

### 10. How does the application protect a student's tasks?

The authentication middleware obtains the student ID from the verified JWT. Task database queries include both the requested task ID and that student ID.

### 11. What is Mongoose?

Mongoose is an object data modeling library for MongoDB and Node.js. It provides schemas, validation, models, and database query helpers.

### 12. How is an overdue task identified?

The server compares a task's due date with the current UTC calendar day and considers the task overdue only when it is not completed.

### 13. What is an API?

An Application Programming Interface defines how software components communicate. The client in this project communicates with the Express server through REST endpoints using JSON.

### 14. What is the purpose of Zod?

Zod defines runtime schemas for validating incoming values, such as registration fields, task data, profile updates, and query parameters.

### 15. What is CORS?

Cross-Origin Resource Sharing is a browser security mechanism that controls which web origins may access a server. The API uses a configured client origin and credentialed requests.

### 16. Why is `completedAt` stored separately from `updatedAt`?

`updatedAt` changes whenever a task is edited. `completedAt` records when the task was marked completed, which makes weekly completion analytics more meaningful.

### 17. How are dashboard statistics calculated?

The backend aggregates the authenticated student's MongoDB task records and computes totals by status, overdue count, and completion percentage.

### 18. What is pagination?

Pagination divides a large result set into smaller pages. The task list API accepts page and limit values and returns pagination metadata with the results.

### 19. What testing has been completed?

Six database-independent API smoke tests pass. The backend builds successfully, the frontend builds successfully, and a browser check verified registration form validation and a mobile-width layout.

### 20. What testing is still required?

Live MongoDB registration/login and CRUD flows, ownership checks with multiple users, dashboard values against stored records, and full client/server integration need to be tested with a reachable database.
