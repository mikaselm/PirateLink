import { STANDING_LEVELS, EXPERIENCE_LEVELS, type PirateSkills, type PirateReputation } from "@shared/schema";

interface SkillsGaugeProps {
  skills: PirateSkills;
}

interface SingleSkillGaugeProps {
  skillCategory: { [skillName: string]: { standing: PirateReputation | null; experience: PirateReputation | null } };
  category: { key: string; label: string; icon: string };
}

interface IndividualSkillGaugeProps {
  skillName: string;
  skill: { standing: PirateReputation | null; experience: PirateReputation | null };
}

function IndividualSkillGauge({ skillName, skill }: IndividualSkillGaugeProps) {
  const size = 80;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  
  // Use the skillName passed from parent component
  const skillDisplayName = skillName;
  
  // Only show gauge if standing exists
  if (!skill?.standing) {
    return (
      <div className="bg-slate-light rounded-md p-2 text-center">
        <div className="text-xs text-slate-medium">No data</div>
      </div>
    );
  }

  // Calculate the angle for the needle (flipped so level 1 is on left, level 9 on right)
  const angle = (1 - (skill.standing.level - 1) / 8) * 180; // Flip the angle calculation
  const needleAngle = (angle) * (Math.PI / 180); // Convert to radians
  
  const needleLength = radius - 5;
  const needleX = center + needleLength * Math.cos(needleAngle);
  const needleY = center - needleLength * Math.sin(needleAngle);

  // Experience bar calculation (14 levels total, smooth gradient)
  const experienceLevel = skill.experience?.level || 1;
  const experienceProgress = (experienceLevel - 1) / 13; // 0 to 1 for 14 levels
  
  // Generate smooth gradient for experience bar
  const getExperienceColor = (progress: number) => {
    // Red to Blue gradient through yellow-green
    if (progress <= 0.5) {
      // Red to Yellow-Green
      const localProgress = progress * 2;
      const red = Math.round(209 - (209 - 223) * localProgress);
      const green = Math.round(107 + (231 - 107) * localProgress);
      const blue = Math.round(107 + (134 - 107) * localProgress);
      return `rgb(${red}, ${green}, ${blue})`;
    } else {
      // Yellow-Green to Blue  
      const localProgress = (progress - 0.5) * 2;
      const red = Math.round(223 - (223 - 95) * localProgress);
      const green = Math.round(231 - (231 - 156) * localProgress);
      const blue = Math.round(134 + (251 - 134) * localProgress);
      return `rgb(${red}, ${green}, ${blue})`;
    }
  };

  return (
    <div className="bg-slate-light rounded-md p-2 text-center">
      {/* Skill name label */}
      <div className="text-xs font-medium text-slate-dark mb-2 truncate">
        {skillDisplayName}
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
            fill="#1f2937"
          />
          
          {/* Needle - adjusted for fan angle */}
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
      
      {/* Experience bar - matching gauge width */}
      {skill.experience ? (
        <div className="mt-1 mb-2" style={{ width: `${size}px`, margin: '0 auto' }}>
          <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
            {/* Gradient background */}
            <div 
              className="absolute inset-0 rounded-full"
              style={{
                background: `linear-gradient(to right, 
                  rgb(209, 107, 107) 0%,
                  rgb(216, 119, 113) 14.3%,
                  rgb(223, 131, 119) 28.6%,
                  rgb(218, 148, 125) 42.9%,
                  rgb(223, 231, 134) 57.1%,
                  rgb(172, 218, 188) 71.4%,
                  rgb(147, 212, 215) 85.7%,
                  rgb(95, 156, 251) 100%)`
              }}
            />
            {/* Arrow indicator */}
            <div 
              className="absolute top-0 w-0.5 h-full"
              style={{ 
                left: `${experienceProgress * 100}%`,
                backgroundColor: '#1f2937'
              }}
            />
          </div>
          <div 
            className="text-xs font-medium mt-1"
            style={{ color: getExperienceColor(experienceProgress) }}
          >
            {skill.experience.name}
          </div>
        </div>
      ) : (
        <div className="mt-1 mb-2 text-center">
          <div className="text-xs text-slate-medium">
            No experience data
          </div>
        </div>
      )}
      
      <div>
        <div 
          className={`text-xs ${skill.standing.level >= 5 ? 'font-bold' : 'font-medium'}`}
          style={{ color: skill.standing.color }}
        >
          {skill.standing.name}
        </div>
      </div>
    </div>
  );
}

function SingleSkillGauge({ skillCategory, category }: SingleSkillGaugeProps) {
  // Get all skills in this category
  const skillEntries = Object.entries(skillCategory || {});
  
  if (skillEntries.length === 0) {
    return null;
  }

  return (
    <div className="bg-card rounded-lg p-3 mb-3">
      <h4 className="text-sm font-semibold text-slate-dark mb-3 flex items-center">
        <span className="mr-2 text-lg">{category.icon}</span>
        {category.label}
      </h4>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {skillEntries.map(([skillName, skill], index) => {
          // Define skill names based on the data order (matching the experience/standing data)
          const skillDisplayNames = {
            piracy: ['Sailing', 'Rigging', 'Carpentry', 'Patching', 'Bilging', 'Gunning', 'Treasure Haul', 'Duty Nav', 'Battle Nav', 'Sword Fighting', 'Rumble'],
            carousing: ['Drinking', 'Hearts', 'Spades', 'Poker', 'Treasure Drop'],
            crafting: ['Distilling', 'Alchemistry', 'Shipwrightery', 'Black Smithing', 'Foraging', 'Weaving']
          };
          
          const categorySkills = skillDisplayNames[category.key as keyof typeof skillDisplayNames] || [];
          
          // Only show skills up to the expected count for each category
          if (index >= categorySkills.length) {
            return null;
          }
          
          const skillDisplayName = categorySkills[index];
          
          return (
            <IndividualSkillGauge
              key={skillName}
              skillName={skillDisplayName}
              skill={skill}
            />
          );
        }).filter(Boolean)}
      </div>
    </div>
  );
}

export default function SkillsGauge({ skills }: SkillsGaugeProps) {
  const availableSkills = [
    { key: "piracy", label: "Piracy", icon: "⚔️" },
    { key: "carousing", label: "Carousing", icon: "🍺" },
    { key: "crafting", label: "Crafting", icon: "🔨" },
  ].filter(category => {
    const key = category.key as keyof PirateSkills;
    return Object.keys(skills[key] || {}).length > 0;
  });

  if (availableSkills.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {availableSkills.map(category => {
        const key = category.key as keyof PirateSkills;
        const skillCategory = skills[key];
        
        if (!skillCategory || Object.keys(skillCategory).length === 0) return null;
        
        return (
          <SingleSkillGauge
            key={category.key}
            skillCategory={skillCategory}
            category={category}
          />
        );
      })}
    </div>
  );
}