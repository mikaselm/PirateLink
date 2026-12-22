import { useEffect, useState } from "react";
import { DAY_NAMES, GAME_TIME_ZONE, SCHEDULE, freeToday, gameDay } from "@shared/schedule";
import { Banner, Panel } from "../components/Frame";
import { art } from "../lib/art";

function useNow(everyMs = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), everyMs);
    return () => clearInterval(t);
  }, [everyMs]);
  return now;
}

export default function HomePage() {
  const now = useNow();
  const today = gameDay(now);
  const free = freeToday(today);
  const time = now.toLocaleTimeString("en-US", { timeZone: GAME_TIME_ZONE, hour: "numeric", minute: "2-digit" });

  return (
    <div className="page">
      <Banner title="At a Glance" />
      <Panel>
        <p className="center game-time">Game time: {time} ({DAY_NAMES[today]})</p>
        <h3 className="group-title">Today's Free Games</h3>
        {free.length ? (
          <div className="free-today">
            {free.map((p) => (
              <figure key={p.name}>
                <img src={art(`puzzles/${p.icon}.webp`)} alt="" />
                <figcaption>{p.name}</figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <p className="center">No free games today. Every puzzle needs badges.</p>
        )}
      </Panel>

      <Banner title="Puzzle Schedule" />
      <Panel>
        <table className="schedule">
          <thead>
            <tr>
              {DAY_NAMES.map((d, i) => (
                <th key={d} className={i === today ? "today" : ""} title={d}>{d[0]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCHEDULE.map((p) => (
              <tr key={p.name}>
                {DAY_NAMES.map((d, i) => {
                  const isFree = p.freeOn.includes(i);
                  return (
                    <td key={d} className={i === today ? "today" : ""}>
                      <img
                        src={art(`puzzles/${p.icon}.webp`)}
                        alt={isFree ? `${p.name} free on ${d}` : ""}
                        title={`${p.name}: ${isFree ? "free" : "costs badges"} on ${d}`}
                        className={isFree ? "free" : "paid"}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Banner title="Join Our Crew" />
      <Panel>
        <div className="center crew-ad">
          <p>
            PirateLink is made by{" "}
            <a href="https://emerald.puzzlepirates.com/yoweb/pirate.wm?target=Mikassa" target="_blank" rel="noreferrer">Mikassa</a>{" "}
            of the Emerald Ocean, captain of{" "}
            <a href="https://emerald.puzzlepirates.com/yoweb/crew/info.wm?crewid=5030222" target="_blank" rel="noreferrer">Unevolved Atlanteans</a>{" "}
            in the flag{" "}
            <a href="https://emerald.puzzlepirates.com/yoweb/flag/info.wm?flagid=10007105" target="_blank" rel="noreferrer">High Spirits</a>.
          </p>
          <p className="small">New pirates looking for a crew can ask Mikassa or any senior officer for an invite.</p>
        </div>
      </Panel>
    </div>
  );
}
