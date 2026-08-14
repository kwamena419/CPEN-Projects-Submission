import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [lecturers, tas] = await Promise.all([
    query(`SELECT lecturer_id, first_name || ' ' || last_name AS name, email, office FROM dept.lecturers ORDER BY last_name`),
    query(`SELECT ta_id, first_name || ' ' || last_name AS name, email FROM dept.teaching_assistants ORDER BY last_name`),
  ]);
  return NextResponse.json({ lecturers: lecturers.rows, teaching_assistants: tas.rows });
}
