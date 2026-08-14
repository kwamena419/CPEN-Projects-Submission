import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    `SELECT lca.assignment_id, lca.lecturer_id, l.first_name || ' ' || l.last_name AS lecturer_name,
            lca.course_id, c.course_code, c.course_title, lca.academic_year
     FROM dept.lecturer_course_assignments lca
     JOIN dept.lecturers l ON l.lecturer_id = lca.lecturer_id
     JOIN dept.courses c ON c.course_id = lca.course_id
     ORDER BY lca.assignment_id DESC`
  );
  return NextResponse.json(result.rows);
}

export async function POST(req) {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { lecturer_id, course_id, academic_year } = await req.json();
    if (!lecturer_id || !course_id || !academic_year) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const result = await query(
      `INSERT INTO dept.lecturer_course_assignments (lecturer_id, course_id, academic_year)
       VALUES ($1,$2,$3) RETURNING assignment_id`,
      [lecturer_id, course_id, academic_year]
    );
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (err) {
    if (err.code === "23505") {
      return NextResponse.json({ error: "This lecturer is already assigned to this course for this year" }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}
