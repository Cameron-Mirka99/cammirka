import type { ReactNode } from "react";

/** Renders the intercepted photo viewer (`modal` slot) over the archive. */
export default function ArchiveLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
