import { STANDING_LEVELS, type PirateReputation } from "@shared/schema";

interface ReputationGaugeProps {
  skillName: string;
  skill: { standing: PirateReputation | null; experience: PirateReputation | null };
}

export default function ReputationGauge({ skillName, skill }: ReputationGaugeProps) {
  const size = 80;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  
  // Only show gauge if standing exists
  if (!skill?.standing) {
    return (
      <div className="bg-transparent rounded-md p-2 text-center">
        <div className="text-xs" style={{ color: '#4a3728' }}>No data</div>
      </div>
    );
  }

  // Calculate the angle for the needle (flipped so level 1 is on left, level 9 on right)
  const angle = (1 - (skill.standing.level - 1) / 8) * 180; // Flip the angle calculation
  const needleAngle = (angle) * (Math.PI / 180); // Convert to radians
  
  const needleLength = radius - 5;
  const needleX = center + needleLength * Math.cos(needleAngle);
  const needleY = center - needleLength * Math.sin(needleAngle);

  return (
    <div className="bg-transparent rounded-md p-3 text-center">
      {/* Skill name label */}
      <div className="text-xs font-medium mb-2 truncate flex items-center justify-center" style={{ color: '#2c1810' }}>
        {skillName}
      </div>
      
      <div className="relative flex justify-center mb-2">
        <svg width={size} height={size/2 + 10} className="overflow-visible">
          {/* Background semicircle segments with concave dividers */}
          {STANDING_LEVELS.map((level, index) => {
            // Reverse the index to flip the colors (red on left, blue on right)
            const reversedIndex = STANDING_LEVELS.length - 1 - index;
            const startAngle = (reversedIndex / STANDING_LEVELS.length) * 180;
            const endAngle = ((reversedIndex + 1) / STANDING_LEVELS.length) * 180;
            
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
                {index < STANDING_LEVELS.length - 1 && (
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
            fill="#2c1810"
          />
          
          {/* Needle - adjusted for fan angle */}
          <line
            x1={center}
            y1={center}
            x2={needleX}
            y2={needleY}
            stroke="#2c1810"
            strokeWidth="2"
            strokeLinecap="round"
            className="drop-shadow-sm"
          />
          
          {/* Needle tip circle */}
          <circle
            cx={center}
            cy={center}
            r="2"
            fill="#2c1810"
          />
        </svg>
      </div>
      
      <div className="text-xs font-medium" style={{ color: skill.standing.color }}>
        {skill.standing.name}
      </div>
    </div>
  );
}