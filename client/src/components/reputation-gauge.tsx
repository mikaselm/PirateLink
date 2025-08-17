interface ReputationGaugeProps {
  skillName: string;
  skill: any;
}

export default function ReputationGauge({ skillName, skill }: ReputationGaugeProps) {
  const size = 80; // Smaller size to fit in responsive container

  // Only show gauge if skill data exists
  if (!skill?.level) {
    return (
      <div className="bg-transparent rounded-md p-2 text-center">
        <div className="text-xs" style={{ color: '#76360C' }}>No data</div>
      </div>
    );
  }

  // Calculate rotation for semicircle: level 1 = 0° (left), level 9 = 180° (right)
  // Map levels 1-9 to angles 0°-180° for semicircle gauge
  const angle = ((skill.level - 1) / 8) * 180;

  return (
    <div className="doodle-gauge p-2 text-center min-h-[140px] flex flex-col justify-center">
      {/* Skill name label */}
      <div className="pirate-small-text text-center mb-2">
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
              left: 'calc(50% - 1px)', // Move right by 1px (was -2px, now -1px)
              bottom: '1px', // Move down by 2px (was 3px, now 1px)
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

      {/* Experience rope gauge - matching gauge width */}
      {skill.experience ? (
        <div className="mt-1 mb-2" style={{ width: `${size}px`, margin: '0 auto' }}>
          <div 
            className="relative"
            style={{
              width: `${size}px`,
              height: '20px',
              backgroundImage: `url('/attached_assets/RopeGauge_00${skill.experience.level.toString().padStart(2, '0')}_${14 - skill.experience.level}_1755452196161.png')`,
              backgroundSize: 'contain',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat'
            }}
          />
          <div
            className="text-xs font-medium mt-1 truncate"
            style={{ color: '#76360C' }}
          >
            {skill.experience.name}
          </div>
        </div>
      ) : (
        <div className="mt-1 mb-2 text-center">
          <div className="text-xs" style={{ color: '#76360C' }}>
            No experience data
          </div>
        </div>
      )}

      <div className="pirate-small-text text-center mt-1">
        {skill.name || 'Unknown'}
      </div>
    </div>
  );
}