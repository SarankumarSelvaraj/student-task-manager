---
inclusion: manual
---

# Backend Project Skills — Node.js + TypeScript + Express

This document defines the full project structure, coding conventions, file templates, and patterns used in this backend. When generating any new feature, file, or project, follow everything here exactly.

---

## Tech Stack

- Runtime: Node.js 20
- Language: TypeScript
- Framework: Express.js
- Database: MongoDB via Mongoose
- Cache: Redis (`redis` v4)
- Auth: JWT (`jsonwebtoken`) + bcrypt
- Validation: Joi
- Logging: Winston (console + file transports)
- Email: Microsoft Graph API (Office 365 client credentials flow)
- WebSockets: `ws`
- Cron: `node-cron`
- File upload: `multer` (memory storage)
- HTTP client: `axios`
- Process manager (dev): `nodemon` + `ts-node`

---

## Folder Structure

Every new project must follow this layout exactly:

```
<project-root>/
├── .env                        # Active env vars — gitignored
├── .env.dev                    # Dev overrides — gitignored
├── .env.qa                     # QA overrides — gitignored
├── .gitignore
├── nodemon.json
├── package.json
├── tsconfig.json
├── Dockerfile
├── logs/
│   ├── combined.log
│   └── error.log
├── scripts/                    # One-off CLI scripts (ts-node)
├── src/
│   ├── app.ts                  # Express app wiring
│   ├── index.ts                # Server entry point
│   ├── config/
│   │   ├── config.ts           # Joi env validation + typed export
│   │   ├── logger.ts           # Winston logger
│   │   ├── mongoClient.ts      # Mongoose connection
│   │   ├── redisClient.ts      # Redis createClient
│   │   └── webSocketClient.ts  # WS server + per-admin socket map
│   ├── middlewares/
│   │   ├── auth.ts             # JWT Bearer token guard
│   │   ├── cache.ts            # Redis cache + x-session-key guard
│   │   ├── error.ts            # Error converter + error handler
│   │   ├── validate.ts         # Joi schema middleware
│   │   └── index.ts            # Re-exports all middleware
│   ├── model/
│   │   └── <Name>Model.ts      # One file per Mongoose model
│   ├── routes/
│   │   └── <feature>/
│   │       ├── route.ts        # Express Router
│   │       ├── controller.ts   # Request/response layer
│   │       ├── service.ts      # Business logic + DB calls
│   │       └── schema.ts       # Joi validation schemas
│   └── utils/
│       ├── apiError.ts         # Custom ApiError class
│       ├── apiInterface.ts     # Shared TypeScript interfaces
│       ├── apiMessage.ts       # All response message strings
│       ├── apiToken.ts         # JWT generate / verify / store in Redis
│       ├── apiURL.ts           # END_POINT and IGNORED_TOKEN_END_POINT
│       ├── constant.ts         # Enums (SERVER_TYPE, ROLE, STATUS, etc.)
│       ├── helper.ts           # onSend_CatchResponse + shared utils
│       ├── mailer.ts           # Microsoft Graph sendMail
│       └── emailTemplate.ts    # HTML/text email builders
```

---

## Naming Conventions

### Functions
Use `onVerb_Noun` for all utility and service functions:
- `onGenerate_AuthTokens`
- `onVerify_Token`
- `onSend_Email`
- `onConnect_MongoDB`
- `onSend_CatchResponse`
- `onGet_PresignedURL`

### Controllers
Plain verb names matching the route action:
- `create`, `getById`, `getAll`, `update`, `deleteById`, `dashboard`

### Services
Same verb names as controllers:
- `create`, `getById`, `getByEmailId`, `updateById`

### Files
- Models: `PascalCaseModel.ts` → `AdminModel.ts`, `FacultyModel.ts`
- Routes folder: lowercase noun → `auth/`, `admin/`, `faculty/`
- Utilities: camelCase → `apiToken.ts`, `apiMessage.ts`

### File Header Comment
Every file must start with this comment block:
```typescript
/*************************************************
 * <Project Name>
 * <filename.ts>
 * Created by <Author> on <DD/MM/YYYY>
 * Copyright
 *************************************************/
```

---

## Environment Variables

