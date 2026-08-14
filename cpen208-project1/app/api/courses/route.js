import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    `SELECT course_id, course_code, course_title, credit_hours, level, semester
     FROM dept.courses ORDER BY course_code`
  );
  return NextResponse.json(result.rows);
}
