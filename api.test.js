const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createDatabase } = require("../src/db");
const { createApp } = require("../src/app");

let db;
let app;

test.before(() => {
  db = createDatabase(":memory:");
  app = createApp(db);
});
test.after(() => db.close());

test("GET /api/health reports healthy", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.data.status, "ok");
});

test("GET /api/internships returns seeded opportunities", async () => {
  const res = await request(app).get("/api/internships");
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.ok(res.body.data.length >= 1);
});

test("domain filter returns matching records", async () => {
  const res = await request(app).get("/api/internships?domain=Technology");
  assert.equal(res.status, 200);
  assert.ok(res.body.data.every(item => item.domain === "Technology"));
});

test("application endpoint rejects invalid input on server", async () => {
  const res = await request(app).post("/api/applications").send({ email: "bad" });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, "VALIDATION_ERROR");
});

test("application endpoint accepts a valid application", async () => {
  const res = await request(app).post("/api/applications").send({
    internshipId: 1,
    fullName: "Aarav Student",
    email: "aarav@example.com",
    phone: "+91 9876543210",
    education: "B.Tech Computer Science",
    coverNote: "I am interested in learning through practical product work."
  });
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.ok(res.body.data.applicationId > 0);
});

test("application for unknown internship is rejected", async () => {
  const res = await request(app).post("/api/applications").send({
    internshipId: 99999,
    fullName: "Aarav Student",
    email: "aarav@example.com",
    phone: "+91 9876543210",
    education: "B.Tech Computer Science",
    coverNote: "I am interested in learning through practical product work."
  });
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, "INTERNSHIP_UNAVAILABLE");
});

test("security headers are present", async () => {
  const res = await request(app).get("/api/health");
  assert.ok(res.headers["x-content-type-options"]);
  assert.ok(res.headers["x-frame-options"]);
});
