# Secure Internship Integration

A full-stack internship board that connects a browser frontend to an Express API and securely stores internship applications in SQLite.

## Requirements
- Node.js 20+
- npm

## Run locally
```bash
npm install
npm start
```
Open `http://localhost:3000`.

## Features
- Fetches live internship data from `GET /api/internships`.
- Loading, empty, retry and failure states.
- Search and domain filters.
- Application form with client-side and server-side validation.
- `POST /api/applications` saves applications to SQLite.
- Helmet security headers and Content Security Policy.
- General API and stricter application rate limits.
- Parameterized SQLite queries.
- Consistent JSON errors and automated integration tests.

## API
| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/internships` | List open internships |
| GET | `/api/internships?domain=Technology` | Filter by domain |
| GET | `/api/internships?search=design` | Search listings |
| GET | `/api/internships/:id` | Get one internship |
| POST | `/api/applications` | Submit an application |

Application JSON:
```json
{
  "internshipId": 1,
  "fullName": "Aarav Student",
  "email": "aarav@example.com",
  "phone": "+91 9876543210",
  "education": "B.Tech Computer Science",
  "coverNote": "I am interested in learning through practical product work."
}
```

## Tests
```bash
npm test
```
See `docs/TEST-REPORT.md` for test coverage and `docs/SECURITY-CHECKLIST.md` for security controls and production notes.

## Structure
```
secure-internship-integration/
├── src/
│   ├── app.js
│   ├── db.js
│   ├── server.js
│   └── validation.js
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── data/seed.json
├── tests/api.test.js
├── docs/
│   ├── TEST-REPORT.md
│   └── SECURITY-CHECKLIST.md
├── package.json
└── README.md
```

## GitHub upload
1. Create a public repository named `secure-internship-integration`.
2. Extract the ZIP and upload the **contents** of this folder, preserving the folders.
3. Commit to the `main` branch.
4. Submit the repository URL as the proof link.

## Deployment note
This is a Node.js backend application. GitHub Pages cannot run the Express API. Deploy to a Node-compatible hosting provider, configure `npm start`, set `NODE_ENV=production`, use HTTPS, and attach persistent storage for the SQLite database. The database file is created under `data/` by default.
