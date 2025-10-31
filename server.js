const express = require("express");
const multer = require("multer");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");

const app = express();
const PORT = 3000;

if (!fs.existsSync("database.db")) {
  fs.writeFileSync("database.db", "");
}

const db = new sqlite3.Database("database.db");

db.run(`CREATE TABLE IF NOT EXISTS costumes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  costume TEXT,
  filename TEXT
)`);

const upload = multer({ dest: "uploads/" });

app.use(express.static("public"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use(express.urlencoded({ extended: true }));

app.post("/upload", upload.single("photo"), (req, res) => {
  const { name, costume } = req.body;
  const filename = req.file.filename;

  db.run(
    "INSERT INTO costumes (name, costume, filename) VALUES (?, ?, ?)",
    [name, costume, filename],
    (err) => {
      if (err) return res.status(500).send("DB error");
      res.redirect("/");
    }
  );
});

app.get("/photos", (req, res) => {
  db.all("SELECT * FROM costumes ORDER BY id DESC", (err, rows) => {
    if (err) return res.status(500).json({ error: "DB error" });
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
