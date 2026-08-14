"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddEnrollmentForm({ students, courses }) {
  const router = useRouter();
  const [form, setForm] = useState({
    student_id: students[0]?.student_id || "",
    course_id: courses[0]?.course_id || "",
    academic_year: "2025/2026",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to enroll student");
        return;
      }
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error-msg">{error}</div>}
      <div className="form-row">
        <div className="field">
          <label>Student</label>
          <select value={form.student_id} onChange={(e) => update("student_id", e.target.value)}>
            {students.map((s) => (
              <option key={s.student_id} value={s.student_id}>
                {s.first_name} {s.last_name} ({s.student_number})
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Course</label>
          <select value={form.course_id} onChange={(e) => update("course_id", e.target.value)}>
            {courses.map((c) => (
              <option key={c.course_id} value={c.course_id}>
                {c.course_code} — {c.course_title}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Academic year</label>
          <input value={form.academic_year} onChange={(e) => update("academic_year", e.target.value)} />
        </div>
        <div className="field" style={{ alignSelf: "end" }}>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Enrolling..." : "Enroll"}
          </button>
        </div>
      </div>
    </form>
  );
}
