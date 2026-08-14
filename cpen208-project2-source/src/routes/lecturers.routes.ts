import { Router } from "express";
import { query } from "../db";
import { requireAuth } from "../auth";

const router = Router();
router.use(requireAuth);

// GET /api/lecturers
router.get("/", async (_req, res) => {
  const result = await query(
    `SELECT lecturer_id, first_name, last_name, email, office FROM lecturers ORDER BY last_name`
  );
  res.json(result.rows);
});

// GET /api/lecturers/tas -- teaching assistants
router.get("/tas", async (_req, res) => {
  const result = await query(
    `SELECT ta_id, first_name, last_name, email, student_id FROM teaching_assistants ORDER BY last_name`
  );
  res.json(result.rows);
});

export default router;
