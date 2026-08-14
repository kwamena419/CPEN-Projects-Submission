import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const result = await query(
    `SELECT student_id, student_number, first_name, last_name, email, phone, level, programme, created_at
     FROM dept.students ORDER BY student_id`
  );
  return NextResponse.json(result.rows);
}

export async function POST(req) {
  if (!getSession()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const { student_number, first_name, last_name, email, phone, level, programme } = body;
    if (!student_number || !first_name || !last_name || !email || !level) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    const password_hash = await bcrypt.hash(Math.random().toString(36).slice(2) + "Aa1!", 10);
    const result = await query(
      `INSERT INTO dept.students (student_number, first_name, last_name, email, phone, level, programme, password_hash)
       VALUES ($1,$2,$3,$4,$5,$6,COALESCE($7,'BSc Computer Engineering'),$8)
       RETURNING student_id, student_number, first_name, last_name, email, phone, level, programme`,
      [student_number, first_name, last_name, email, phone || null, level, programme || null, password_hash]
    );
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (err) {
    if (err.code === "23505") {
      return NextResponse.json({ error: "A student with this email or student number already exists" }, { status: 409 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to create student" }, { status: 500 });
  }
}
