import { useCallback, useState } from "react";
import Layout, { type Tab } from "./components/Layout";
import SettingsSheet from "./components/SettingsSheet";
import PiratePage from "./pages/Pirate";
import HomePage from "./pages/Home";
import PillagePage from "./pages/Pillage";
import SinkPage from "./pages/Sink";
import { useSettings } from "./lib/settings";

const TITLES: Record<Tab, string> = { home: "Game Status", pirate: "", pillage: "Pillage", sink: "Sink Runs" };

export default function App() {
  const settings = useSettings();
  const [tab, setTab] = useState<Tab>("pirate");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [pirateName, setPirateName] = useState(settings.pirate);
  const onName = useCallback((n: string) => setPirateName(n), []);

  const title = tab === "pirate" ? pirateName : TITLES[tab];

  return (
    <>
      <Layout title={title} tab={tab} onTab={setTab} onSettings={() => setSettingsOpen(true)}>
        {tab === "pirate" && <PiratePage onName={onName} />}
        {tab === "home" && <HomePage />}
        {tab === "pillage" && <PillagePage />}
        {tab === "sink" && <SinkPage />}
      </Layout>
      {settingsOpen && <SettingsSheet onClose={() => setSettingsOpen(false)} />}
    </>
  );
}
