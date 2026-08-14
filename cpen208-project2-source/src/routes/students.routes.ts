import { Router } from "express";
import bcrypt from "bcryptjs";
import { query } from "../db";
import { requireAuth } from "../auth";

const router = Router();
router.use(requireAuth);

// GET /api/students
router.get("/", async (_req, res) => {
  const result = await query(
    `SELECT student_id, student_number, first_name, last_name, email, phone, level, programme, created_at
     FROM students ORDER BY student_id`
  );
  res.json(result.rows);
});

// GET /api/students/:id
router.get("/:id", async (req, res) => {
  const result = await query(
    `SELECT student_id, student_number, first_name, last_name, email, phone, level, programme, created_at
     FROM students WHERE student_id = $1`,
    [req.params.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: "Student not found" });
  res.json(result.rows[0]);
});

// POST /api/students
router.post("/", async (req, res) => {
  try {
    const { student_number, first_name, last_name, email, phone, level, programme } = req.body;
    if (!student_number || !first_name || !last_name || !email || !level) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const password_hash = await bcrypt.hash(Math.random().toString(36).slice(2) + "Aa1!", 10);
    const result = await query(
      `INSERT INTO students (student_number, first_name, last_name, email, phone, level, programme, password_hash)
       VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7,'BSc Computer Engineering'),$8)
       RETURNING student_id, student_number, first_name, last_name, email, phone, level, programme`,
      [student_number, first_name, last_name, email, phone || null, level, programme || null, password_hash]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "A student with this email or student number already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to create student" });
  }
});

// PUT /api/students/:id
router.put("/:id", async (req, res) => {
  try {
    const { first_name, last_name, email, phone, level, programme } = req.body;
    const result = await query(
      `UPDATE students
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           level = COALESCE($5, level),
           programme = COALESCE($6, programme)
       WHERE student_id = $7
       RETURNING student_id, student_number, first_name, last_name, email, phone, level, programme`,
      [first_name, last_name, email, phone, level, programme, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "Student not found" });
    res.json(result.rows[0]);
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Email already in use" });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to update student" });
  }
});

// DELETE /api/students/:id
router.delete("/:id", async (req, res) => {
  const result = await query("DELETE FROM students WHERE student_id = $1 RETURNING student_id", [req.params.id]);
  if (result.rows.length === 0) return res.status(404).json({ error: "Student not found" });
  res.json({ deleted: true, student_id: result.rows[0].student_id });
});

export default router;
