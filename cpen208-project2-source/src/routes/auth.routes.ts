import { Router } from "express";
import bcrypt from "bcryptjs";
import { query } from "../db";
import { signToken } from "../auth";

const router = Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { student_number, first_name, last_name, email, phone, level, password } = req.body;

    if (!student_number || !first_name || !last_name || !email || !level || !password) {
      return res.status(400).json({ error: "All required fields must be filled" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const existing = await query(
      "SELECT student_id FROM students WHERE email = $1 OR student_number = $2",
      [email, student_number]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "An account with this email or student number already exists" });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await query(
      `INSERT INTO students (student_number, first_name, last_name, email, phone, level, password_hash)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING student_id, first_name, last_name, email, level`,
      [student_number, first_name, last_name, email, phone || null, level, password_hash]
    );

    const student = result.rows[0];
    const token = signToken({
      student_id: student.student_id,
      email: student.email,
      name: `${student.first_name} ${student.last_name}`,
    });

    res.status(201).json({ token, student });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Registration failed" });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const result = await query(
      "SELECT student_id, first_name, last_name, email, password_hash FROM students WHERE email = $1",
      [email]
    );
    const student = result.rows[0];
    if (!student) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, student.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = signToken({
      student_id: student.student_id,
      email: student.email,
      name: `${student.first_name} ${student.last_name}`,
    });

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Login failed" });
  }
});

export default router;
