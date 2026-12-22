import { useCallback, useState } from "react";
import Layout, { type Tab } from "./components/Layout";
import SettingsSheet from "./components/SettingsSheet";
import PiratePage from "./pages/Pirate";
import HomePage from "./pages/Home";
import PillagePage from "./pages/Pillage";
import { Banner, Panel } from "./components/Frame";
import { useSettings } from "./lib/settings";

const TITLES: Record<Tab, string> = { home: "Game Status", pirate: "", pillage: "Pillage", sink: "Sink Runs" };

function ComingSoon({ what }: { what: string }) {
  return (
    <div className="page">
      <Banner title={what} />
      <Panel><p className="center">This screen is next in the rebuild.</p></Panel>
    </div>
  );
}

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
        {tab === "sink" && <ComingSoon what="Sink Calc" />}
      </Layout>
      {settingsOpen && <SettingsSheet onClose={() => setSettingsOpen(false)} />}
    </>
  );
}
