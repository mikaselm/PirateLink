interface SimpleSkillGaugeProps {
  level: number;
  maxLevel: number;
  color: string;
  size: number;
}

export default function SimpleSkillGauge({ level, maxLevel, color, size }: SimpleSkillGaugeProps) {
  // Safety check for invalid data
  if (!level || level < 1 || level > maxLevel) {
    return (
      <div style={{ width: `${size}px`, height: `${size/2 + 10}px` }} className="flex items-center justify-center">
        <span className="text-xs text-parchment-medium">No data</span>
      </div>
    );
  }

  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  
  // Calculate the angle for the needle (semicircle gauge)
  const angle = ((level - 1) / (maxLevel - 1)) * 180;
  const needleAngle = (180 - angle) * (Math.PI / 180); // Convert to radians
  
  const needleLength = radius - 5;
  const needleX = center + needleLength * Math.cos(needleAngle);
  const needleY = center - needleLength * Math.sin(needleAngle);

  return (
    <div style={{ width: `${size}px`, height: `${size/2 + 10}px` }}>
      <svg width={size} height={size/2 + 10} className="overflow-visible">
        {/* Background semicircle */}
        <path
          d={`M ${strokeWidth/2} ${center} A ${radius} ${radius} 0 0 1 ${size - strokeWidth/2} ${center}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        
        {/* Progress semicircle */}
        <path
          d={`M ${strokeWidth/2} ${center} A ${radius} ${radius} 0 0 1 ${size - strokeWidth/2} ${center}`}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${(level / maxLevel) * Math.PI * radius} ${Math.PI * radius}`}
        />
        
        {/* Center dot */}
        <circle
          cx={center}
          cy={center}
          r="3"
          fill="var(--parchment-dark)"
        />
        
        {/* Needle */}
        <line
          x1={center}
          y1={center}
          x2={needleX}
          y2={needleY}
          stroke="var(--parchment-dark)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}