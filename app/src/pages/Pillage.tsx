import { useMemo, useState } from "react";
import { findShip } from "@shared/ships";
import { DEFAULT_VOYAGE, lpTable, neighbours, planVoyage, type Drink, type Leg } from "@shared/voyage";
import { Banner, Panel } from "../components/Frame";
import ShipPicker from "../components/ShipPicker";
import { fetchOceanMap } from "../lib/api";
import { useSettings } from "../lib/settings";
import { useAsync } from "../lib/useAsync";
import Legs from "./pillage/Legs";
import Prices from "./pillage/Prices";
import Results from "./pillage/Results";
import PriceAge from "../components/PriceAge";
import { findOcean } from "@shared/oceans";

function useStored<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      return initial;
    }
  });
  const set = (next: T) => {
    setV(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage full or blocked */ }
  };
  return [v, set] as const;
}

export default function PillagePage() {
  const { ocean } = useSettings();
  const map = useAsync(() => fetchOceanMap(ocean), [ocean]);
  const [shipKey, setShipKey] = useState("sloop");
  const [legs, setLegs] = useState<Leg[]>([{ from: "", to: "" }]);
  const [drink, setDrink] = useState<Drink>("Fine rum");
  const [cfg, setCfg] = useStored("piratelink.voyage", DEFAULT_VOYAGE);

  const ship = findShip(shipKey);
  const lp = useMemo(() => lpTable(map.data?.routes ?? []), [map.data]);
  const next = useMemo(() => neighbours(map.data?.routes ?? []), [map.data]);
  const islands = useMemo(() => (map.data?.islands ?? []).map((i) => i.name).filter((n) => next[n]), [map.data, next]);
  const done = legs.filter((l) => l.from && l.to);
  const newest = (map.data?.islands ?? []).reduce<number | null>((m, i) => (i.updated && (!m || i.updated > m) ? i.updated : m), null);
  const result = done.length ? planVoyage(ship, done, lp, cfg) : null;
  const wantSwab = Math.floor((cfg.swabbiePercent / 100) * ship.maxSwabbies);
  const wantMerc = Math.floor((cfg.mercPercent / 100) * ship.maxMercs);

  return (
    <div className="page">
      <Banner title="Voyage" />
      <Panel>
        {map.data && !map.data.offline && <PriceAge label={`Newest Yarrg prices on ${findOcean(ocean)?.name ?? ocean}`} seconds={newest} />}
        <h3 className="group-title">Ship</h3>
        <ShipPicker value={shipKey} onChange={setShipKey} />
        <p className="center ship-chosen">{ship.name} · up to {ship.crew} aboard · {ship.gunSize} guns</p>

        <div className="sliders">
          <label>
            <span>Swabbies {cfg.swabbiePercent}% <small>({wantSwab} of {ship.maxSwabbies})</small></span>
            <input type="range" min={0} max={100} value={cfg.swabbiePercent} onChange={(e) => setCfg({ ...cfg, swabbiePercent: +e.target.value })} />
          </label>
          <label>
            <span>Mercenaries {cfg.mercPercent}% <small>({wantMerc} of {ship.maxMercs})</small></span>
            <input type="range" min={0} max={100} className="merc" value={cfg.mercPercent} onChange={(e) => setCfg({ ...cfg, mercPercent: +e.target.value })} />
          </label>
        </div>

        <h3 className="group-title">Route</h3>
        {map.loading && <p className="center small">Loading islands…</p>}
        {map.error && <p className="center error">{map.error}</p>}
        {map.data && (
          <>
            {map.data.offline && <p className="center small">Yarrg couldn't be reached, so this uses the islands saved in the app.</p>}
            <Legs legs={legs} islands={islands} next={next} lp={lp} onChange={setLegs} />
          </>
        )}

        <details className="battle-settings">
          <summary>Battle settings</summary>
          <label>Minutes per battle <input className="doodle-input" type="number" min={1} value={cfg.minutesPerBattle} onChange={(e) => setCfg({ ...cfg, minutesPerBattle: +e.target.value || 1 })} /></label>
          <label>Cannonballs per battle <input className="doodle-input" type="number" min={0} value={cfg.ballsPerBattle} onChange={(e) => setCfg({ ...cfg, ballsPerBattle: +e.target.value || 0 })} /></label>
          <label>Battles per league point <input className="doodle-input" type="number" step={0.05} min={0} value={cfg.battlesPerLP} onChange={(e) => setCfg({ ...cfg, battlesPerLP: +e.target.value || 0 })} /></label>
        </details>
      </Panel>

      <Banner title="Supplies" />
      <Panel>
        {result ? (
          <>
            <Results r={result} ship={ship} drink={drink} onDrink={setDrink} />
            <p className="center small">
              Crew: {result.crew.pirates} pirates, {result.crew.swabbies} swabbies, {result.crew.mercs} mercenaries.
            </p>
          </>
        ) : (
          <p className="center">Pick a start island and at least one hop to see what to bring.</p>
        )}
      </Panel>

      {done[0] && (
        <>
          <Banner title="Commodities" />
          <Panel>
            <Prices ocean={ocean} island={done[0].from} ship={ship} />
          </Panel>
        </>
      )}
    </div>
  );
}
