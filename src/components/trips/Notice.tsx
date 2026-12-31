/** A line shown in place of a trip page's content while there is nothing to show. */

export function Notice({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-40 text-center text-sm text-muted">{children}</p>;
}
