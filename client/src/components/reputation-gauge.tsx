import { REPUTATION_LEVELS, REPUTATION_CATEGORIES, type PirateReputation, type PirateReputations } from "@shared/schema";

interface ReputationGaugesProps {
  reputations: PirateReputations;
}

interface SingleReputationGaugeProps {
  reputation: PirateReputation;
  category: { key: string; label: string; icon: string };
}

function SingleReputationGauge({ reputation, category }: SingleReputationGaugeProps) {
  const size = 80;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  
  // Calculate the angle for the needle (flipped so level 1 is on left, level 9 on right)
  const angle = (1 - (reputation.level - 1) / 8) * 180; // Flip the angle calculation
  const needleAngle = (angle) * (Math.PI / 180); // Convert to radians
  
  const needleLength = radius - 5;
  const needleX = center + needleLength * Math.cos(needleAngle);
  const needleY = center - needleLength * Math.sin(needleAngle);

  return (
    <div className="bg-slate-light rounded-md p-2 text-center">
      <div className="flex items-center justify-center mb-1">
        <span className="mr-1 text-sm">{category.icon}</span>
        <h4 className="text-xs font-medium text-slate-dark">{category.label}</h4>
      </div>
      
      <div className="relative flex justify-center">
        <svg width={size} height={size/2 + 10} className="overflow-visible">
          {/* Background semicircle segments - red on left, blue on right */}
          {REPUTATION_LEVELS.map((level, index) => {
            // Reverse the index to flip the colors (red on left, blue on right)
            const reversedIndex = REPUTATION_LEVELS.length - 1 - index;
            const startAngle = (reversedIndex / REPUTATION_LEVELS.length) * 180;
            const endAngle = ((reversedIndex + 1) / REPUTATION_LEVELS.length) * 180;
            
            // Convert angles to radians (0 degrees = right side, 180 degrees = left side)
            const startAngleRad = startAngle * (Math.PI / 180);
            const endAngleRad = endAngle * (Math.PI / 180);
            
            const x1 = center + radius * Math.cos(startAngleRad);
            const y1 = center - radius * Math.sin(startAngleRad);
            const x2 = center + radius * Math.cos(endAngleRad);
            const y2 = center - radius * Math.sin(endAngleRad);
            
            const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
            
            return (
              <g key={level.level}>
                <path
                  d={`M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                  fill={level.color}
                  className="drop-shadow-sm"
                />
                {/* Concave divider line - more pronounced */}
                {index < REPUTATION_LEVELS.length - 1 && (
                  <path
                    d={`M ${center} ${center} Q ${x2} ${y2 + 3} ${x2} ${y2}`}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    fill="none"
                    opacity="0.8"
                  />
                )}
              </g>
            );
          })}
          
          {/* Center dot */}
          <circle
            cx={center}
            cy={center}
            r="3"
            fill="#1f2937"
          />
          
          {/* Needle */}
          <line
            x1={center}
            y1={center}
            x2={needleX}
            y2={needleY}
            stroke="#1f2937"
            strokeWidth="2"
            strokeLinecap="round"
            className="drop-shadow-sm"
          />
          
          {/* Needle tip circle */}
          <circle
            cx={center}
            cy={center}
            r="2"
            fill="#1f2937"
          />
        </svg>
      </div>
      
      <div className="mt-1">
        <div 
          className="text-xs font-bold"
          style={{ color: reputation.color }}
        >
          {reputation.name}
        </div>
        <div className="text-xs text-slate-medium">
          {reputation.level}/9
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
      <h3 className="text-sm font-semibold text-slate-dark mb-3 flex items-center">
        <span className="text-ocean-teal mr-1 text-lg">⭐</span>
        Reputation
      </h3>
      
      <div className="grid grid-cols-2 gap-3">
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
    </div>
  );
}