import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes";
import studentsRoutes from "./routes/students.routes";
import feesRoutes from "./routes/fees.routes";
import coursesRoutes from "./routes/courses.routes";
import enrollmentsRoutes from "./routes/enrollments.routes";
import lecturersRoutes from "./routes/lecturers.routes";
import courseAssignmentsRoutes from "./routes/courseAssignments.routes";
import taAssignmentsRoutes from "./routes/taAssignments.routes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "cpen208-dept-api" });
});

// Functionality 1: student personal information (+ auth for the portal)
app.use("/api/auth", authRoutes);
app.use("/api/students", studentsRoutes);

// Functionality 2: student fees payments (+ get_outstanding_fees function)
app.use("/api/fees", feesRoutes);

// Functionality 3: course enrollment
app.use("/api/courses", coursesRoutes);
app.use("/api/enrollments", enrollmentsRoutes);

// Functionality 4 & 5: lecturer-to-course and lecturer-to-TA assignment
app.use("/api/lecturers", lecturersRoutes);
app.use("/api/course-assignments", courseAssignmentsRoutes);
app.use("/api/ta-assignments", taAssignmentsRoutes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.path}` });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`CPEN 208 dept API listening on port ${PORT}`);
});

export default app;
