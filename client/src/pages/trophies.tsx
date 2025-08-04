import { useState } from "react";
import { usePirate } from "@/context/pirate-context";
import { useQuery } from "@tanstack/react-query";
import SubHeaderBanner from "@/components/subheader-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { type TrophyData } from "@shared/schema";

// Define piracy skills trophy structure based on the table
const PIRACY_SKILLS = [
  { name: 'Battle Navigator', skill: 'Battle Nav' },
  { name: 'Bilger', skill: 'Bilging' },
  { name: 'Carpenter', skill: 'Carpentry' },
  { name: 'Gunner', skill: 'Gunnery' },
  { name: 'Navigator', skill: 'Duty Nav' },
  { name: 'Rigger', skill: 'Rigging' },
  { name: 'Sailor', skill: 'Sailing' },
  { name: 'Swordfighter', skill: 'Sword Fighting' },
  { name: 'Treasure Hauler', skill: 'Treasure Haul' },
];

// Trophy requirements and YPPedia images from https://yppedia.puzzlepirates.com/Trophy
const TROPHY_INFO: Record<string, { requirement: string; ypediaImage: string }> = {
  // Ultimate trophies
  'Ultimate': {
    requirement: 'Achieve Ultimate standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/f/f4/Trophy-Ultimate.png'
  },
  // Incredible trophies  
  'Incredible': {
    requirement: 'Achieve Incredible standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/1/1a/Trophy-Incredible.png'
  },
  // Standing trophies
  'Transcendent': {
    requirement: 'Achieve Transcendent standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/c/c5/Trophy-Transcendent.png'
  },
  'Exalted': {
    requirement: 'Achieve Exalted standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/0/07/Trophy-Exalted.png'
  },
  'Revered': {
    requirement: 'Achieve Revered standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/4/4b/Trophy-Revered.png'
  },
  'Sublime': {
    requirement: 'Achieve Sublime standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/9/9e/Trophy-Sublime.png'
  },
  'Expert': {
    requirement: 'Achieve Expert standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/8/8f/Trophy-Expert.png'
  },
  'Broad': {
    requirement: 'Achieve Broad standing in the skill.',
    ypediaImage: 'https://yppedia.puzzlepirates.com/images/4/4a/Trophy-Broad.png'
  }
};

