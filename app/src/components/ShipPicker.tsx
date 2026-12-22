import { SHIPS, type ShipDef } from "@shared/ships";
import { gameImage } from "../lib/api";

/** YPPedia names dock pictures like "Merchant_galleon_dock.png". */
export function shipImage(ship: ShipDef): string {
  const name = ship.name.charAt(0) + ship.name.slice(1).toLowerCase();
  return gameImage(`${name}_dock.png`);
}

export default function ShipPicker({ value, onChange }: { value: string; onChange: (key: string) => void }) {
  return (
    <div className="ship-picker" role="radiogroup" aria-label="Ship">
      {SHIPS.map((s) => (
        <button
          key={s.key}
          type="button"
          role="radio"
          aria-checked={s.key === value}
          className={s.key === value ? "ship selected" : "ship"}
          onClick={() => onChange(s.key)}
          title={s.name}
        >
          <img src={shipImage(s)} alt={s.name} onError={(e) => (e.currentTarget.style.display = "none")} />
          <span>{s.name}</span>
        </button>
      ))}
    </div>
  );
}
