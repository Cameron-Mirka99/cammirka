import type { CameraInfo } from "@/lib/api/types";
import { cameraSections } from "./cameraText";

/** Camera settings as grouped label/value lists. Renders nothing if unknown. */
export function CameraDetails({ info }: { info?: CameraInfo }) {
  return cameraSections(info).map((section) => (
    <section key={section.title}>
      <h2 className="text-xs uppercase tracking-[0.2em] text-white/50">{section.title}</h2>
      <dl className="mt-2 divide-y divide-white/10 border-y border-white/10">
        {section.rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 py-2 text-sm">
            <dt className="shrink-0 text-white/60">{row.label}</dt>
            <dd className="text-right text-white">{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  ));
}
