import { REPUTATION_LEVELS, REPUTATION_CATEGORIES, type PirateReputation, type PirateReputations } from "@shared/schema";

interface ReputationGaugesProps {
  reputations: PirateReputations;
}

interface SingleReputationGaugeProps {
  reputation: PirateReputation;
  category: { key: string; label: string; icon: string };
}

function SingleReputationGauge({ reputation, category }: SingleReputationGaugeProps) {
  const gaugeWidth = 160;
  const gaugeHeight = 20;
  const markerPosition = ((reputation.level - 1) / 8) * (gaugeWidth - 12) + 6;

  return (
    <div className="bg-slate-light rounded-md p-2 mb-2">
      <div className="flex items-center justify-between mb-1">
        <h4 className="text-xs font-medium text-slate-dark flex items-center">
          <span className="mr-1 text-sm">{category.icon}</span>
          {category.label}
        </h4>
        <div className="text-xs text-slate-medium">
          {reputation.level}/9
        </div>
      </div>
      
      <div className="flex flex-col space-y-1">
        {/* Reputation Level Text */}
        <div className="flex justify-between items-center">
          <div 
            className="text-xs font-bold"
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
              const segmentWidth = (gaugeWidth - 12) / REPUTATION_LEVELS.length;
              const x = 6 + (index * segmentWidth);
              
              return (
                <rect
                  key={level.level}
                  x={x}
                  y="3"
                  width={segmentWidth}
                  height="10"
                  fill={level.color}
                  className="drop-shadow-sm"
                />
              );
            })}

            {/* Rounded corners overlay */}
            <rect
              x="6"
              y="3"
              width={gaugeWidth - 12}
              height="10"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="0.5"
              rx="5"
              ry="5"
            />

            {/* Marker */}
            <g>
              {/* Marker line */}
              <line
                x1={markerPosition}
                y1="1"
                x2={markerPosition}
                y2="16"
                stroke="#000000"
                strokeWidth="1.5"
                className="drop-shadow-sm"
              />
              {/* Marker triangle */}
              <polygon
                points={`${markerPosition - 2},1 ${markerPosition + 2},1 ${markerPosition},0`}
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
    <div className="bg-white rounded-lg p-3 mb-3">
      <h3 className="text-sm font-semibold text-slate-dark mb-2 flex items-center">
        <span className="text-ocean-teal mr-1 text-lg">⭐</span>
        Reputation
      </h3>
      
      <div className="grid grid-cols-2 gap-2">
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
      
      <div className="mt-2 pt-2 border-t border-gray-200">
        <div className="flex justify-between text-xs text-slate-medium">
          <span>Aspiring</span>
          <span>Established</span>
          <span>Illustrious</span>
        </div>
      </div>
    </div>
  );
}