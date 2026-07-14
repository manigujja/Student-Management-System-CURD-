const express = require("express");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const dbPath = path.join(__dirname, "database", "students.db");

// Middleware lets Express read JSON data sent from the frontend form.
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Connect to SQLite. The students.db file is created automatically if it does not exist.
const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error("Database connection failed:", error.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// Create the students table once when the server starts.
db.run(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    registrationNumber TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    course TEXT NOT NULL,
    phone TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[0-9]{10,15}$/.test(phone);
}

function validateStudent(student) {
  const { name, registrationNumber, email, course, phone } = student;

  if (!name || !registrationNumber || !email || !course || !phone) {
    return "All fields are required.";
  }

  if (!isValidEmail(email)) {
    return "Please enter a valid email address.";
  }

  if (!isValidPhone(phone)) {
    return "Phone number must contain 10 to 15 digits only.";
  }

  return null;
}

// CREATE: Add a new student.
app.post("/api/students", (req, res) => {
  const validationError = validateStudent(req.body);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const { name, registrationNumber, email, course, phone } = req.body;
  const sql = `
    INSERT INTO students (name, registrationNumber, email, course, phone)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(sql, [name.trim(), registrationNumber.trim(), email.trim(), course.trim(), phone.trim()], function (error) {
    if (error) {
      if (error.message.includes("UNIQUE")) {
        return res.status(409).json({ message: "Registration number already exists." });
      }

      return res.status(500).json({ message: "Failed to add student." });
    }

    res.status(201).json({
      message: "Student added successfully.",
      student: { id: this.lastID, name, registrationNumber, email, course, phone }
    });
  });
});

// READ: Get all students.
app.get("/api/students", (req, res) => {
  db.all("SELECT * FROM students ORDER BY id DESC", [], (error, rows) => {
    if (error) {
      return res.status(500).json({ message: "Failed to load students." });
    }

    res.json(rows);
  });
});

// UPDATE: Edit an existing student.
app.put("/api/students/:id", (req, res) => {
  const validationError = validateStudent(req.body);

  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const { id } = req.params;
  const { name, registrationNumber, email, course, phone } = req.body;
  const sql = `
    UPDATE students
    SET name = ?, registrationNumber = ?, email = ?, course = ?, phone = ?
    WHERE id = ?
  `;

  db.run(sql, [name.trim(), registrationNumber.trim(), email.trim(), course.trim(), phone.trim(), id], function (error) {
    if (error) {
      if (error.message.includes("UNIQUE")) {
        return res.status(409).json({ message: "Registration number already exists." });
      }

      return res.status(500).json({ message: "Failed to update student." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.json({ message: "Student updated successfully." });
  });
});

// DELETE: Remove a student.
app.delete("/api/students/:id", (req, res) => {
  db.run("DELETE FROM students WHERE id = ?", [req.params.id], function (error) {
    if (error) {
      return res.status(500).json({ message: "Failed to delete student." });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: "Student not found." });
    }

    res.json({ message: "Student deleted successfully." });
  });
});

app.listen(PORT, () => {
  console.log(`Student Management System is running at http://localhost:${PORT}`);
});
