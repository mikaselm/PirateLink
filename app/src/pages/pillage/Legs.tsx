import type { Leg } from "@shared/voyage";

interface Props {
  legs: Leg[];
  islands: string[];
  next: Record<string, string[]>;
  lp: Map<string, number>;
  onChange: (legs: Leg[]) => void;
}

/** The route: a list of hops. Each hop can only go to an island with a direct lane. */
export default function Legs({ legs, islands, next, lp, onChange }: Props) {
  const update = (i: number, patch: Partial<Leg>) => {
    const copy = legs.map((l) => ({ ...l }));
    copy[i] = { ...copy[i], ...patch };
    if (patch.from !== undefined) copy[i].to = "";
    // Keep hops joined: the next hop starts where this one ends.
    if (patch.to !== undefined && copy[i + 1]) copy[i + 1] = { from: patch.to, to: "" };
    onChange(copy);
  };

  return (
    <div className="legs">
      {legs.map((leg, i) => {
        const options = leg.from ? next[leg.from] ?? [] : [];
        const dist = leg.from && leg.to ? lp.get(`${leg.from}|${leg.to}`) : undefined;
        return (
          <div className="leg" key={i}>
            <select
              className="doodle-input"
              value={leg.from}
              onChange={(e) => update(i, { from: e.target.value })}
              disabled={i > 0}
              aria-label={`Hop ${i + 1} from`}
            >
              <option value="">Start island</option>
              {islands.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <span className="arrow">→</span>
            <select className="doodle-input" value={leg.to} onChange={(e) => update(i, { to: e.target.value })} disabled={!leg.from} aria-label={`Hop ${i + 1} to`}>
              <option value="">Next island</option>
              {options.map((n) => (
                <option key={n} value={n}>{n} ({lp.get(`${leg.from}|${n}`)} LP)</option>
              ))}
            </select>
            <span className="leg-lp">{dist !== undefined ? `${dist} LP` : ""}</span>
            {legs.length > 1 && (
              <button type="button" className="doodle-button quiet" onClick={() => onChange(legs.filter((_, j) => j !== i))} aria-label="Remove hop">✕</button>
            )}
          </div>
        );
      })}
      <button
        type="button"
        className="doodle-button"
        disabled={!legs[legs.length - 1]?.to}
        onClick={() => onChange([...legs, { from: legs[legs.length - 1].to, to: "" }])}
      >
        Add a hop
      </button>
    </div>
  );
}
