/** Shared layout pieces for the maintenance job cards. */
import type { ReactNode } from "react";

/** Bordered section with a job title and explanation. */
export function MaintenanceCard(props: { title: string; description: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border p-5">
      <h2 className="text-sm font-medium">{props.title}</h2>
      <p className="mt-1 text-sm text-muted">{props.description}</p>
      {props.children}
    </section>
  );
}

/** Primary button that starts a job; shows `busyLabel` while it runs. */
export function RunButton(props: { onClick: () => void; busy: boolean; label: string; busyLabel: string }) {
  return (
    <button
      onClick={props.onClick}
      disabled={props.busy}
      className="mt-4 rounded-full bg-accent px-5 py-1.5 text-sm text-white disabled:opacity-50"
    >
      {props.busy ? props.busyLabel : props.label}
    </button>
  );
}