### `.env` template
```env
# Application
PORT=3000
NODE_ENV=dev

# Connections
REDIS_CONNECTION_STRING=redis://localhost:6379
MONGODB_CONNECTION_STRING=mongodb://localhost:27017/mydb

# JWT
JWT_SECRET_KEY=your_jwt_secret_here
JWT_REFRESH_EXPIRATION_DAYS=1
JWT_ACCESS_EXPIRATION_MINUTES=60
TIPS_MIDDLEWARE_SESSION_KEY=MY_APP_SESSION_

# SMTP (Microsoft Graph)
SMTP_FROM_MAIL_ID=no-reply@yourdomain.com
SMTP_TENANT_ID=your_tenant_id
SMTP_CLIENT_ID=your_client_id
SMTP_CLIENT_SECRET=your_client_secret

# Application URLs
WEB_APP_URL=https://yourapp.com
API_VOICE_LABEL_DOMAIN=http://voicelabel_service:30800
SOCKET_DOMAIN=ws://localhost:3000

# Storage
CONTABO_API_URL=https://storage.yourapp.com
ENCRYPTION_SECRETKEY=base64_key
EXPIRE_SECONDS=3600

# Firebase
FIREBASE_TYPE=service_account
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY_ID=key_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@project.iam.gserviceaccount.com
FIREBASE_CLIENT_ID=your_client_id
FIREBASE_AUTH_URI=https://accounts.google.com/o/oauth2/auth
FIREBASE_TOKEN_URI=https://oauth2.googleapis.com/token
FIREBASE_AUTH_PROVIDER_X509_CERT_URL=https://www.googleapis.com/oauth2/v1/certs
FIREBASE_CLIENT_X509_CERT_URL=https://www.googleapis.com/robot/v1/metadata/...
```

### `.gitignore` template
```gitignore
# Node artifacts
node_modules/
dist/

# Environment / secrets — commit only .env.example
.env
.env.dev
.env.qa
.env.*
!.env.example

# Logs
*.log
logs/

# IDE
.idea/
.DS_Store
Thumbs.db

# Media
*.mp4 *.avi *.mov *.wmv *.tiff *.flv

# Keys / certs
d2l-keys/
*.pem
```

---

## `config.ts` Pattern

Validate all env vars at startup with Joi. Fail immediately if any required var is missing. Export a single typed config object — never use `process.env` directly anywhere else.

```typescript
import Joi from "joi";
import dotenv from "dotenv";
import * as path from "path";
import { SERVER_TYPE } from "../utils/constant";

dotenv.config({ path: path.join(__dirname, "../../.env") });

const schema = Joi.object().keys({
  PORT: Joi.number().default(3000),
  NODE_ENV: Joi.string().valid(...Object.values(SERVER_TYPE)).required(),
  REDIS_CONNECTION_STRING: Joi.string().required(),
  MONGODB_CONNECTION_STRING: Joi.string().required(),
  JWT_SECRET_KEY: Joi.string().required(),
  JWT_REFRESH_EXPIRATION_DAYS: Joi.number().default(1),
  JWT_ACCESS_EXPIRATION_MINUTES: Joi.number().default(60),
  TIPS_MIDDLEWARE_SESSION_KEY: Joi.string().required(),
  SMTP_FROM_MAIL_ID: Joi.string().required(),
  SMTP_TENANT_ID: Joi.string().required(),
  SMTP_CLIENT_ID: Joi.string().required(),
  SMTP_CLIENT_SECRET: Joi.string().required(),
  WEB_APP_URL: Joi.string().required(),
  API_VOICE_LABEL_DOMAIN: Joi.string().required(),
  SOCKET_DOMAIN: Joi.string().required(),
}).unknown();

const { value, error } = schema.prefs({ errors: { label: "key" } }).validate(process.env);
if (error) throw new Error(`Config validation error: ${error.message}`);

export = {
  port: value.PORT,
  env: value.NODE_ENV,
  redisConnectionString: value.REDIS_CONNECTION_STRING,
  mongodbConnectionString: value.MONGODB_CONNECTION_STRING,
  jwt: {
    secretKey: value.JWT_SECRET_KEY,
    refreshExpirationDays: value.JWT_REFRESH_EXPIRATION_DAYS,
    accessExpirationMinutes: value.JWT_ACCESS_EXPIRATION_MINUTES,
  },
  sessionKey: { tips_middleware: value.TIPS_MIDDLEWARE_SESSION_KEY },
  smtp: {
    fromMailID: value.SMTP_FROM_MAIL_ID,
    tenantId: value.SMTP_TENANT_ID,
    clientId: value.SMTP_CLIENT_ID,
    clientSecret: value.SMTP_CLIENT_SECRET,
  },
  webAppUrl: value.WEB_APP_URL,
  voiceLabelDomain: value.API_VOICE_LABEL_DOMAIN,
  socketDomain: value.SOCKET_DOMAIN,
};
```

