import { Router } from "express";
import { query } from "../db";
import { requireAuth } from "../auth";

const router = Router();
router.use(requireAuth);

// GET /api/ta-assignments
router.get("/", async (_req, res) => {
  const result = await query(
    `SELECT lta.assignment_id, lta.lecturer_id, l.first_name || ' ' || l.last_name AS lecturer_name,
            lta.ta_id, t.first_name || ' ' || t.last_name AS ta_name,
            lta.course_id, c.course_code, c.course_title, lta.academic_year
     FROM lecturer_ta_assignments lta
     JOIN lecturers l ON l.lecturer_id = lta.lecturer_id
     JOIN teaching_assistants t ON t.ta_id = lta.ta_id
     JOIN courses c ON c.course_id = lta.course_id
     ORDER BY lta.assignment_id DESC`
  );
  res.json(result.rows);
});

// POST /api/ta-assignments
router.post("/", async (req, res) => {
  try {
    const { lecturer_id, ta_id, course_id, academic_year } = req.body;
    if (!lecturer_id || !ta_id || !course_id || !academic_year) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const result = await query(
      `INSERT INTO lecturer_ta_assignments (lecturer_id, ta_id, course_id, academic_year)
       VALUES ($1,$2,$3,$4) RETURNING assignment_id, lecturer_id, ta_id, course_id, academic_year`,
      [lecturer_id, ta_id, course_id, academic_year]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This TA assignment already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to create TA assignment" });
  }
});

// DELETE /api/ta-assignments/:id
router.delete("/:id", async (req, res) => {
  const result = await query(
    "DELETE FROM lecturer_ta_assignments WHERE assignment_id = $1 RETURNING assignment_id",
    [req.params.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: "Assignment not found" });
  res.json({ deleted: true, assignment_id: result.rows[0].assignment_id });
});

export default router;
