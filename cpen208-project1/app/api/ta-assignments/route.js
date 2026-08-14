import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    `SELECT lta.assignment_id, lta.lecturer_id, l.first_name || ' ' || l.last_name AS lecturer_name,
            lta.ta_id, t.first_name || ' ' || t.last_name AS ta_name,
            lta.course_id, c.course_code, c.course_title, lta.academic_year
     FROM dept.lecturer_ta_assignments lta
     JOIN dept.lecturers l ON l.lecturer_id = lta.lecturer_id
     JOIN dept.teaching_assistants t ON t.ta_id = lta.ta_id
     JOIN dept.courses c ON c.course_id = lta.course_id
     ORDER BY lta.assignment_id DESC`
  );
  return NextResponse.json(result.rows);
}

export async function POST(req) {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { lecturer_id, ta_id, course_id, academic_year } = await req.json();
    if (!lecturer_id || !ta_id || !course_id || !academic_year) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const result = await query(
      `INSERT INTO dept.lecturer_ta_assignments (lecturer_id, ta_id, course_id, academic_year)
       VALUES ($1,$2,$3,$4) RETURNING assignment_id`,
      [lecturer_id, ta_id, course_id, academic_year]
    );
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (err) {
    if (err.code === "23505") {
      return NextResponse.json({ error: "This TA assignment already exists" }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to create TA assignment" }, { status: 500 });
  }
}