---

## Mongoose Model Pattern

- One file per model in `src/model/`
- Use a custom `currentTime` function in `timestamps` to store local time (not UTC)
- Reference other models with `mongoose.Schema.Types.ObjectId` and `ref`

```typescript
import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    emailId: { trim: true, type: String, unique: true, required: true },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
    role: { type: String, default: "user" },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "adminmodels",
      default: null,
    },
  },
  {
    timestamps: {
      currentTime: () => {
        const date = new Date();
        return new Date(date.getTime() + date.getTimezoneOffset() * 60 * 1000 * -1);
      },
    },
  },
);

const MyModel = mongoose.model("mymodels", schema);
export default MyModel;
```

---

## Route Pattern

### `schema.ts`
Define one Joi schema object per endpoint. Always validate `params`, `query`, or `body` individually.

```typescript
import Joi from "joi";

const objectId = Joi.string()
  .regex(/^[0-9a-fA-F]{24}$/)
  .messages({ "string.pattern.base": "{#label} must be a valid id" });

const create = {
  body: Joi.object().keys({
    emailId: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
};

const getById = {
  params: Joi.object().keys({ _id: objectId.required() }),
};

const update = {
  body: Joi.object().keys({
    _id: objectId.required(),
    firstName: Joi.string().allow(""),
    lastName: Joi.string().allow(""),
  }),
};

export = { create, getById, update };
```

### `service.ts`
Pure DB operations and business logic. No `req`/`res` here.

```typescript
import MyModel from "../../model/MyModel";

const create = async (bodyData: any) => {
  const data = await MyModel.create(bodyData);
  return data ? data.toObject() : null;
};

const getById = async (_id: string) => {
  return await MyModel.findById(_id) ?? null;
};

const getByEmailId = async (emailId: string) => {
  return await MyModel.findOne({ emailId: emailId.toLowerCase() }) ?? null;
};

const updateById = async (_id: string, updateData: any) => {
  const data = await MyModel.findByIdAndUpdate(
    _id,
    { $set: { ...updateData } },
    { new: true },
  );
  return data ? data.toObject() : null;
};

export = { create, getById, getByEmailId, updateById };
```

### `controller.ts`
Only handles request parsing, calls service, and shapes the response. Always wrap in try/catch with `onSend_CatchResponse`.

```typescript
import httpStatus from "http-status";
import { Request, Response } from "express";
import service from "./service";
import { apiMessage } from "../../utils/apiMessage";
import { onSend_CatchResponse } from "../../utils/helper";

const create = async (req: Request, res: Response) => {
  try {
    const existing = await service.getByEmailId(req.body.emailId);
    if (existing) {
      return res.status(httpStatus.OK).send({ message: apiMessage.existEmail, success: false, data: null });
    }
    const data = await service.create(req.body);
    if (data) {
      return res.status(httpStatus.OK).send({ message: apiMessage.success, success: true, data });
    }
    res.status(httpStatus.BAD_REQUEST).send({ message: apiMessage.somethingWentWrong, success: false, data: null });
  } catch {
    onSend_CatchResponse(res);
  }
};

const getById = async (req: Request, res: Response) => {
  try {
    const data = await service.getById(req.params._id);
    if (data) {
      return res.status(httpStatus.OK).send({ message: apiMessage.success, success: true, data });
    }
    res.status(httpStatus.BAD_REQUEST).send({ message: apiMessage.somethingWentWrong, success: false, data: null });
  } catch {
    onSend_CatchResponse(res);
  }
};

export = { create, getById };
```

