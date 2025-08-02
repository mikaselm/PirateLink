interface ReputationGaugeProps {
  skillName: string;
  skill: any;
}

export default function ReputationGauge({ skillName, skill }: ReputationGaugeProps) {
  const size = 100; // Size for 3-in-a-row layout
  
  // Only show gauge if skill data exists
  if (!skill?.level) {
    return (
      <div className="bg-transparent rounded-md p-2 text-center">
        <div className="text-xs" style={{ color: '#4a3728' }}>No data</div>
      </div>
    );
  }

  // Calculate rotation for semicircle: level 1 = 0° (left), level 9 = 180° (right)
  // Map levels 1-9 to angles 0°-180° for semicircle gauge
  const angle = ((skill.level - 1) / 8) * 180;

  return (
    <div className="bg-transparent rounded-md p-3 text-center">
      {/* Skill name label */}
      <div className="text-xs font-medium mb-2 truncate flex items-center justify-center" style={{ color: '#2c1810' }}>
        {skillName}
      </div>
      
      <div className="relative flex justify-center mb-2">
        <div 
          className="relative"
          style={{
            width: `${size}px`,
            height: `${size/2 + 10}px`,
            backgroundImage: `url('/attached_assets/gauge 2_1754094232112.png')`,
            backgroundSize: 'contain',
            backgroundPosition: 'center bottom',
            backgroundRepeat: 'no-repeat'
          }}
        >
          {/* Sword indicator */}
          <div
            className="absolute"
            style={{
              left: 'calc(50% - 2px)', // Move right by 1px (was -3px, now -2px)
              bottom: '3px', // Move up by 3px (was 0px, now 3px)
              width: '25px',
              height: '46px',
              backgroundImage: `url('/attached_assets/sword indicator_1754094297086.png')`,
              backgroundSize: 'contain',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              transformOrigin: '12.5px 36.9px', // Scaled pivot: 30px->12.5px, 111px->36.9px (25px/30px = 0.833 scale factor)
              transform: `translateX(-50%) rotate(${angle - 90}deg)`, // -90 to align with semicircle orientation
              zIndex: 10
            }}
          />
        </div>
      </div>
      
      <div className="text-xs font-medium" style={{ color: skill.color }}>
        {skill.name}
      </div>
    </div>
  );
}