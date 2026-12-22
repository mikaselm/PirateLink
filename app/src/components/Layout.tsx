import type { ReactNode } from "react";

export type Tab = "home" | "pirate" | "pillage" | "sink";

const TABS: { key: Tab; label: string }[] = [
  { key: "home", label: "Home" },
  { key: "pirate", label: "Pirate" },
  { key: "pillage", label: "Pillage" },
  { key: "sink", label: "Sink" },
];

interface Props {
  title: string;
  tab: Tab;
  onTab: (t: Tab) => void;
  onSettings: () => void;
  children: ReactNode;
}

export default function Layout({ title, tab, onTab, onSettings, children }: Props) {
  return (
    <div className="app">
      <button className="gear" onClick={onSettings} aria-label="Settings" />
      <header className="header-scroll">
        <h1 onClick={onSettings} title="Change pirate">{title}</h1>
      </header>
      <main>{children}</main>
      <nav className="bottom-nav">
        {TABS.map((t) => (
          <button key={t.key} className={t.key === tab ? "active" : ""} onClick={() => onTab(t.key)}>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
