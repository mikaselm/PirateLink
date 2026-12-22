// The Replit gauges: a fan with a sword pointer for standing or reputation,
// and a rope that fills up for experience.
import type { Rank } from "@shared/levels";
import { art } from "../lib/art";

interface FanProps {
  level: number; // 1 to 9
  scale?: number;
}

/** Fan gauge with the sword pointer. Level 1 points far left, level 9 far right. */
export function FanGauge({ level, scale = 1 }: FanProps) {
  const clamped = Math.max(1, Math.min(9, level));
  const angle = ((clamped - 1) / 8) * 180 - 90;
  const w = 80 * scale;
  return (
    <div className="fan" style={{ width: w, height: w / 2 + 10 * scale }} role="img" aria-label={`Rank ${clamped} of 9`}>
      <div
        className="fan-sword"
        style={{
          width: 25 * scale,
          height: 46 * scale,
          bottom: 1 * scale,
          transformOrigin: `${12.5 * scale}px ${36.9 * scale}px`,
          transform: `translateX(-50%) rotate(${angle}deg)`,
        }}
      />
    </div>
  );
}

/** Rope gauge: the empty rope, with the filled rope for this experience level on top. */
export function RopeGauge({ level, width = 120 }: { level: number; width?: number }) {
  const clamped = Math.max(0, Math.min(14, level));
  return (
    <div className="rope" style={{ width, height: (width / 120) * 30 }} role="img" aria-label={`Experience ${clamped} of 14`}>
      <img src={art("rope/rope-0.png")} alt="" className="rope-base" />
      {clamped > 0 && <img src={art(`rope/rope-${clamped}.png`)} alt="" className="rope-fill" />}
    </div>
  );
}

export function ReputationGauge({ name, rank }: { name: string; rank: Rank | null }) {
  return (
    <div className="rep-gauge">
      <div className="gauge-title">{name}</div>
      {rank ? (
        <>
          <FanGauge level={rank.level} scale={1.25} />
          <div className="gauge-rank">{rank.name}</div>
        </>
      ) : (
        <div className="no-data">No data</div>
      )}
    </div>
  );
}

interface SkillGaugeProps {
  name: string;
  icon: string;
  standing: Rank | null;
  experience: Rank | null;
}

export function SkillGauge({ name, icon, standing, experience }: SkillGaugeProps) {
  return (
    <div className="skill-gauge">
      <div className="skill-name">
        <img src={art(`puzzles/${icon}.webp`)} alt="" className="skill-icon" />
        <span>{name}</span>
      </div>
      {standing ? (
        <>
          <FanGauge level={standing.level} />
          {experience ? (
            <>
              <RopeGauge level={experience.level} />
              <div className={`exp-name${experience.level >= 5 ? " bold" : ""}${experience.level >= 11 ? " ital" : ""}`}>
                {experience.name}
              </div>
            </>
          ) : (
            <div className="no-data">No experience data</div>
          )}
          <div className={`standing-name${standing.level >= 2 ? " bold" : ""}`}>{standing.name}</div>
        </>
      ) : (
        <div className="no-data">No data</div>
      )}
    </div>
  );
}
