/** Frame shared by the admin pages: section links beside the current page, over the site's woodland backdrop. */

import { AdminNav } from "@/components/layout/AdminNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-8">
      <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 shadow-xl sm:flex-row sm:gap-10 sm:p-8">
        <AdminNav />

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
