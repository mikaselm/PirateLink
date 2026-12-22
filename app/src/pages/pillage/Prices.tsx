import { bestDrink, type Drink } from "@shared/voyage";
import type { ShipDef } from "@shared/ships";
import { DataAge } from "../../components/Frame";
import { fetchPrices } from "../../lib/api";
import { useAsync } from "../../lib/useAsync";

const BALLS: Record<ShipDef["gunSize"], string> = {
  small: "Small cannon balls",
  medium: "Medium cannon balls",
  large: "Large cannon balls",
};

/** Shop prices at the start island from Yarrg, and which drink is cheapest there. */
export default function Prices({ ocean, island, ship }: { ocean: string; island: string; ship: ShipDef }) {
  const { data, error, loading } = useAsync(() => fetchPrices(ocean, island), [ocean, island]);
  if (loading) return <p className="center small">Checking prices at {island}…</p>;
  if (error || !data) return <p className="center small">{error ?? "No prices."}</p>;

  const p = (n: string) => data.sell[n]?.price ?? null;
  const best = bestDrink({ "Fine rum": p("Fine rum"), Grog: p("Grog"), Swill: p("Swill") });
  const rows: [string, string][] = [
    ["Fine rum", "Fine rum"],
    ["Grog", "Grog"],
    ["Swill", "Swill"],
    ["Rum spice", "Rum spice"],
    [BALLS[ship.gunSize], BALLS[ship.gunSize].replace("cannon balls", "cannonballs")],
  ];

  return (
    <div className="prices">
      <div className="center"><DataAge at={data.updated} staleAfterMin={24 * 60} /></div>
      <table>
        <tbody>
          {rows.map(([key, label]) => (
            <tr key={key} className={best?.drink === (key as Drink) ? "best" : ""}>
              <td>{label}</td>
              <td>{p(key) !== null ? `${p(key)} PoE` : "Not sold here"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {best && <p className="center"><b>{best.drink}</b> is the best deal here, about {Math.round(best.perRum)} PoE per fine rum's worth.</p>}
    </div>
  );
}
