# Short Security Checklist

- [x] Validate application fields in the browser for quick feedback.
- [x] Repeat all important validation on the server; never trust client input.
- [x] Use prepared SQLite statements and bound parameters for user-supplied values.
- [x] Set JSON request body size limit to 20 KB.
- [x] Add Helmet security headers and a restrictive Content Security Policy.
- [x] Apply a general API rate limit (120 requests per 15 minutes).
- [x] Apply a stricter application submission limit (5 attempts per 15 minutes).
- [x] Return consistent JSON error objects without exposing stack traces.
- [x] Serve static assets and API from the same origin to avoid unnecessary CORS exposure.
- [ ] Configure HTTPS at the production hosting provider.
- [ ] Set a persistent database volume and backups in production.
- [ ] Add CAPTCHA / abuse monitoring if public traffic warrants it.
- [ ] Add privacy notice, retention policy and access controls before collecting real applicant data.

**Production note:** The demo stores applicant personal data in SQLite. Use test data only until a privacy policy, retention controls, access controls and secure hosting are configured. Rate limits are in-memory; use a shared store such as Redis when deploying multiple server instances.
