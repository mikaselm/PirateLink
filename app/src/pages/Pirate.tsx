import { useCallback, useEffect, useState } from "react";
import { REPUTATIONS } from "@shared/levels";
import { GROUP_LABELS, SKILLS, type SkillGroup } from "@shared/skills";
import { Banner, DataAge, Panel } from "../components/Frame";
import { ReputationGauge, SkillGauge } from "../components/Gauges";
import { fetchPirate, type PirateProfile } from "../lib/api";
import { useSettings } from "../lib/settings";
import Trophies from "../components/Trophies";

const GROUPS: SkillGroup[] = ["piracy", "carousing", "crafting"];

export default function PiratePage({ onName }: { onName: (n: string) => void }) {
  const settings = useSettings();
  const [name, setName] = useState(settings.pirate);
  const [profile, setProfile] = useState<PirateProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    async (who: string) => {
      if (!who.trim()) return;
      setLoading(true);
      setError(null);
      try {
        const p = await fetchPirate(settings.ocean, who.trim());
        setProfile(p);
        onName(p.name);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [settings.ocean, onName],
  );

  // Show the saved pirate as soon as the screen opens, and again if Settings change it.
  useEffect(() => {
    setName(settings.pirate);
    load(settings.pirate);
  }, [settings.pirate, settings.ocean]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="page">
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          load(name);
        }}
      >
        <input className="doodle-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Pirate name" aria-label="Pirate name" />
        <button className="doodle-button" disabled={loading}>{loading ? "…" : "Look up"}</button>
      </form>
      <div className="status-line">
        {error ? <span className="error">{error}</span> : profile && <DataAge at={profile.fetchedAt} />}
      </div>

      {profile && (
        <>
          {(profile.crew || profile.flag) && (
            <p className="affiliation">
              {profile.crew && <>Crew: <a href={profile.crew.url || undefined} target="_blank" rel="noreferrer">{profile.crew.name}</a></>}
              {profile.crew && profile.flag && <br />}
              {profile.flag && <>Flag: <a href={profile.flag.url || undefined} target="_blank" rel="noreferrer">{profile.flag.name}</a></>}
            </p>
          )}

          <Banner title="Reputation" />
          <Panel>
            <div className="rep-grid">
              {REPUTATIONS.map((r) => (
                <ReputationGauge key={r} name={r} rank={profile.reputations[r] ?? null} />
              ))}
            </div>
          </Panel>

          <Banner title="Skills" />
          <Panel>
            {GROUPS.map((g) => {
              const list = SKILLS.filter((s) => s.group === g && profile.skills[s.key]);
              if (!list.length) return null;
              return (
                <section key={g} className="skill-group">
                  <h3 className="group-title">{GROUP_LABELS[g]}</h3>
                  <div className="skills-grid">
                    {list.map((s) => (
                      <SkillGauge
                        key={s.key}
                        name={s.name}
                        icon={s.icon}
                        standing={profile.skills[s.key]?.standing ?? null}
                        experience={profile.skills[s.key]?.experience ?? null}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
            {Object.keys(profile.skills).length === 0 && <p className="no-data">No skills showed on this pirate's page.</p>}
          </Panel>

          <Banner title="Trophies" />
          <Panel>
            <Trophies key={`${profile.ocean}:${profile.name}`} profile={profile} />
          </Panel>
        </>
      )}
    </div>
  );
}
