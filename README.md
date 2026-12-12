# PhishGuard — Intelligent URL Threat Detection System

## Abstract

PhishGuard is a MERN application for examining web addresses before opening them. It applies eleven explainable rules to URL text, saves a redacted report in MongoDB and teaches users how to interpret the findings. Two role-specific portals support personal analysis and platform administration. The system uses heuristics. It has no trained model, phishing database, remote reputation service or live website inspection.

## Problem and objectives

Misleading hostnames, urgent messages and obscured destinations can make a link difficult to assess. A simple yes/no warning also gives students little information about the reasoning behind it. The project aims to identify visible warning signs, explain their weights, let users review their decisions, and demonstrate authentication, authorisation and aggregation in a full-stack application.

## Start this configured Mac checkout

The local development setup uses port **5050** because macOS occupied port 5000. MongoDB 8, Node 22 and npm 11 are available inside the ignored .tools directory on this computer. These binaries and private environment files are not part of a source checkout.

If the application is already running, visit [PhishGuard](http://localhost:5173) and check [API health](http://localhost:5050/api/health). Otherwise run the launcher from this directory.

```sh
./start.command
```

It starts the local MongoDB daemon if needed and runs both application servers. Ctrl+C stops Vite and Express. The local MongoDB daemon stays running. For npm commands in a new terminal on this Mac, run the following from the project root.

```sh
export PATH="$PWD/.tools/bin:$PATH"
npm run dev
```

The generated development account details are in server/.env under ADMIN_EMAIL, ADMIN_PASSWORD, DEMO_USER_EMAIL and DEMO_USER_PASSWORD. Use the same login form for both roles. Keep that file private. The seeded user has nine example scans and one quiz result.

## Fresh installation

Use Node 22.16 or later with npm, and either a local MongoDB server or Atlas. Run these commands from the root. Copy the examples only when a configuration file does not already exist.

```sh
npm install
cp -n server/.env.example server/.env
cp -n client/.env.example client/.env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Paste the generated secret into JWT_SECRET. Each installation needs its own secret. Set the following values before starting.

| File | Variable | Purpose |
|---|---|---|
| server/.env | PORT | API port, default 5000. Use 5050 if needed |
| server/.env | MONGODB_URI | Local or Atlas database connection |
| server/.env | JWT_SECRET | Random signing key of at least 32 characters |
| server/.env | CLIENT_URL | Exact frontend origin, normally http://localhost:5173 without a trailing slash |
| server/.env | NODE_ENV | development locally, production only behind HTTPS |
| server/.env | ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD | Initial administrator identity and password |
| server/.env | DEMO_USER_EMAIL, DEMO_USER_PASSWORD | Separate sample user credentials |
| client/.env | VITE_API_URL | http://localhost:5000/api or the matching configured API port |

Use distinct emails and strong, unique passwords between 8 characters and 72 UTF-8 bytes. Vite variables are public. Never place secrets in client configuration.

### Local MongoDB

Install MongoDB Community Server for your operating system. Start its service or run mongod with an existing writable data directory in a separate terminal.

```sh
mkdir -p .tools/data
mongod --bind_ip 127.0.0.1 --dbpath "$PWD/.tools/data"
```

Use MONGODB_URI=mongodb://127.0.0.1:27017/phishguard. Keep unauthenticated development databases on loopback only. A failed database connection prevents API startup. Check the daemon, port and URI before retrying.

### MongoDB Atlas

Create a cluster and a database user with read/write access to the phishguard database. Allow your development machine's IP in Network Access. Copy the application connection string, substitute the database credentials, percent-encode special characters in them and specify the database name before the query string.

```text
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER/phishguard?retryWrites=true&w=majority
```

Replace all three placeholders. Check DNS, database credentials and the IP access list if the connection fails. No local daemon is required for Atlas.

### Seed and run

```sh
npm run seed
npm run dev
```

The seed script checks existing credentials and roles, inserts missing accounts, upserts examples by user and URL, and adds a quiz result if none exists. It will not promote existing users or overwrite passwords. Re-running can restore deleted examples. Public registration always creates a user. The API starts without seed data if you only need public registration.

Use localhost consistently for the browser and API. Switching one to 127.0.0.1 can affect cookies. Restart after environment changes. The default endpoints are http://localhost:5173 and http://localhost:5000/api/health.

## Features and demo walkthrough

1. Register a user to see an empty dashboard or sign in as the seeded demo user to see the distribution, weekly scan trend and recent reports.
2. Scan `https://example.org/docs`, `http://example.org/login` and `http://paypal-login.example.org/verify`. They yield 0, 30 and 65 respectively. Inspect failed checks and recommended actions.
3. Filter and sort history, export matching records, then delete a report with confirmation. History displays ten records per page.
4. Open Awareness Centre, expand a lesson, complete the five questions and inspect the explanations and profile history.
5. Sign in as administrator to inspect platform statistics, registration trends and redacted reports. Use a disposable user to demonstrate deactivation, reactivation or deletion. Active counts refer to enabled normal accounts, irrespective of current login state.
6. Both roles can edit their profiles. Changing a password requires the old password and ends all sessions.

## Stack and directory structure

React, Vite, Tailwind CSS, React Router, Axios, Lucide, Framer Motion, Recharts, Geist, ShaderGradient (on three.js) and Sonner implement the interface. Express 5 on Node runs the API with Mongoose, MongoDB, bcrypt, JWT, cookie-parser, Helmet, CORS, dotenv, express-rate-limit and tldts. npm workspaces install both packages and concurrently runs the two servers.

```text
client/
  public/                   static asset location
  src/
    components/             charts, navigation, SVG artwork, scanner and common controls
    context/ hooks/         session state and data loading
    pages/                  Landing, auth, user and admin views
    routes/ services/        role gates and Axios client
    App.jsx main.jsx index.css
server/
  config/                   MongoDB connection
  controllers/ routes/      endpoints grouped by feature
  middleware/               session, role and error handling
  models/                   User, Scan, QuizResult
  utils/urlAnalyzer.js      thresholds, rules, scoring and redaction
  scripts/seed.js           demo setup
  tests/                    unit, integration and browser checks
  app.js server.js          Express configuration and startup
package.json                workspace commands
start.command               optional local macOS launcher
```

## Architecture

```mermaid
flowchart LR
    Browser[React and React Router] -->|Axios with cookie| API[Express middleware]
    API --> Auth[JWT and account status]
    Auth --> C[Role-scoped controllers]
    C --> R[Text-only URL rules]
    C --> Q[Quiz answer key]
    C --> M[Mongoose]
    Auth --> M
    M --> DB[(MongoDB)]
```

### User workflow

```mermaid
flowchart LR
    Login[Register or sign in] --> Dashboard
    Dashboard --> Scan[Submit URL] --> Check[Validate and score] --> Report[Save and display report]
    Dashboard --> History --> Report
    Dashboard --> Lessons --> Quiz --> Profile
    Dashboard --> Profile
```

### Administrator workflow

```mermaid
flowchart LR
    Seed[Seed administrator] --> Login --> Gate{Active admin?}
    Gate -->|No| Reject
    Gate -->|Yes| Analytics
    Analytics --> Users[Manage normal users]
    Analytics --> Scans[Review, export or delete scans]
    Analytics --> Profile
```

## Algorithm and scoring

The server accepts explicit HTTP or HTTPS addresses up to 2,048 characters. It rejects malformed addresses and embedded credentials. Node's URL parser normalises the hostname. tldts separates subdomains and registered domain labels using public and private suffix rules. Each rule contributes once. The server stores the checks with the report so later rule changes do not silently rewrite old scores.

| Indicator | Points | Trigger |
|---|---:|---|
| Missing HTTPS | 15 | HTTP scheme |
| Long address | 10 | More than 100 characters |
| Numeric host | 30 | IPv4 or IPv6 |
| Subdomains | 15 | At least three labels above the registered domain |
| Keywords | 15 | Account or urgency words such as verify, login or password |
| At sign | 15 | @ in accepted decoded text |
| Short link | 30 | Recognised shortening service |
| Hyphens | 15 | Three or more in hostname |
| Brand mismatch | 35 | Listed brand appears outside its matching registered label, including simple digit substitutions |
| Internationalised name | 30 | Punycode marker |
| Encoding | 20 | Selected encoded separators, nulls, nested or consecutive escapes |

**Score = min(100, sum of failed rule weights).** Scores 0–29 mean Low Risk, 30–59 Suspicious and 60–100 High Risk. The weights are educational design choices with no statistical calibration. The score is not a probability. For example, HTTP plus login adds 15 + 15 = 30. A familiar domain label can avoid a brand mismatch while other rules still apply.

## Database schema

| Collection | Key fields | Indexes and relationships |
|---|---|---|
| users | name, email, passwordHash, role, isActive, version, createdAt, updatedAt | Unique normalised email. Session version is hidden by default |
| scans | userId, url, riskScore, classification, securityChecks, detectedThreats, recommendations, scannedAt | User reference, time and compound user/time indexes |
| quizresults | userId, score, totalQuestions, completedAt | User reference and compound user/time index |

MongoDB groups records for risk counts and activity. Seven UTC calendar days are returned, including days without activity. Reports display local timestamps. Permanent user deletion disables access and removes associated scans and quiz attempts before deleting the account.

## REST API

Prefix all routes with /api. Send JSON and the X-PhishGuard header with value 1 on writes. The client includes the session cookie automatically. Responses contain resource objects, arrays, paginated results or a message. Errors use a message field. Typical statuses include 201 for creation, 400 for validation, 401 for missing sessions, 403 for disallowed access, 404 for missing records, 409 for duplicate email and 429 for throttling.

| Method | Path | Access and input |
|---|---|---|
| GET | /health | Public MongoDB readiness |
| POST | /auth/register | Public name, email, password |
| POST | /auth/login | Public email, password |
| POST | /auth/logout | Signed in, invalidates sessions |
| GET, PUT | /auth/profile | Signed in, read or update name and email |
| PUT | /auth/change-password | Signed in, currentPassword and password |
| POST | /scan | Signed in, url |
| GET | /scans | Own history |
| GET, DELETE | /scans/:id | Own report |
| GET | /dashboard/stats | Own aggregates |
| GET | /quiz/questions | Questions and choices without answer key |
| POST | /quiz/results | answers array of five zero-based choice indexes |
| GET | /quiz/results | Last ten attempts |
| GET | /admin/stats | Admin platform aggregates |
| GET | /admin/users | Admin search with q and status active or inactive |
| GET, DELETE | /admin/users/:id | Admin normal account detail or permanent deletion |
| PATCH | /admin/users/:id/status | Admin boolean isActive |
| GET | /admin/scans | Admin platform history |
| GET, DELETE | /admin/scans/:id | Admin report or deletion |

Both scan lists accept q, risk, sort (date or score), page and export=csv. CSV includes all filtered rows. Normal list responses have items and total. Administrative exports include the account email. All reports use the same redacted address.

## Security and privacy

Passwords use bcrypt cost 12. One-day signed tokens travel in HttpOnly, SameSite Strict cookies, with Secure enabled in production. Mutations require a custom header and reject mismatched browser origins. Sessions are checked against current account status and version. Logout, password changes and status changes invalidate prior tokens. Admin mutations target normal accounts only. Query strings and fragments are discarded after scoring, likely credential path segments are masked and CSV cells are escaped. No submitted address is fetched or rendered as an active link. Avoid entering private links because short or unusual secrets may remain visible in paths or hostnames.

## Testing

```sh
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:browser
```

The first command runs deterministic rule tests and a Supertest lifecycle against an isolated real MongoDB process. It uses the local project binary when available or downloads MongoDB 8.0.12 on first use. The build writes client/dist. Browser checks require the seeded development servers running in another terminal. They create and delete a temporary user, exercise both roles, download a CSV, complete a quiz and check desktop and phone overflow. Screenshots are written to .tools. Use a development database only. A failed browser run may leave a temporary account for admin cleanup.

## Limitations and future enhancements

A legitimate internationalised domain may score highly. A compromised trusted domain may receive a low score. Heuristics cannot inspect destinations, redirects or page content. Brand and shortening-service lists are finite. Rate limits are local to one API process. User management currently loads all matching accounts. Multi-collection deletion uses sequential operations compatible with standalone MongoDB and is not atomic across failures.

Future work could evaluate thresholds against a labelled offline dataset, add account pagination, support transactional cleanup on replica sets and expand internationalised domain handling. For educational background see [FTC guidance on recognising phishing](https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams).
