import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import SidebarNav from "./SidebarNav";

export default function DashboardLayout({ children }) {
  const session = getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <h2>CPEN Dept Portal</h2>
        <div className="subtitle">{session.name}</div>
        <SidebarNav />
        <a href="/logout" className="btn btn-secondary logout-form" style={{ display: "block", textAlign: "center" }}>
          Log out
        </a>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
