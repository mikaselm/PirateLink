import { REPUTATION_LEVELS, type PirateReputation } from "@shared/schema";

interface ReputationGaugeProps {
  reputation: PirateReputation;
}

export default function ReputationGauge({ reputation }: ReputationGaugeProps) {
  const gaugeWidth = 300;
  const gaugeHeight = 40;
  const markerPosition = ((reputation.level - 1) / 8) * (gaugeWidth - 20) + 10;

  return (
    <div className="bg-white rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold text-slate-dark mb-3 flex items-center">
        <span className="text-ocean-teal mr-2">⭐</span>
        Reputation
      </h3>
      
      <div className="flex flex-col items-center space-y-3">
        {/* Reputation Level Text */}
        <div className="text-center">
          <div 
            className="text-2xl font-bold mb-1"
            style={{ color: reputation.color }}
          >
            {reputation.name}
          </div>
          <div className="text-sm text-slate-medium">
            Level {reputation.level} of 9
          </div>
        </div>

        {/* Gauge */}
        <div className="relative">
          <svg width={gaugeWidth} height={gaugeHeight}>
            {/* Gradient definition */}
            <defs>
              <linearGradient id="reputationGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                {REPUTATION_LEVELS.map((level, index) => (
                  <stop 
                    key={level.level}
                    offset={`${(index / 8) * 100}%`}
                    stopColor={level.color}
                  />
                ))}
              </linearGradient>
            </defs>

            {/* Background gauge bar */}
            <rect
              x="10"
              y="10"
              width={gaugeWidth - 20}
              height="20"
              fill="url(#reputationGradient)"
              rx="10"
              ry="10"
              className="drop-shadow-sm"
            />

            {/* Marker */}
            <g>
              {/* Marker line */}
              <line
                x1={markerPosition}
                y1="5"
                x2={markerPosition}
                y2="35"
                stroke="#000000"
                strokeWidth="3"
                className="drop-shadow-sm"
              />
              {/* Marker triangle */}
              <polygon
                points={`${markerPosition - 4},5 ${markerPosition + 4},5 ${markerPosition},0`}
                fill="#000000"
                className="drop-shadow-sm"
              />
            </g>
          </svg>
        </div>

        {/* Scale labels */}
        <div className="flex justify-between w-full max-w-xs text-xs text-slate-medium">
          <span>Aspiring</span>
          <span>Established</span>
          <span>Illustrious</span>
        </div>
      </div>
    </div>
  );
}