export default function TrophiesPage() {
  const { currentPirate } = usePirate();
  const [selectedTrophy, setSelectedTrophy] = useState<{ name: string; skill: string; level: string } | null>(null);

  const { data: trophyData, isLoading } = useQuery({
    queryKey: ['pirate-trophies', currentPirate?.pirateName, currentPirate?.ocean],
    queryFn: async () => {
      if (!currentPirate?.pirateName || !currentPirate?.ocean) {
        throw new Error('No pirate selected');
      }
      
      const response = await fetch(`/api/pirate-trophies?pirate=${encodeURIComponent(currentPirate.pirateName)}&ocean=${currentPirate.ocean}`);
      if (!response.ok) {
        throw new Error('Failed to fetch trophy data');
      }
      return response.json();
    },
    enabled: !!currentPirate?.pirateName && !!currentPirate?.ocean,
  });

  // Check if a specific trophy level is earned for a skill
  const isTrophyEarned = (skillName: string, level: string): boolean => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    const trophyName = `${level} ${skillName}`;
    
    return earnedTrophies.some((earned: TrophyData) => 
      earned.name.toLowerCase().includes(trophyName.toLowerCase()) ||
      trophyName.toLowerCase().includes(earned.name.toLowerCase())
    );
  };

  // Get the real image URL from earned trophies if available
  const getTrophyImageUrl = (skillName: string, level: string): string => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    const trophyName = `${level} ${skillName}`;
    
    // Find matching earned trophy with real image URL
    const earnedTrophy = earnedTrophies.find((earned: TrophyData) => 
      earned.name.toLowerCase().includes(trophyName.toLowerCase()) ||
      trophyName.toLowerCase().includes(earned.name.toLowerCase())
    );
    
    // Use real image URL if found, otherwise use YPPedia fallback
    return earnedTrophy?.imageUrl || `https://yppedia.puzzlepirates.com/images/f/f4/Trophy-${level}_${skillName.replace(/\s+/g, '_')}.png`;
  };

  // Get the highest standing trophy earned for this skill (for the "Experience" column)
  const getHighestStandingTrophy = (skillName: string): { imageUrl: string; level: string } | null => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    
    // Standing trophy levels in order of preference (highest to lowest)
    const standingLevels = ['Transcendent', 'Exalted', 'Revered', 'Sublime', 'Expert', 'Broad'];
    
    for (const level of standingLevels) {
      const found = earnedTrophies.find((earned: TrophyData) => 
        earned.name.toLowerCase().includes(level.toLowerCase()) && 
        earned.name.toLowerCase().includes(skillName.toLowerCase())
      );
      if (found) return { imageUrl: found.imageUrl, level };
    }
    
    return null;
  };

  // Get the next trophy level to work towards for a given skill and current level
  const getNextTrophyLevel = (skillName: string, currentLevel: string): { level: string; imageUrl: string } | null => {
    // Trophy progression order (from lowest to highest)
    const progressionOrder = ['Broad', 'Expert', 'Sublime', 'Revered', 'Exalted', 'Transcendent', 'Ultimate', 'Incredible'];
    
    const currentIndex = progressionOrder.indexOf(currentLevel);
    if (currentIndex === -1 || currentIndex === progressionOrder.length - 1) {
      return null; // Already at highest level or invalid level
    }
    
    const nextLevel = progressionOrder[currentIndex + 1];
    const fallbackImageUrl = `https://yppedia.puzzlepirates.com/images/f/f4/Trophy-${nextLevel}_${skillName.replace(/\s+/g, '_')}.png`;
    
    return {
      level: nextLevel,
      imageUrl: TROPHY_INFO[nextLevel]?.ypediaImage || fallbackImageUrl
    };
  };

  if (!currentPirate) {
    return (
      <div className="container mx-auto px-4 py-6 space-y-6">
        <SubHeaderBanner title="Trophies" />
        <Card className="bg-transparent doodle-border">
          <CardContent className="pt-8 p-6 pb-8">
            <p className="text-center font-fell" style={{ color: '#76360C' }}>
              Please select a pirate from the search page to view their trophies.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6 space-y-6">
        <SubHeaderBanner title="Trophies" />
        <Card className="bg-transparent doodle-border">
          <CardContent className="pt-8 p-6 pb-8">
            <p className="text-center font-fell" style={{ color: '#76360C' }}>
              Loading trophies for {currentPirate.pirateName}...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const earnedTrophies = trophyData?.earnedTrophies || [];

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <SubHeaderBanner title="Piracy Trophies" />
      
      <Card className="bg-transparent doodle-border overflow-hidden">
        <CardContent className="p-0">
          {/* Table Header */}
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Header Row */}
              <div className="grid grid-cols-4 bg-[#E8D5B7] border-b-2 border-[#76360C]">
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Skill
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Ultimate
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Experience
                </div>
                <div className="p-2 font-fell-sc text-xs text-center" style={{ color: '#76360C' }}>
                  Incredible
                </div>
              </div>

              {/* Skill Rows */}
              {PIRACY_SKILLS.map((skill) => (
                <div key={skill.name} className="grid grid-cols-4 border-b border-[#76360C] hover:bg-[#F5E6D3]">
                  {/* Skill Name */}
                  <div className="p-3 font-fell text-sm text-center border-r border-[#76360C] flex items-center justify-center" style={{ color: '#76360C' }}>
                    {skill.name}
                  </div>

                  {/* Ultimate Trophy */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {isTrophyEarned(skill.name, 'Ultimate') ? (
                      <img
                        src={getTrophyImageUrl(skill.name, 'Ultimate')}
                        alt={`Ultimate ${skill.name}`}
                        className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                        onClick={() => setSelectedTrophy({ name: `Ultimate ${skill.name}`, skill: skill.skill, level: 'Ultimate' })}
                      />
                    ) : (
                      <div 
                        className="w-12 h-12 bg-gray-200 opacity-40 rounded border-2 border-dashed border-gray-400 flex items-center justify-center cursor-pointer hover:opacity-60 transition-opacity"
                        onClick={() => setSelectedTrophy({ name: `Ultimate ${skill.name}`, skill: skill.skill, level: 'Ultimate' })}
                      >
                        {TROPHY_INFO['Ultimate'] && (
                          <img
                            src={TROPHY_INFO['Ultimate'].ypediaImage}
                            alt={`Ultimate ${skill.name}`}
                            className="w-10 h-10 object-contain opacity-30"
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Highest Standing Trophy (Experience) */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {(() => {
                      const standingTrophy = getHighestStandingTrophy(skill.name);
                      return standingTrophy ? (
                        <img
                          src={standingTrophy.imageUrl}
                          alt={`${standingTrophy.level} ${skill.name}`}
                          className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                          onClick={() => setSelectedTrophy({ name: `${standingTrophy.level} ${skill.name}`, skill: skill.skill, level: standingTrophy.level })}
                        />
                      ) : (
                        <div 
                          className="w-12 h-12 bg-gray-200 opacity-40 rounded border-2 border-dashed border-gray-400 flex items-center justify-center cursor-pointer hover:opacity-60 transition-opacity"
                          onClick={() => setSelectedTrophy({ name: `Broad ${skill.name}`, skill: skill.skill, level: 'Broad' })}
                        >
                          {TROPHY_INFO['Broad'] && (
                            <img
                              src={TROPHY_INFO['Broad'].ypediaImage}
                              alt={`Standing ${skill.name}`}
                              className="w-10 h-10 object-contain opacity-30"
                            />
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Incredible Trophy */}
                  <div className="p-2 flex items-center justify-center">
                    {isTrophyEarned(skill.name, 'Incredible') ? (
                      <img
                        src={getTrophyImageUrl(skill.name, 'Incredible')}
                        alt={`Incredible ${skill.name}`}
                        className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                        onClick={() => setSelectedTrophy({ name: `Incredible ${skill.name}`, skill: skill.skill, level: 'Incredible' })}
                      />
                    ) : (
                      <div 
                        className="w-12 h-12 bg-gray-200 opacity-40 rounded border-2 border-dashed border-gray-400 flex items-center justify-center cursor-pointer hover:opacity-60 transition-opacity"
                        onClick={() => setSelectedTrophy({ name: `Incredible ${skill.name}`, skill: skill.skill, level: 'Incredible' })}
                      >
                        {TROPHY_INFO['Incredible'] && (
                          <img
                            src={TROPHY_INFO['Incredible'].ypediaImage}
                            alt={`Incredible ${skill.name}`}
                            className="w-10 h-10 object-contain opacity-30"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trophy Requirements Dialog */}
      <Dialog open={!!selectedTrophy} onOpenChange={() => setSelectedTrophy(null)}>
        <DialogContent className="bg-[#F5E6D3] border-2 border-[#76360C] max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-fell-sc text-xl text-center" style={{ color: '#76360C' }}>
              {selectedTrophy?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center p-6">
            {selectedTrophy && (
              <>
                <div className="flex gap-4 items-center mb-6">
                  {/* Current trophy (earned or target) */}
                  <div className="text-center">
                    {isTrophyEarned(selectedTrophy.name.replace(`${selectedTrophy.level} `, ''), selectedTrophy.level) ? (
                      <img
                        src={getTrophyImageUrl(selectedTrophy.name.replace(`${selectedTrophy.level} `, ''), selectedTrophy.level)}
                        alt={selectedTrophy.name}
                        className="w-20 h-20 mb-2 object-contain"
                        onError={(e) => {
                          // Fallback to YPPedia generic trophy image
                          e.currentTarget.src = TROPHY_INFO[selectedTrophy.level]?.ypediaImage || '';
                        }}
                      />
                    ) : (
                      <img
                        src={TROPHY_INFO[selectedTrophy.level]?.ypediaImage || ''}
                        alt={selectedTrophy.name}
                        className="w-20 h-20 mb-2 object-contain opacity-40 grayscale"
                      />
                    )}
                    <p className="text-xs font-fell" style={{ color: '#76360C' }}>
                      {isTrophyEarned(selectedTrophy.name.replace(`${selectedTrophy.level} `, ''), selectedTrophy.level) ? 'Earned Trophy' : 'Target Trophy'}
                    </p>
                  </div>
                  
                  {/* Next trophy to work towards */}
                  {(() => {
                    const skillName = selectedTrophy.name.replace(`${selectedTrophy.level} `, '');
                    const nextTrophy = getNextTrophyLevel(skillName, selectedTrophy.level);
                    
                    return nextTrophy ? (
                      <div className="text-center">
                        <img
                          src={nextTrophy.imageUrl}
                          alt={`${nextTrophy.level} ${skillName}`}
                          className="w-20 h-20 mb-2 object-contain opacity-40 grayscale"
                        />
                        <p className="text-xs font-fell" style={{ color: '#76360C' }}>Next: {nextTrophy.level}</p>
                      </div>
                    ) : null;
                  })()}
                </div>

                <div className="text-center max-w-md">
                  <h3 className="font-fell-sc text-lg mb-3" style={{ color: '#76360C' }}>
                    Requirements:
                  </h3>
                  <p className="font-fell text-sm mb-4" style={{ color: '#76360C' }}>
                    {TROPHY_INFO[selectedTrophy.level]?.requirement || `Achieve ${selectedTrophy.level} standing in ${selectedTrophy.skill}`}
                  </p>
                  
                  <div className="bg-[#E8D5B7] border border-[#76360C] rounded-lg p-3 mb-4">
                    <p className="font-fell text-sm" style={{ color: '#76360C' }}>
                      <strong>Skill:</strong> {selectedTrophy.skill}<br/>
                      <strong>Level:</strong> {selectedTrophy.level}
                    </p>
                  </div>

                  {isTrophyEarned(selectedTrophy.name.replace(`${selectedTrophy.level} `, ''), selectedTrophy.level) ? (
                    <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: 'rgba(118, 54, 12, 0.1)' }}>
                      <p className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                        ✓ Trophy Earned!
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 p-3 rounded-lg border-2 border-dashed border-[#76360C]" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                      <p className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                        Trophy Not Yet Earned
                      </p>
                      <p className="font-fell text-xs mt-1" style={{ color: '#666' }}>
                        Work on improving your {selectedTrophy.skill} skills to earn this trophy!
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}