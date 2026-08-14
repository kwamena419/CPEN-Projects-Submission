import { Router } from "express";
import { query } from "../db";
import { requireAuth } from "../auth";

const router = Router();
router.use(requireAuth);

// GET /api/fees/outstanding?academic_year=2025/2026
// Wraps the get_outstanding_fees() DB function created in Project 1.
router.get("/outstanding", async (req, res) => {
  const year = (req.query.academic_year as string) || "2025/2026";
  const result = await query("SELECT get_outstanding_fees($1) AS data", [year]);
  res.json(result.rows[0].data || []);
});

// GET /api/fees
router.get("/", async (_req, res) => {
  const result = await query(
    `SELECT fp.payment_id, fp.student_id, s.first_name || ' ' || s.last_name AS student_name,
            s.student_number, fp.academic_year, fp.amount_paid, fp.payment_date, fp.payment_method
     FROM fee_payments fp
     JOIN students s ON s.student_id = fp.student_id
     ORDER BY fp.payment_date DESC, fp.payment_id DESC`
  );
  res.json(result.rows);
});

// GET /api/fees/:id
router.get("/:id", async (req, res) => {
  const result = await query(
    `SELECT fp.payment_id, fp.student_id, s.first_name || ' ' || s.last_name AS student_name,
            s.student_number, fp.academic_year, fp.amount_paid, fp.payment_date, fp.payment_method
     FROM fee_payments fp
     JOIN students s ON s.student_id = fp.student_id
     WHERE fp.payment_id = $1`,
    [req.params.id]
  );
  if (result.rows.length === 0) return res.status(404).json({ error: "Payment not found" });
  res.json(result.rows[0]);
});

// POST /api/fees
router.post("/", async (req, res) => {
  try {
    const { student_id, academic_year, amount_paid, payment_method } = req.body;
    if (!student_id || !academic_year || !amount_paid) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const result = await query(
      `INSERT INTO fee_payments (student_id, academic_year, amount_paid, payment_method)
       VALUES ($1,$2,$3,COALESCE($4,'Mobile Money'))
       RETURNING payment_id, student_id, academic_year, amount_paid, payment_date, payment_method`,
      [student_id, academic_year, amount_paid, payment_method || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to record payment" });
  }
});

// DELETE /api/fees/:id
router.delete("/:id", async (req, res) => {
  const result = await query("DELETE FROM fee_payments WHERE payment_id = $1 RETURNING payment_id", [req.params.id]);
  if (result.rows.length === 0) return res.status(404).json({ error: "Payment not found" });
  res.json({ deleted: true, payment_id: result.rows[0].payment_id });
});

export default router;
