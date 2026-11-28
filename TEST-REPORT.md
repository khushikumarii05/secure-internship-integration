# Integration Test Report

## Automated test suite

Run:
```bash
npm install
npm test
```

The tests use Node's built-in test runner, Supertest and an in-memory SQLite database.

| Test | Expected result |
|---|---|
| Health endpoint | HTTP 200 and status `ok` |
| Internship list | HTTP 200 with seeded records |
| Domain filter | Only matching domain records |
| Invalid application | HTTP 400 with validation details |
| Valid application | HTTP 201 with application reference |
| Unknown internship | HTTP 404 |
| Security headers | Helmet headers are present |

The test suite is included in `tests/api.test.js`. Run it in your environment to generate the actual pass/fail output; no test run is claimed by this report.

## Manual browser checks
- Load the home page and confirm internship cards appear.
- Disconnect the network or stop the server and check the failure state.
- Try submitting an empty form and confirm inline validation.
- Submit a valid test application and confirm the success message.
- Use search and domain filters to narrow the listing.
