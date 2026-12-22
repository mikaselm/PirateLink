import { useState } from "react";
import { fetchTrophies, gameImage, type PirateProfile } from "../lib/api";
import { useAsync } from "../lib/useAsync";

/** Earned trophies, with pictures from YPPedia. Loads only when opened. */
export default function Trophies({ profile }: { profile: PirateProfile }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <p className="center">
        <button className="doodle-button" onClick={() => setOpen(true)}>Show {profile.name}'s trophies</button>
      </p>
    );
  }
  return <TrophyGrid profile={profile} />;
}

function TrophyGrid({ profile }: { profile: PirateProfile }) {
  const { data, error, loading } = useAsync(() => fetchTrophies(profile.ocean, profile.name), [profile.ocean, profile.name]);
  const [filter, setFilter] = useState("");
  if (loading) return <p className="center small">Reading the trophy cabinet…</p>;
  if (error || !data) return <p className="center error">{error ?? "No trophies found."}</p>;
  const shown = data.trophies.filter((t) => t.toLowerCase().includes(filter.toLowerCase()));
  return (
    <>
      <div className="search">
        <input className="doodle-input" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={`Search ${data.trophies.length} trophies`} aria-label="Search trophies" />
      </div>
      <div className="trophy-grid">
        {shown.map((t) => (
          <figure key={t}>
            <img src={gameImage(`Trophy-${t}.png`)} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
            <figcaption>{t}</figcaption>
          </figure>
        ))}
      </div>
      {!shown.length && <p className="center small">No trophies match.</p>}
    </>
  );
}
