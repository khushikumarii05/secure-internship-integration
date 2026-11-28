const Database = require("better-sqlite3");
const path = require("node:path");
const fs = require("node:fs");

function createDatabase(filename = process.env.DB_FILE || path.join(__dirname, "..", "data", "internships.sqlite")) {
  if (filename !== ":memory:") fs.mkdirSync(path.dirname(filename), { recursive: true });
  const db = new Database(filename);
  db.pragma("foreign_keys = ON");
  db.pragma("journal_mode = WAL");

  db.exec(`
    CREATE TABLE IF NOT EXISTS internships (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      company TEXT NOT NULL,
      domain TEXT NOT NULL,
      location TEXT NOT NULL,
      duration TEXT NOT NULL,
      stipend REAL NOT NULL CHECK(stipend >= 0),
      description TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed'))
    );
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      internship_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      education TEXT NOT NULL,
      cover_note TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (internship_id) REFERENCES internships(id)
    );
    CREATE INDEX IF NOT EXISTS idx_internships_domain ON internships(domain);
    CREATE INDEX IF NOT EXISTS idx_applications_internship ON applications(internship_id);
  `);

  const count = db.prepare("SELECT COUNT(*) AS count FROM internships").get().count;
  if (count === 0) {
    const insert = db.prepare(`
      INSERT INTO internships (id,title,company,domain,location,duration,stipend,description,status)
      VALUES (@id,@title,@company,@domain,@location,@duration,@stipend,@description,@status)
    `);
    const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "seed.json"), "utf8"));
    const transaction = db.transaction(rows => rows.forEach(row => insert.run(row)));
    transaction(seed);
  }
  return db;
}

module.exports = { createDatabase };
