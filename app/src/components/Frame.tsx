// Scroll banners and bordered panels from the Replit look.
import type { ReactNode } from "react";

export function Banner({ title }: { title: string }) {
  return (
    <div className="banner">
      <h2>{title}</h2>
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`panel ${className}`}>{children}</div>;
}

/** Green dot when the data is fresh, red once it is older than 30 minutes. */
export function DataAge({ at, staleAfterMin = 30 }: { at: string | number | null; staleAfterMin?: number }) {
  if (!at) return null;
  const when = typeof at === "number" ? at * 1000 : Date.parse(at);
  const mins = Math.max(0, Math.round((Date.now() - when) / 60000));
  const label =
    mins < 1 ? "Updated just now"
    : mins < 60 ? `Updated ${mins}m ago`
    : mins < 48 * 60 ? `Updated ${Math.round(mins / 60)}h ago`
    : `Updated ${Math.round(mins / 1440)} days ago`;
  return (
    <span className={`data-age ${mins > staleAfterMin ? "stale" : "fresh"}`}>
      <span className="dot" />
      {label}
    </span>
  );
}
