interface ReputationGaugeProps {
  skillName: string;
  skill: any;
}

export default function ReputationGauge({ skillName, skill }: ReputationGaugeProps) {
  const size = 160; // Double the size for better visibility
  
  // Only show gauge if skill data exists
  if (!skill?.level) {
    return (
      <div className="bg-transparent rounded-md p-2 text-center">
        <div className="text-xs" style={{ color: '#4a3728' }}>No data</div>
      </div>
    );
  }

  // Calculate the angle for the sword indicator (flipped so level 1 is on left, level 9 on right for reputation)
  const angle = (1 - (skill.level - 1) / 8) * 180; // Flip the angle calculation for 9 levels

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
              left: '50%',
              bottom: '5px',
              width: '30px',
              height: '56px',
              backgroundImage: `url('/attached_assets/sword indicator_1754094297086.png')`,
              backgroundSize: 'contain',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              transformOrigin: '15px 56px', // Half the pivot coordinates since we halved the size
              transform: `translateX(-50%) rotate(${angle + 90}deg)`, // +90 instead of -90 to flip direction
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