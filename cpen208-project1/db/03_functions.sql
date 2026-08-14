\c cpen_dept_db
SET search_path TO dept, public;

-- ============================================================
-- get_outstanding_fees()
-- Returns a JSON array, one object per student, with the fee
-- due for their level/academic year, total paid, and the
-- outstanding balance.
-- ============================================================
CREATE OR REPLACE FUNCTION get_outstanding_fees(p_academic_year VARCHAR DEFAULT '2025/2026')
RETURNS JSON
SET search_path = dept, public
AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_agg(row_to_json(t))
    INTO result
    FROM (
        SELECT
            s.student_id,
            s.student_number,
            s.first_name || ' ' || s.last_name AS full_name,
            s.level,
            p_academic_year AS academic_year,
            fs.amount_due,
            COALESCE(SUM(fp.amount_paid), 0) AS amount_paid,
            fs.amount_due - COALESCE(SUM(fp.amount_paid), 0) AS outstanding_balance
        FROM students s
        JOIN fee_structure fs
            ON fs.level = s.level AND fs.academic_year = p_academic_year
        LEFT JOIN fee_payments fp
            ON fp.student_id = s.student_id AND fp.academic_year = p_academic_year
        GROUP BY s.student_id, s.student_number, s.first_name, s.last_name, s.level, fs.amount_due
        ORDER BY s.student_id
    ) t;

    RETURN COALESCE(result, '[]'::json);
END;
$$ LANGUAGE plpgsql;

-- Example call:
-- SELECT get_outstanding_fees('2025/2026');
