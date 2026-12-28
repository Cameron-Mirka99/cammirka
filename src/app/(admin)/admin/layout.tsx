"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPublicPhotos } from "@/lib/api/photos";
import { AdminNav } from "@/components/layout/AdminNav";
import { Skeleton } from "@/components/ui/Skeleton";

function useBackgroundPhoto() {
  return useQuery({
    queryKey: ["admin-background"],
    queryFn: async () => (await fetchPublicPhotos({ limit: 1 })).photos[0] ?? null,
    staleTime: 10 * 60_000,
  });
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: background } = useBackgroundPhoto();
  const [backgroundLoaded, setBackgroundLoaded] = useState(false);

  return (
    <div className="relative min-h-screen">
      {background && !backgroundLoaded && <Skeleton className="fixed inset-0" />}
      {background && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={background.url}
          alt=""
          onLoad={() => setBackgroundLoaded(true)}
          className={`fixed inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            backgroundLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      <div className="fixed inset-0 bg-black/50" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-28 sm:px-8">
        <div className="flex flex-col gap-6 rounded-xl border border-border bg-surface p-6 shadow-xl sm:flex-row sm:gap-10 sm:p-8">
          <AdminNav />

          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
