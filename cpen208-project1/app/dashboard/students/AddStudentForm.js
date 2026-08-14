"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const empty = {
  student_number: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  level: "100",
  programme: "BSc Computer Engineering",
};

export default function AddStudentForm() {
  const router = useRouter();
  const [form, setForm] = useState(empty);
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
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to add student");
        return;
      }
      setForm(empty);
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
          <label>Student no.</label>
          <input required value={form.student_number} onChange={(e) => update("student_number", e.target.value)} />
        </div>
        <div className="field">
          <label>First name</label>
          <input required value={form.first_name} onChange={(e) => update("first_name", e.target.value)} />
        </div>
        <div className="field">
          <label>Last name</label>
          <input required value={form.last_name} onChange={(e) => update("last_name", e.target.value)} />
        </div>
      </div>
      <div className="form-row" style={{ marginTop: 12 }}>
        <div className="field">
          <label>Email</label>
          <input type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} />
        </div>
        <div className="field">
          <label>Phone</label>
          <input value={form.phone} onChange={(e) => update("phone", e.target.value)} />
        </div>
        <div className="field">
          <label>Level</label>
          <select value={form.level} onChange={(e) => update("level", e.target.value)}>
            <option value="100">100</option>
            <option value="200">200</option>
            <option value="300">300</option>
            <option value="400">400</option>
          </select>
        </div>
        <div className="field" style={{ alignSelf: "end" }}>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add student"}
          </button>
        </div>
      </div>
    </form>
  );
}
