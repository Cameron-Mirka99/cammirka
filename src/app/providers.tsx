"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/lib/theme/ThemeProvider";
import { QueryProvider } from "@/lib/query/QueryProvider";
import { AuthProvider } from "@/lib/auth/AuthProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    // reducedMotion="user": honors the OS setting for every motion component
    // (transform/layout animations are skipped, opacity still fades).
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
