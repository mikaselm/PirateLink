import { REPUTATION_LEVELS, REPUTATION_CATEGORIES, type PirateReputation, type PirateReputations } from "@shared/schema";

interface ReputationGaugesProps {
  reputations: PirateReputations;
}

interface SingleReputationGaugeProps {
  reputation: PirateReputation;
  category: { key: string; label: string; icon: string };
}

function SingleReputationGauge({ reputation, category }: SingleReputationGaugeProps) {
  const gaugeWidth = 250;
  const gaugeHeight = 30;
  const markerPosition = ((reputation.level - 1) / 8) * (gaugeWidth - 20) + 10;

  return (
    <div className="bg-slate-light rounded-lg p-3 mb-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-slate-dark flex items-center">
          <span className="mr-2">{category.icon}</span>
          {category.label}
        </h4>
        <div className="text-xs text-slate-medium">
          Level {reputation.level}/9
        </div>
      </div>
      
      <div className="flex flex-col space-y-2">
        {/* Reputation Level Text */}
        <div className="flex justify-between items-center">
          <div 
            className="text-sm font-bold"
            style={{ color: reputation.color }}
          >
            {reputation.name}
          </div>
        </div>

        {/* Gauge */}
        <div className="relative">
          <svg width={gaugeWidth} height={gaugeHeight}>
            {/* Discrete color segments */}
            {REPUTATION_LEVELS.map((level, index) => {
              const segmentWidth = (gaugeWidth - 20) / REPUTATION_LEVELS.length;
              const x = 10 + (index * segmentWidth);
              
              return (
                <rect
                  key={level.level}
                  x={x}
                  y="5"
                  width={segmentWidth}
                  height="15"
                  fill={level.color}
                  className="drop-shadow-sm"
                />
              );
            })}

            {/* Rounded corners overlay */}
            <rect
              x="10"
              y="5"
              width={gaugeWidth - 20}
              height="15"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1"
              rx="7"
              ry="7"
            />

            {/* Marker */}
            <g>
              {/* Marker line */}
              <line
                x1={markerPosition}
                y1="2"
                x2={markerPosition}
                y2="23"
                stroke="#000000"
                strokeWidth="2"
                className="drop-shadow-sm"
              />
              {/* Marker triangle */}
              <polygon
                points={`${markerPosition - 3},2 ${markerPosition + 3},2 ${markerPosition},0`}
                fill="#000000"
                className="drop-shadow-sm"
              />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function ReputationGauges({ reputations }: ReputationGaugesProps) {
  // Filter out null reputations and show only those that exist
  const availableReputations = REPUTATION_CATEGORIES.filter(category => {
    const key = category.key as keyof PirateReputations;
    return reputations[key] !== null;
  });

  if (availableReputations.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg p-4 mb-4">
      <h3 className="text-lg font-semibold text-slate-dark mb-4 flex items-center">
        <span className="text-ocean-teal mr-2">⭐</span>
        Reputation Levels
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {availableReputations.map(category => {
          const key = category.key as keyof PirateReputations;
          const reputation = reputations[key];
          
          if (!reputation) return null;
          
          return (
            <SingleReputationGauge
              key={category.key}
              reputation={reputation}
              category={category}
            />
          );
        })}
      </div>
      
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="flex justify-between text-xs text-slate-medium">
          <span>Aspiring</span>
          <span>Established</span>
          <span>Illustrious</span>
        </div>
      </div>
    </div>
  );
}