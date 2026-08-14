import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { signToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req) {
  try {
    const body = await req.json();
    const { student_number, first_name, last_name, email, phone, level, password } = body;

    if (!student_number || !first_name || !last_name || !email || !level || !password) {
      return NextResponse.json({ error: "All required fields must be filled" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    const existing = await query(
      "SELECT student_id FROM dept.students WHERE email = $1 OR student_number = $2",
      [email, student_number]
    );
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: "An account with this email or student number already exists" }, { status: 409 });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO dept.students (student_number, first_name, last_name, email, phone, level, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING student_id, first_name, last_name, email, level`,
      [student_number, first_name, last_name, email, phone || null, level, password_hash]
    );

    const student = result.rows[0];
    const token = signToken({ student_id: student.student_id, email: student.email, name: `${student.first_name} ${student.last_name}` });

    const response = NextResponse.json({ student });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
