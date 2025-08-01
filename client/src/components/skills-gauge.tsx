import { STANDING_LEVELS, EXPERIENCE_LEVELS, type PirateSkills, type PirateReputation } from "@shared/schema";

interface SkillsGaugeProps {
  skills: PirateSkills;
}

interface SingleSkillGaugeProps {
  skillCategory: { [skillName: string]: { standing: PirateReputation | null; experience: PirateReputation | null } };
  category: { key: string; label: string; icon: string };
}

function SingleSkillGauge({ skillCategory, category }: SingleSkillGaugeProps) {
  // Get all skills in this category
  const skillEntries = Object.entries(skillCategory || {});
  
  if (skillEntries.length === 0) {
    return (
      <div className="bg-slate-light rounded-md p-2 text-center">
        <div className="flex items-center justify-center mb-1">
          <span className="mr-1 text-sm">{category.icon}</span>
          <h4 className="text-xs font-medium text-slate-dark">{category.label}</h4>
        </div>
        <div className="text-xs text-slate-medium">No data</div>
      </div>
    );
  }

  return (
    <div className="bg-slate-light rounded-md p-2">
      <div className="flex items-center justify-center mb-2">
        <span className="mr-1 text-sm">{category.icon}</span>
        <h4 className="text-xs font-medium text-slate-dark">{category.label}</h4>
      </div>
      
      <div className="space-y-1 max-h-40 overflow-y-auto">
        {skillEntries.map(([skillName, skill]) => {
          const displayStanding = skill.standing;
          const displayExperience = skill.experience;
          
          return (
            <div key={skillName} className="bg-white rounded p-1 text-xs">
              <div className="flex justify-between items-center">
                <div className="font-medium text-slate-dark truncate flex-1">
                  {skillName}
                </div>
                <div className="flex space-x-1 text-xs">
                  {displayStanding && (
                    <span 
                      className="px-1 rounded"
                      style={{ backgroundColor: displayStanding.color + '20', color: displayStanding.color }}
                    >
                      {displayStanding.name}
                    </span>
                  )}
                  {displayExperience && (
                    <span 
                      className="px-1 rounded"
                      style={{ backgroundColor: displayExperience.color + '20', color: displayExperience.color }}
                    >
                      {displayExperience.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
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
    <div className="bg-white rounded-lg p-3 mb-3">
      <h3 className="text-sm font-semibold text-slate-dark mb-3 flex items-center">
        <span className="text-ocean-teal mr-1 text-lg">🎯</span>
        Skills
      </h3>
      
      <div className="grid grid-cols-1 gap-3">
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
    </div>
  );
}