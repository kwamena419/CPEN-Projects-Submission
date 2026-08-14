import { Router } from "express";
import { query } from "../db";
import { requireAuth } from "../auth";

const router = Router();
router.use(requireAuth);

// GET /api/course-assignments
router.get("/", async (_req, res) => {
  const result = await query(
    `SELECT lca.assignment_id, lca.lecturer_id, l.first_name || ' ' || l.last_name AS lecturer_name,
            lca.course_id, c.course_code, c.course_title, lca.academic_year
     FROM lecturer_course_assignments lca
     JOIN lecturers l ON l.lecturer_id = lca.lecturer_id
     JOIN courses c ON c.course_id = lca.course_id
     ORDER BY lca.assignment_id DESC`
  );
  res.json(result.rows);
});

// POST /api/course-assignments
router.post("/", async (req, res) => {
  try {
    const { lecturer_id, course_id, academic_year } = req.body;
    if (!lecturer_id || !course_id || !academic_year) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const result = await query(
      `INSERT INTO lecturer_course_assignments (lecturer_id, course_id, academic_year)
       VALUES ($1,$2,$3) RETURNING assignment_id, lecturer_id, course_id, academic_year`,
      [lecturer_id, course_id, academic_year]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "This lecturer is already assigned to this course for this year" });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to create assignment" });
  }
});

// DELETE /api/course-assignments/:id
router.delete("/:id", async (req, res) => {
  const result = await query(
    "DELETE FROM lecturer_course_assignments WHERE assignment_id = $1 RETURNING assignment_id",
    [req.params.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: "Assignment not found" });
  res.json({ deleted: true, assignment_id: result.rows[0].assignment_id });
});

export default router;
