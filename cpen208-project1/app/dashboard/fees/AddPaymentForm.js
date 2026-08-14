"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddPaymentForm({ students }) {
  const router = useRouter();
  const [form, setForm] = useState({
    student_id: students[0]?.student_id || "",
    academic_year: "2025/2026",
    amount_paid: "",
    payment_method: "Mobile Money",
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
      const res = await fetch("/api/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to record payment");
        return;
      }
      setForm((f) => ({ ...f, amount_paid: "" }));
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
          <label>Academic year</label>
          <input value={form.academic_year} onChange={(e) => update("academic_year", e.target.value)} />
        </div>
        <div className="field">
          <label>Amount paid (GH₵)</label>
          <input type="number" min="0" step="0.01" required value={form.amount_paid} onChange={(e) => update("amount_paid", e.target.value)} />
        </div>
        <div className="field">
          <label>Method</label>
          <select value={form.payment_method} onChange={(e) => update("payment_method", e.target.value)}>
            <option>Mobile Money</option>
            <option>Bank Transfer</option>
            <option>Cash</option>
          </select>
        </div>
        <div className="field" style={{ alignSelf: "end" }}>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Record payment"}
          </button>
        </div>
      </div>
    </form>
  );
}