### `route.ts`
Wire schemas to controllers. Apply middleware before the controller.

```typescript
import express from "express";
import schema from "./schema";
import controller from "./controller";
import { END_POINT } from "../../utils/apiURL";
import { validateSchema } from "../../middlewares";

const route = express.Router();

route.post(END_POINT.create, validateSchema(schema.create), controller.create);
route.get(END_POINT.getById, validateSchema(schema.getById), controller.getById);

export default route;
```

---

## Response Shape

**Always use this exact shape for every response:**

```typescript
// Success
res.status(httpStatus.OK).send({ message: apiMessage.success, success: true, data: result });

// Business-level failure (email exists, invalid password, etc.)
res.status(httpStatus.OK).send({ message: apiMessage.existEmail, success: false, data: null });

// Validation / bad request
res.status(httpStatus.BAD_REQUEST).send({ message: apiMessage.somethingWentWrong, success: false, data: null });

// Unauthorized
res.status(httpStatus.UNAUTHORIZED).send({ message: apiMessage.tokenAuthenticate, success: false, data: null });

// Catch block
onSend_CatchResponse(res); // sends 500 with { message, success: false, data: ApiError }
```

---

## Auth & Token Flow

1. `POST /api/auth/login` → bcrypt compare → `onGenerate_AuthTokens(emailId)` → returns `{ access, refresh }`
2. Each token is stored in Redis: `AccessToken_User_{emailId}` and `RefreshToken_User_{emailId}`
3. `auth()` middleware reads `Authorization: Bearer <token>` header, calls `onVerify_Token`, then checks the user is still active in DB
4. Paths listed in `IGNORED_TOKEN_END_POINT` skip auth entirely
5. `POST /api/auth/refreshToken` → `onVerify_Token(token, "RefreshToken")` → `onGenerate_AuthTokens` again

---

## Session Key Flow (Internal / TIPS endpoints)

Used for server-to-server calls where the caller is not a user with a JWT.

1. Admin's `adminSessionKey` stored in MongoDB on account creation: `bcrypt.hash(SESSION_KEY_PREFIX + emailId, 10)`
2. Caller sends `x-session-key` header
3. `sessionMiddleware` looks up the key in MongoDB, bcrypt-compares, injects `req.body.adminId` on match
4. Inject `sessionMiddleware` before `validateSchema` on protected TIPS routes

---

## Middleware Stack (app.ts order)

```typescript
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(compression());
app.use(cors());
app.options("*", cors());
// Optional global auth: app.use(auth());
app.use(redisCacheMiddleware());
// Mount routers
app.use("/api/auth", routerAuth);
app.use("/api/admin", routerAdmin);
// 404 fallback
app.use((_req, _res, next) => next(new ApiError(404, apiMessage[404])));
```

---

## Redis Cache Middleware

The `redisCacheMiddleware` intercepts GET requests, checks if `req.originalUrl` exists in Redis, and returns the cached response. If not found, it calls `next()`. To cache a response in a service, do:

```typescript
await redisClient.SET(cacheKey, JSON.stringify(data), { EX: 300 }); // 5 min TTL
```

To invalidate:
```typescript
await redisClient.DEL(cacheKey);
```

---

## Validation Middleware

`validateSchema` picks `params`, `query`, and `body` from `req`, runs Joi against the schema, and returns a 400 with all error messages joined by `, ` on failure. On success it merges Joi's output back into `req` (so defaults apply).

---

## Error Handling

- `ApiError` is a custom `Error` subclass with `statusCode` and `isOperational` properties
- `onError_Converter` normalises any error into an `ApiError`
- `onError_Handler` sends the shaped response; in `prod` it hides stack traces and uses a generic 500 message for non-operational errors
- In controllers, the catch block always calls `onSend_CatchResponse(res)` — never log and swallow

---

## WebSocket Pattern

