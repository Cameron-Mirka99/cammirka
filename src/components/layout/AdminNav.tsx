"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { countJobsNeedingAttention, useMaintenanceStatus } from "@/lib/query/useMaintenanceStatus";

const sections = [
  { href: "/admin/archive", label: "Archive" },
  { href: "/admin", label: "Folders" },
  { href: "/admin/upload", label: "Upload" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/tags", label: "Tags" },
  { href: "/admin/trips", label: "Trips" },
  { href: "/admin/maintenance", label: "Maintenance" },
];

/** Folder detail pages live under /admin/folders, so they highlight "Folders". */
function isActive(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin" || pathname.startsWith("/admin/folders");
  }
  return pathname.startsWith(href);
}

/** Count of maintenance jobs with work waiting; hidden when there are none. */
function MaintenanceBadge() {
  const { data } = useMaintenanceStatus();
  const count = countJobsNeedingAttention(data);
  if (count === 0) return null;
  return (
    <span className="ml-2 inline-flex min-w-5 justify-center rounded-full bg-amber-500 px-1.5 text-xs text-black">
      {count}
      <span className="sr-only"> jobs need attention</span>
    </span>
  );
}

/**
 * Admin section links: a wrapping row of tabs on phones (so every section
 * stays visible without scrolling sideways), a sticky sidebar from `sm` up.
 */
export function AdminNav() {
  const pathname = usePathname();

  return (
    <aside className="shrink-0 sm:w-44">
      <nav aria-label="Admin sections" className="flex flex-wrap gap-1 sm:sticky sm:top-28 sm:flex-col">
        {sections.map((s) => {
          const active = isActive(pathname, s.href);
          return (
            <Link
              key={s.href}
              href={s.href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "rounded-md px-3 py-2 text-sm transition-colors",
                active ? "bg-background text-foreground" : "text-muted hover:bg-background"
              )}
            >
              {s.label}
              {s.href === "/admin/maintenance" && <MaintenanceBadge />}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
