# Student Task & Assignment Manager

A student-focused MERN application for organizing academic tasks, assignments, and deadlines.

## Phase 1 setup

### Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB running locally, or a MongoDB connection string

### Configure the server

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGODB_URI` to your MongoDB connection string.
3. Replace `JWT_SECRET` with a private random value of at least 32 characters.
4. In a terminal, install dependencies and start the API in development mode:

   ```sh
   cd server
   npm install
   npm run dev
   ```

The API health endpoint is available at `http://localhost:4000/api/health`.
For a production-style build, run `npm run build` and then `npm start` from the `server` directory. MongoDB must be reachable before the API starts.

### Run the client

In another terminal:

```sh
cd client
npm install
npm run dev
```

Open the local URL printed by Vite. The API permits credentialed requests only from the configured `CLIENT_ORIGIN`.

## Backend API

All successful responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "error": { "message": ... } }`. Authentication uses an HTTP-only cookie, so browser clients must send requests with credentials enabled.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a student |
| POST | `/api/auth/login` | Sign in |
| POST | `/api/auth/logout` | Clear the session cookie |
| GET | `/api/auth/me` | Get the signed-in student |
| POST / GET | `/api/tasks` | Create or list the student's tasks |
| GET / PUT / DELETE | `/api/tasks/:id` | Read, update, or delete an owned task |
| GET | `/api/dashboard/stats` | Calculate task statistics |
| GET | `/api/dashboard/upcoming` | List upcoming tasks |
| GET | `/api/dashboard/recent` | List recently created tasks |
| GET | `/api/analytics/overview` | Get completion and distribution metrics |
| GET / PUT | `/api/users/profile` | Read or update the profile |
| PUT | `/api/users/change-password` | Change the password |
| GET | `/api/health` | Check API availability |

Assignments use the task API with `category: "Assignment"`. The server validates request data, checks task ownership, hashes passwords with bcrypt, and calculates overdue status from due dates.

## Backend checks

The API smoke tests don’t require a running database:

```sh
cd server
npm test
npm run build
```

The tests cover the health response, protected-route behavior, request validation, and origin checks. Full database-backed API verification requires MongoDB to be running and configured in `server/.env`.

## Current scope

The backend includes authentication, task/assignment CRUD, dashboard statistics, analytics, profile updates, and password changes. The client includes sign-in and registration, a responsive workspace layout, task and assignment management, calendar, analytics, and profile pages. Start the client on `http://localhost:5173` to match the server's default `CLIENT_ORIGIN`. If the API uses another URL, copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.