```typescript
// Server setup (in webSocketClient.ts)
const adminSockets = new Map<string, WebSocket>();

export const initWebSocket = (server: Server) => {
  const wss = new WebSocketServer({ server });
  wss.on("connection", (ws, req) => {
    const adminId = url.parse(req.url || "", true).query.adminId as string;
    if (adminId) adminSockets.set(adminId, ws);
    ws.on("close", () => adminSockets.delete(adminId));
  });
};

// Sending to a specific admin
export const sendToAdmin = (adminId: string, payload: object) => {
  const ws = adminSockets.get(adminId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ ...payload, timestamp: new Date().toISOString() }));
  }
};
```

Client connects with: `ws://host?adminId=<adminId>`

---

## Cron Jobs

Register in `app.ts` using `node-cron`. All cron functions follow the `onJob_Name` naming:

```typescript
import cron from "node-cron";
import { onJob_SomeName } from "./utils/someUtil";

// Every minute
cron.schedule("* * * * *", onJob_SomeName);

// Every 6 hours
cron.schedule("0 */6 * * *", onJob_SomeName);
```

For jobs that also need to run on startup, call them directly before the cron schedule:
```typescript
onJob_SomeName(); // run immediately on boot
cron.schedule("0 */6 * * *", onJob_SomeName);
```

---

## Email — Microsoft Graph

Use `onSend_Email` from `mailer.ts`. It uses the client credentials flow (no user sign-in required). The OAuth token is cached and auto-refreshed.

```typescript
await onSend_Email({
  to: "user@example.com",         // or string[]
  subject: "Subject here",
  html: "<p>HTML body</p>",
  text: "Plaintext fallback",     // optional
});
```

For new email types, add a builder function in `emailTemplate.ts` that returns `{ subject, html, text }`.

---

## File Upload Pattern (multer)

```typescript
import multer from "multer";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// In route.ts
route.put(END_POINT.updateVoicePrint, upload.single("file"), validateSchema(schema.updateVoicePrint), controller.updateVoicePrint);

// In controller.ts
interface MulterRequest extends Request { file?: Express.Multer.File; }
const handler = async (req: MulterRequest, res: Response) => {
  const file = req.file;
  if (!file) return res.status(200).send({ message: "File is required", success: false, data: null });
  // file.buffer, file.originalname, file.mimetype are available
};
```

---

## Startup Sequence (`index.ts`)

```
1. admin.initializeApp()          // Firebase
2. onConnect_MongoDB()            // Connect Mongoose
3. Register Mongoose models       // Touch each Model file so schemas register
4. redisClient.connect()          // Connect Redis
5. app.listen(config.port)        // Start HTTP server
6. initWebSocket(server)          // Attach WS server to HTTP server
```

If any step throws, log the error and `process.exit(1)`.

---

## `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

---

## `nodemon.json`

```json
{
  "watch": ["src"],
  "ext": "ts",
  "ignore": [],
  "exec": "ts-node ./src/index.ts"
}
```

---

## `Dockerfile`

```dockerfile
FROM node:20

ENV TZ=Asia/Kolkata
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

EXPOSE 3000
CMD ["npm", "run", "dev"]
```

---

## Rules for the AI Agent

When generating a new feature or project using this skill:

1. **Always create four files per feature**: `route.ts`, `controller.ts`, `service.ts`, `schema.ts` inside `src/routes/<feature>/`
2. **Always create one model file** per entity in `src/model/`
3. **Never use `process.env` directly** — always go through `config.ts`
4. **Never skip the try/catch** in controllers — always call `onSend_CatchResponse(res)` in the catch block
5. **Always add new endpoints** to `END_POINT` in `apiURL.ts` before using them
6. **Always add new messages** to `apiMessage.ts` instead of hardcoding strings in controllers
7. **Always add new constants/enums** to `constant.ts`
8. **Always register new routers** in `app.ts` with the pattern `app.use("/api/<feature>", router<Feature>)`
9. **Always touch new models** in `index.ts` inside `onInitiate_Model()`
10. **Keep controllers thin** — no business logic, no direct DB calls
11. **Keep services free of `req`/`res`** — they receive plain data and return plain data
12. **Apply `sessionMiddleware` before `validateSchema`** on any TIPS/internal routes
13. **Apply `upload.single("file")` before `validateSchema`** on file upload routes
14. **Use `export =` (CommonJS default export)** for controllers, services, and schemas. Use `export default` for models, config, logger, and clients
15. **Add the file header comment** at the top of every new file
