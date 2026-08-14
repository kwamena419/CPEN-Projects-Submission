"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddTAAssignmentForm({ lecturers, tas, courses }) {
  const router = useRouter();
  const [form, setForm] = useState({
    lecturer_id: lecturers[0]?.lecturer_id || "",
    ta_id: tas[0]?.ta_id || "",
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
      const res = await fetch("/api/ta-assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create TA assignment");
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
          <label>Lecturer</label>
          <select value={form.lecturer_id} onChange={(e) => update("lecturer_id", e.target.value)}>
            {lecturers.map((l) => (
              <option key={l.lecturer_id} value={l.lecturer_id}>
                {l.first_name} {l.last_name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Teaching assistant</label>
          <select value={form.ta_id} onChange={(e) => update("ta_id", e.target.value)}>
            {tas.map((t) => (
              <option key={t.ta_id} value={t.ta_id}>
                {t.first_name} {t.last_name}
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
            {loading ? "Saving..." : "Assign"}
          </button>
        </div>
      </div>
    </form>
  );
}
