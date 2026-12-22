import type { ReactNode } from "react";
import type { ShipDef } from "@shared/ships";
import { rumAs, type Drink, type VoyageResult } from "@shared/voyage";

function Stat({ label, value, note }: { label: ReactNode; value: ReactNode; note?: ReactNode }) {
  return (
    <div className="stat">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {note && <div className="stat-note">{note}</div>}
    </div>
  );
}

export default function Results({ r, ship, drink, onDrink }: { r: VoyageResult; ship: ShipDef; drink: Drink; onDrink: (d: Drink) => void }) {
  const time = r.hours >= 1 ? `${r.hours}h` : `${r.minutes.total}m`;
  const balls = ship.gunSize.charAt(0).toUpperCase() + ship.gunSize.slice(1);
  return (
    <div className="stats">
      <Stat label="League points" value={r.totalLP} />
      <Stat label="Time" value={time} note={`Sailing ${r.minutes.sailing}m + battles ${r.minutes.battles}m`} />
      <Stat label="Battles" value={r.battles.planned} note={`Expected ${r.battles.expected}`} />
      <Stat label={`${balls} cannonballs`} value={r.balls.total} note={`${r.balls.base} + ${r.balls.extra} spare`} />
      <Stat
        label={
          <select className="drink-pick" value={drink} onChange={(e) => onDrink(e.target.value as Drink)} aria-label="Drink">
            <option>Fine rum</option>
            <option>Grog</option>
            <option>Swill</option>
          </select>
        }
        value={rumAs(r.rum.total, drink)}
        note={`Pirates ${rumAs(r.rum.pirates, drink)} + swabbies ${rumAs(r.rum.swabbies, drink)} + mercs ${rumAs(r.rum.mercs, drink)}, 30% spare`}
      />
      <Stat label="Rum spice" value={r.spice.total} note={r.crew.mercs ? `Hiring ${r.spice.hire} + use ${r.spice.use}` : "Only for mercenaries"} />
    </div>
  );
}
