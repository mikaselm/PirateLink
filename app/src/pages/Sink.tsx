import { useEffect, useState } from "react";
import { SHIPS, findShip } from "@shared/ships";
import { splitSink } from "@shared/sink";
import { Banner, DataAge, Panel } from "../components/Frame";
import ShipPicker, { shipImage } from "../components/ShipPicker";
import { fetchDoubloonRate, type DoubloonRate } from "../lib/api";

const KEY = "piratelink.sink";

interface Saved { ship: string; unpaid: number; aboard: number | null; rate: number | null; hull: Record<string, number> }

function load(): Saved {
  try {
    return { ship: "war-frigate", unpaid: 1, aboard: null, rate: null, hull: {}, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return { ship: "war-frigate", unpaid: 1, aboard: null, rate: null, hull: {} };
  }
}

const poe = (n: number) => `${n.toLocaleString()} PoE`;

export default function SinkPage() {
  const [s, setS] = useState<Saved>(load);
  const [live, setLive] = useState<DoubloonRate | null>(null);
  const [rateNote, setRateNote] = useState<string | null>(null);

  const save = (patch: Partial<Saved>) => {
    const next = { ...s, ...patch };
    setS(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };

  const refresh = () => {
    setRateNote("Checking Mantid's doubloon page…");
    fetchDoubloonRate().then(
      (r) => {
        setLive(r);
        setRateNote(null);
        const v = r.sell ?? r.buy;
        if (v) save({ rate: v });
      },
      (e) => setRateNote(`${(e as Error).message} You can type the rate in.`),
    );
  };
  useEffect(refresh, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ship = findShip(s.ship);
  const rate = s.rate ?? 0;
  const aboard = s.aboard ?? ship.crew;
  const hull = s.hull[ship.key] ?? 0;
  const split = splitSink(ship, hull, rate, s.unpaid, aboard);

  return (
    <div className="page">
      <Banner title="Exchange Rate" />
      <Panel>
        <div className="rate-row">
          <span>1 doubloon =</span>
          <input className="doodle-input big" type="number" min={0} value={s.rate ?? ""} placeholder="?" onChange={(e) => save({ rate: +e.target.value || null })} aria-label="PoE per doubloon" />
          <span>PoE</span>
          <button type="button" className="doodle-button quiet" onClick={refresh} aria-label="Refresh rate">↻</button>
        </div>
        <p className="center small">
          {rateNote ?? (live ? <>From Mantid: buy {live.buy?.toLocaleString() ?? "?"}, sell {live.sell?.toLocaleString() ?? "?"}. <DataAge at={live.fetchedAt} /></> : null)}
        </p>
      </Panel>

      <Banner title="Sink Run" />
      <Panel>
        <ShipPicker value={ship.key} onChange={(k) => save({ ship: k, aboard: null })} />
        <div className="sink-inputs">
          <label>Hull cost in PoE <small>(besides doubloons)</small>
            <input className="doodle-input" type="number" min={0} value={hull || ""} placeholder="0" onChange={(e) => save({ hull: { ...s.hull, [ship.key]: +e.target.value || 0 } })} />
          </label>
          <label>Pirates aboard
            <input className="doodle-input" type="number" min={1} max={ship.crew} value={aboard} onChange={(e) => save({ aboard: Math.min(ship.crew, +e.target.value || 1) })} />
          </label>
          <label>Unpaid sinkers
            <input className="doodle-input" type="number" min={0} value={s.unpaid} onChange={(e) => save({ unpaid: Math.max(0, +e.target.value || 0) })} />
          </label>
        </div>
        <div className="stats">
          <div className="stat"><div className="stat-label">{ship.dubCost} doubloons</div><div className="stat-value small-value">{poe(split.dubsInPoe)}</div></div>
          <div className="stat"><div className="stat-label">Whole ship</div><div className="stat-value small-value">{poe(split.total)}</div></div>
          <div className="stat"><div className="stat-label">Each of {split.payers} jobbers pays</div><div className="stat-value small-value">{poe(split.each)}</div></div>
        </div>
      </Panel>

      <Banner title="Costs" />
      <Panel>
        <table className="sink-table">
          <thead>
            <tr><th>Ship</th><th>Dubs</th><th>Ship cost</th><th>Per jobber</th></tr>
          </thead>
          <tbody>
            {SHIPS.map((sh) => {
              const r = splitSink(sh, s.hull[sh.key] ?? 0, rate, s.unpaid);
              return (
                <tr key={sh.key} className={sh.key === ship.key ? "chosen" : ""} onClick={() => save({ ship: sh.key, aboard: null })}>
                  <td><img src={shipImage(sh)} alt="" onError={(e) => (e.currentTarget.style.display = "none")} /> {sh.name}</td>
                  <td>{sh.dubCost}</td>
                  <td>{r.total.toLocaleString()}</td>
                  <td>{r.each.toLocaleString()}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="center small">Assumes a full ship. Hull costs you typed are kept on this device.</p>
      </Panel>
    </div>
  );
}
