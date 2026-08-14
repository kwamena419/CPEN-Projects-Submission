import { Router } from "express";
import { query } from "../db";
import { requireAuth } from "../auth";

const router = Router();
router.use(requireAuth);

// GET /api/enrollments
router.get("/", async (_req, res) => {
  const result = await query(
    `SELECT e.enrollment_id, e.student_id, s.first_name || ' ' || s.last_name AS student_name,
            s.student_number, e.course_id, c.course_code, c.course_title, e.academic_year, e.enrolled_on
     FROM enrollments e
     JOIN students s ON s.student_id = e.student_id
     JOIN courses c ON c.course_id = e.course_id
     ORDER BY e.enrollment_id DESC`
  );
  res.json(result.rows);
});

// POST /api/enrollments
router.post("/", async (req, res) => {
  try {
    const { student_id, course_id, academic_year } = req.body;
    if (!student_id || !course_id || !academic_year) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const result = await query(
      `INSERT INTO enrollments (student_id, course_id, academic_year)
       VALUES ($1,$2,$3) RETURNING enrollment_id, student_id, course_id, academic_year, enrolled_on`,
      [student_id, course_id, academic_year]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This student is already enrolled in this course for this year" });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to enroll student" });
  }
});

// DELETE /api/enrollments/:id
router.delete("/:id", async (req, res) => {
  const result = await query(
    "DELETE FROM enrollments WHERE enrollment_id = $1 RETURNING enrollment_id",
    [req.params.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: "Enrollment not found" });
  res.json({ deleted: true, enrollment_id: result.rows[0].enrollment_id });
});

export default router;
