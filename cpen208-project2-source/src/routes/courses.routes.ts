import { Router } from "express";
import { query } from "../db";
import { requireAuth } from "../auth";

const router = Router();
router.use(requireAuth);

// GET /api/courses
router.get("/", async (_req, res) => {
  const result = await query(
    `SELECT course_id, course_code, course_title, credit_hours, level, semester
     FROM courses ORDER BY course_code`
  );
  res.json(result.rows);
});

// POST /api/courses
router.post("/", async (req, res) => {
  try {
    const { course_code, course_title, credit_hours, level, semester } = req.body;
    if (!course_code || !course_title || !level || !semester) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const result = await query(
      `INSERT INTO courses (course_code, course_title, credit_hours, level, semester)
       VALUES ($1,$2,COALESCE($3,3),$4,$5)
       RETURNING course_id, course_code, course_title, credit_hours, level, semester`,
      [course_code, course_title, credit_hours || null, level, semester]
    );
    res.status(201).json(result.rows[0]);
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "A course with this code already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Failed to create course" });
  }
});

export default router;
