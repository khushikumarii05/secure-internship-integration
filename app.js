const express = require("express");
const path = require("node:path");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { validateApplication } = require("./validation");

function createApp(db) {
  const app = express();

  // Security headers: Helmet sets a safe baseline for common HTTP headers.
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
      }
    }
  }));
  app.use(express.json({ limit: "20kb" }));

  // General API protection and a stricter limit for application submissions.
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 120,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, error: { code: "RATE_LIMITED", message: "Too many requests. Please try again later." } }
  });
  const applicationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, error: { code: "APPLICATION_RATE_LIMITED", message: "Too many application attempts. Please try again in 15 minutes." } }
  });
  app.use("/api", apiLimiter);

  const publicDir = path.join(__dirname, "..", "public");
  app.use(express.static(publicDir));

  app.get("/api/health", (req, res) => {
    res.json({ success: true, data: { status: "ok" } });
  });

  // All values from query parameters are bound, never concatenated into SQL.
  app.get("/api/internships", (req, res) => {
    const { domain, search } = req.query;
    const conditions = ["status = ?"];
    const params = ["open"];
    if (typeof domain === "string" && domain.trim()) {
      conditions.push("LOWER(domain) = LOWER(?)");
      params.push(domain.trim());
    }
    if (typeof search === "string" && search.trim()) {
      const term = `%${search.trim().slice(0, 80)}%`;
      conditions.push("(title LIKE ? OR company LIKE ? OR description LIKE ?)");
      params.push(term, term, term);
    }
    const sql = `SELECT id,title,company,domain,location,duration,stipend,description,status
                 FROM internships WHERE ${conditions.join(" AND ")} ORDER BY id`;
    const data = db.prepare(sql).all(...params);
    res.json({ success: true, data, meta: { total: data.length } });
  });

  app.get("/api/internships/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, error: { code: "INVALID_ID", message: "ID must be a positive integer." } });
    }
    const item = db.prepare("SELECT id,title,company,domain,location,duration,stipend,description,status FROM internships WHERE id = ?").get(id);
    if (!item) return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Internship not found." } });
    res.json({ success: true, data: item });
  });

  app.post("/api/applications", applicationLimiter, (req, res) => {
    const result = validateApplication(req.body);
    if (!result.valid) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Please correct the highlighted fields.", details: result.errors }
      });
    }

    const internship = db.prepare("SELECT id,status FROM internships WHERE id = ?").get(result.value.internshipId);
    if (!internship || internship.status !== "open") {
      return res.status(404).json({ success: false, error: { code: "INTERNSHIP_UNAVAILABLE", message: "This internship is no longer available." } });
    }

    // Prepared statement prevents user input from changing SQL structure.
    const insert = db.prepare(`
      INSERT INTO applications (internship_id,full_name,email,phone,education,cover_note)
      VALUES (@internshipId,@fullName,@email,@phone,@education,@coverNote)
    `);
    const created = insert.run(result.value);
    return res.status(201).json({
      success: true,
      data: { applicationId: Number(created.lastInsertRowid), message: "Application received successfully." }
    });
  });

  app.use("/api", (req, res) => res.status(404).json({
    success: false, error: { code: "ROUTE_NOT_FOUND", message: "API route not found." }
  }));

  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ success: false, error: { code: "INVALID_JSON", message: "Request body must contain valid JSON." } });
    }
    console.error(err);
    return res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } });
  });

  return app;
}

module.exports = { createApp };
