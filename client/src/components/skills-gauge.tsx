import { STANDING_LEVELS, EXPERIENCE_LEVELS, SKILL_CATEGORIES, type PirateSkills, type PirateReputation } from "@shared/schema";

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
  const size = 80; // Smaller size to fit in 100px container
  const ropeWidth = size * 1.5; // 50% wider than skill gauges

  // Find the skill icon from SKILL_CATEGORIES
  const getSkillIcon = (skillName: string): string => {
    for (const category of SKILL_CATEGORIES) {
      if (category.skills[skillName as keyof typeof category.skills]) {
        return category.skills[skillName as keyof typeof category.skills];
      }
    }
    return 'fas fa-cog'; // Default icon
  };

  const skillIcon = getSkillIcon(skillName);

  // Only show gauge if standing exists
  if (!skill?.standing) {
    return (
      <div className="bg-transparent rounded-md p-2 text-center">
        <div className="text-sm" style={{ color: '#76360C' }}>No data</div>
      </div>
    );
  }

  // Calculate rotation for semicircle: level 1 = 0° (left), level 9 = 180° (right)
  // Map levels 1-9 to angles 0°-180° for semicircle gauge
  const angle = ((skill.standing.level - 1) / 8) * 180;

  // Experience level for rope gauge selection
  const experienceLevel = skill.experience?.level || 0; // Use 0 for no data

  // Map experience level to rope gauge filename using FixedRopeGauge images
  const getRopeGaugeFilename = (level: number): string => {
    // Clamp level between 0 and 14
    const clampedLevel = Math.max(0, Math.min(14, level));
    
    // Create mapping for FixedRopeGauge files (they're numbered in reverse)
    const ropeGaugeMap: { [key: number]: string } = {
      0: 'FixedRopeGauge_0014_0_1755455225355.png',
      1: 'FixedRopeGauge_0013_1_1755455225355.png',
      2: 'FixedRopeGauge_0012_2_1755455225356.png',
      3: 'FixedRopeGauge_0011_3_1755455225356.png',
      4: 'FixedRopeGauge_0010_4_1755455225357.png',
      5: 'FixedRopeGauge_0009_5_1755455225357.png',
      6: 'FixedRopeGauge_0008_6_1755455225357.png',
      7: 'FixedRopeGauge_0007_7_1755455225358.png',
      8: 'FixedRopeGauge_0006_8_1755455225358.png',
      9: 'FixedRopeGauge_0005_9_1755455225359.png',
      10: 'FixedRopeGauge_0004_10_1755455225360.png',
      11: 'FixedRopeGauge_0003_11_1755455225360.png',
      12: 'FixedRopeGauge_0002_12_1755455225361.png',
      13: 'FixedRopeGauge_0001_13_1755455225361.png',
      14: 'FixedRopeGauge_0000_14_1755455225362.png'
    };
    
    return ropeGaugeMap[clampedLevel] || ropeGaugeMap[0];
  };

  // Add error handling for image loading
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    console.error('Failed to load rope gauge image:', e.currentTarget.src);
    e.currentTarget.style.display = 'none';
  };

  return (
    <div className="doodle-gauge p-2 text-center min-h-[140px] flex flex-col justify-center">
      {/* Skill name label with icon */}
      <div className="skill-names text-xs font-medium mb-1 truncate flex items-center justify-center" style={{ color: '#76360C' }}>
        <i className={`${skillIcon} mr-1 text-xs`}></i>
        <span className="truncate">{skillName}</span>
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

      {/* Experience rope gauge - layered system */}
      {skill.experience ? (
        <div className="mt-1 mb-2" style={{ width: `${ropeWidth}px`, margin: '0 auto' }}>
          <div 
            className="relative"
            style={{
              width: `${ropeWidth}px`,
              height: '30px'
            }}
          >
            {/* Base empty rope gauge (level 0) - always shown */}
            <img
              src={`/attached_assets/${getRopeGaugeFilename(0)}`}
              alt="Base rope gauge"
              className="absolute inset-0 w-full h-full object-contain rope-gauge-base"
              onError={handleImageError}
              onLoad={() => console.log('Base rope gauge loaded successfully')}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
            />
            
            {/* Filled rope gauge overlay - only shown if experience level > 0 */}
            {experienceLevel > 0 && (
              <img
                src={`/attached_assets/${getRopeGaugeFilename(experienceLevel)}`}
                alt={`Rope gauge level ${experienceLevel}`}
                className="absolute inset-0 w-full h-full object-contain rope-gauge-fill"
                onError={handleImageError}
                onLoad={() => console.log(`Rope gauge level ${experienceLevel} loaded successfully`)}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '95%',
                  height: '100%',
                  objectFit: 'contain'
                }}
              />
            )}
          </div>
          <div
            className={`exp-logo text-xs font-medium mt-1 truncate ${
              skill.experience.level >= 5 ? 'label-bold' : ''
            } ${
              skill.experience.level >= 11 ? 'label-ital' : ''
            }`}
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

      <div 
        className={`standing-label text-sm font-bold truncate ${
          skill.standing.level >= 2 ? 'label-bold' : ''
        }`} 
        style={{ color: '#76360C' }}
      >
        {skill.standing.name}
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

  // Find the matching category with icon info
  const categoryInfo = SKILL_CATEGORIES.find(cat => cat.key === category.key);

  return (
    <div className="bg-transparent rounded-lg p-3 mb-3">
      <h4 className="pirate-subheader-text subheader mb-4 text-center" style={{ color: '#76360C' }}>
        <i className={`${categoryInfo?.icon || 'fas fa-cog'} mr-2 text-lg`}></i>
        {category.label.toUpperCase()}
      </h4>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 justify-items-center">
        {skillEntries.map(([skillName, skill]) => {
          return (
            <div key={skillName} className="w-full max-w-[150px] min-w-[120px]">
              <IndividualSkillGauge
                skillName={skillName}
                skill={skill}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SkillsGauge({ skills }: SkillsGaugeProps) {
  const availableSkills = SKILL_CATEGORIES.filter(category => {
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