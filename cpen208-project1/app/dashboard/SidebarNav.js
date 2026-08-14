"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/students", label: "1. Student information" },
  { href: "/dashboard/fees", label: "2. Fees payments" },
  { href: "/dashboard/enrollment", label: "3. Course enrollment" },
  { href: "/dashboard/course-assignment", label: "4. Lecturer to course" },
  { href: "/dashboard/ta-assignment", label: "5. Lecturer to TA" },
];

export default function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav>
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={pathname === link.href ? "active" : ""}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
