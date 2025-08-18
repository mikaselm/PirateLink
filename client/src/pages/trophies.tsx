import { useState } from "react";
import { usePirate } from "@/context/pirate-context";
import { useQuery } from "@tanstack/react-query";
import SubHeaderBanner from "@/components/subheader-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { type TrophyData, getYPPediaTrophyImageUrl, normalizeTrophyName } from "@shared/schema";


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

// Trophy requirements and local image URLs 
const TROPHY_INFO: Record<string, { requirement: string; localImage: string }> = {
  // Ultimate trophies
  'Ultimate': {
    requirement: 'Achieve Ultimate standing in the skill.',
    localImage: '/public-objects/Trophy-Ultimate.png'
  },
  // Incredible trophies  
  'Incredible': {
    requirement: 'Achieve Incredible standing in the skill.',
    localImage: '/public-objects/Trophy-Incredible.png'
  },
  // Standing trophies
  'Transcendent': {
    requirement: 'Achieve Transcendent standing in the skill.',
    localImage: '/public-objects/Trophy-Transcendent.png'
  },
  'Exalted': {
    requirement: 'Achieve Exalted standing in the skill.',
    localImage: '/public-objects/Trophy-Exalted.png'
  },
  'Revered': {
    requirement: 'Achieve Revered standing in the skill.',
    localImage: '/public-objects/Trophy-Revered.png'
  },
  'Sublime': {
    requirement: 'Achieve Sublime standing in the skill.',
    localImage: '/public-objects/Trophy-Sublime.png'
  },
  'Expert': {
    requirement: 'Achieve Expert standing in the skill.',
    localImage: '/public-objects/Trophy-Expert.png'
  },
  'Broad': {
    requirement: 'Achieve Broad standing in the skill.',
    localImage: '/public-objects/Trophy-Broad.png'
  }
};

// Helper function to get trophy colors
const getTrophyColor = (level: string): string => {
  const colors: Record<string, string> = {
    'Ultimate': '#5F9CFB',      // Blue
    'Incredible': '#93D4D7',    // Light Blue  
    'Transcendent': '#ACDABC',  // Light Green
    'Exalted': '#C5E3A0',       // Green
    'Revered': '#DFE786',       // Yellow-Green
    'Sublime': '#E0BC83',       // Yellow
    'Expert': '#DDA87D',        // Orange
    'Broad': '#DA9477'          // Light Orange
  };
  return colors[level] || '#888';
};

export default function TrophiesPage() {
  const { currentPirate } = usePirate();
  const [selectedTrophy, setSelectedTrophy] = useState<{ name: string; skill: string; level: string } | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const { data: trophyData, isLoading, refetch } = useQuery({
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

  const handleExtractTrophies = async () => {
    if (!currentPirate?.pirateName || !currentPirate?.ocean) return;

    setIsExtracting(true);
    try {
      const response = await fetch('/api/extract-trophy-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pirate: currentPirate.pirateName,
          ocean: currentPirate.ocean
        })
      });

      if (response.ok) {
        // Refresh trophy data after extraction
        refetch();
      }
    } catch (error) {
      console.error('Failed to extract trophies:', error);
    } finally {
      setIsExtracting(false);
    }
  };

  // Check if a specific trophy level is earned for a skill
  const isTrophyEarned = (skillName: string, level: string): boolean => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    const trophyName = `${level} ${skillName}`;

    return earnedTrophies.some((earned: TrophyData) => 
      earned.name.toLowerCase().includes(trophyName.toLowerCase()) ||
      trophyName.toLowerCase().includes(earned.name.toLowerCase())
    );
  };

  // Get trophy image URL using YPPedia data
  const getTrophyImageUrl = (skillName: string, level: string): string | null => {
    const trophyName = `${level} ${skillName}`;
    return getYPPediaTrophyImageUrl(trophyName);
  };

  // Check if we have a real trophy image for this trophy
  const hasRealTrophyImage = (skillName: string, level: string): boolean => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    const isEarned = earnedTrophies.some((trophy: TrophyData) => 
      normalizeTrophyName(trophy.name).toLowerCase().includes(`${level.toLowerCase()} ${skillName.toLowerCase()}`) ||
      `${level.toLowerCase()} ${skillName.toLowerCase()}`.includes(normalizeTrophyName(trophy.name).toLowerCase())
    );

    // Also check if YPPedia has an image for this trophy
    const hasYPPediaImage = getTrophyImageUrl(skillName, level) !== null;

    return isEarned && hasYPPediaImage;
  };

  // Create a simple SVG trophy representation
  const createTrophySVG = (level: string, isGeneric: boolean = false): string => {
    const colors: Record<string, string> = {
      'Ultimate': '#5F9CFB',      // Blue
      'Incredible': '#93D4D7',    // Light Blue  
      'Transcendent': '#ACDABC',  // Light Green
      'Exalted': '#C5E3A0',       // Green
      'Revered': '#DFE786',       // Yellow-Green
      'Sublime': '#E0BC83',       // Yellow
      'Expert': '#DDA87D',        // Orange
      'Broad': '#DA9477'          // Light Orange
    };

    const color = colors[level] || '#888';
    const opacity = isGeneric ? '0.6' : '1';

    return `data:image/svg+xml,${encodeURIComponent(`
      <svg width="48" height="48" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="20" r="12" fill="${color}" opacity="${opacity}" stroke="#333" stroke-width="2"/>
        <rect x="20" y="30" width="8" height="12" fill="${color}" opacity="${opacity}" stroke="#333" stroke-width="2"/>
        <rect x="16" y="40" width="16" height="4" fill="${color}" opacity="${opacity}" stroke="#333" stroke-width="2"/>
        <text x="24" y="25" text-anchor="middle" font-size="8" fill="#333">${level.charAt(0)}</text>
      </svg>
    `)}`;
  };

  // Get the highest standing trophy earned for this skill (for the "Experience" column)
  const getHighestStandingTrophy = (skillName: string): { imageUrl: string; level: string } | null => {
    const earnedTrophies = trophyData?.earnedTrophies || [];

    // Standing trophy levels in order of preference (highest to lowest)
    const standingLevels = ['Transcendent', 'Exalted', 'Revered', 'Sublime', 'Expert', 'Broad'];

    for (const level of standingLevels) {
      const isEarned = earnedTrophies.some((earned: TrophyData) => 
        earned.name.toLowerCase().includes(level.toLowerCase()) && 
        earned.name.toLowerCase().includes(skillName.toLowerCase())
      );
      if (isEarned) {
        return { 
          imageUrl: getTrophyImageUrl(skillName, level), 
          level 
        };
      }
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

    return {
      level: nextLevel,
      imageUrl: getTrophyImageUrl(skillName, nextLevel)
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

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="text-sm text-gray-600 font-fell">
          Showing trophies for <span className="font-semibold">{currentPirate.pirateName}</span> on {currentPirate.ocean}
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refetch()}
            disabled={isLoading}
            className="bg-blue-50 border-blue-200 hover:bg-blue-100"
          >
            Refresh
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleExtractTrophies}
            disabled={isExtracting}
            className="bg-yellow-50 border-yellow-200 hover:bg-yellow-100"
          >
            {isExtracting ? 'Extracting...' : 'Extract Images'}
          </Button>
        </div>
      </div>

      <Card className="bg-transparent doodle-border overflow-hidden">
        <CardContent className="p-0">
          {/* Table Header */}
          <div className="overflow-x-auto">
            <div className="min-w-full">
              {/* Header Row */}
              <div className="grid grid-cols-5 bg-[#E8D5B7] border-b-2 border-[#76360C]">
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Skill
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Ultimate
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Experience
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Standing
                </div>
                <div className="p-2 font-fell-sc text-xs text-center" style={{ color: '#76360C' }}>
                  Incredible
                </div>
              </div>

              {/* Skill Rows */}
              {PIRACY_SKILLS.map((skill) => (
                <div key={skill.name} className="grid grid-cols-5 border-b border-[#76360C] hover:bg-[#F5E6D3]">
                  {/* Skill Name */}
                  <div className="p-3 font-fell text-sm text-center border-r border-[#76360C] flex items-center justify-center" style={{ color: '#76360C' }}>
                    {skill.name}
                  </div>

                  {/* Ultimate Trophy */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {(() => {
                      const imageUrl = getTrophyImageUrl(skill.name, 'Ultimate');
                      const isEarned = isTrophyEarned(skill.name, 'Ultimate');

                      return imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`Ultimate ${skill.name}`}
                          className={`w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform ${!isEarned ? 'opacity-30' : ''}`}
                          style={{ 
                            filter: isEarned 
                              ? 'sepia(0.3) saturate(0.8) brightness(0.9)' 
                              : 'sepia(0.8) saturate(0.6) brightness(0.7) grayscale(0.3)' 
                          }}
                          onClick={() => setSelectedTrophy({ name: `Ultimate ${skill.name}`, skill: skill.skill, level: 'Ultimate' })}
                        />
                      ) : (
                        <div 
                          className="w-12 h-12 flex items-center justify-center cursor-pointer"
                          onClick={() => setSelectedTrophy({ name: `Ultimate ${skill.name}`, skill: skill.skill, level: 'Ultimate' })}
                        >
                          <span className="text-gray-400 text-xs">No Image</span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Experience Trophy (medal-like, earned for experience above Broad) */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {(() => {
                      // Check for experience-based "Broad" trophies which look like medals
                      const isBroadEarned = earnedTrophies.some((earned: TrophyData) => 
                        earned.name.toLowerCase().includes('broad') && 
                        earned.name.toLowerCase().includes(skill.name.toLowerCase())
                      );

                      if (isBroadEarned) {
                        const imageUrl = getTrophyImageUrl(skill.name, 'Broad');
                        return imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={`Broad ${skill.name}`}
                            className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                            onClick={() => setSelectedTrophy({ name: `Broad ${skill.name}`, skill: skill.skill, level: 'Broad' })}
                          />
                        ) : (
                          <div className="w-12 h-12 flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-yellow-400 border-2 border-yellow-600 flex items-center justify-center text-xs font-bold">
                              B
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div className="w-12 h-12 flex items-center justify-center cursor-pointer">
                          <span className="text-gray-400 text-xs">None</span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Standing Trophy (highest standing achievement) */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {(() => {
                      const standingTrophy = getHighestStandingTrophy(skill.name);
                      if (standingTrophy && standingTrophy.imageUrl) {
                        return (
                          <img
                            src={standingTrophy.imageUrl}
                            alt={`${standingTrophy.level} ${skill.name}`}
                            className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                            onClick={() => setSelectedTrophy({ name: `${standingTrophy.level} ${skill.name}`, skill: skill.skill, level: standingTrophy.level })}
                          />
                        );
                      }

                      return (
                        <div 
                          className="w-12 h-12 flex items-center justify-center cursor-pointer"
                          onClick={() => setSelectedTrophy({ name: `Expert ${skill.name}`, skill: skill.skill, level: 'Expert' })}
                        >
                          <span className="text-gray-400 text-xs">None</span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Incredible Trophy */}
                  <div className="p-2 flex items-center justify-center">
                    {(() => {
                      const imageUrl = getTrophyImageUrl(skill.name, 'Incredible');
                      const isEarned = isTrophyEarned(skill.name, 'Incredible');

                      return imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`Incredible ${skill.name}`}
                          className={`w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform ${!isEarned ? 'opacity-30' : ''}`}
                          style={{ 
                            filter: isEarned 
                              ? 'none' 
                              : 'sepia(1.2) saturate(0.4) brightness(0.6) hue-rotate(30deg)' 
                          }}
                          onClick={() => setSelectedTrophy({ name: `Incredible ${skill.name}`, skill: skill.skill, level: 'Incredible' })}
                        />
                      ) : (
                        <div 
                          className="w-12 h-12 flex items-center justify-center cursor-pointer"
                          onClick={() => setSelectedTrophy({ name: `Incredible ${skill.name}`, skill: skill.skill, level: 'Incredible' })}
                        >
                          <span className="text-gray-400 text-xs">No Image</span>
                        </div>
                      );
                    })()}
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
                    {(() => {
                      const skillName = selectedTrophy.name.replace(`${selectedTrophy.level} `, '');
                      const imageUrl = getTrophyImageUrl(skillName, selectedTrophy.level);
                      const isEarned = isTrophyEarned(skillName, selectedTrophy.level);

                      return imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={selectedTrophy.name}
                          className={`w-20 h-20 mb-2 object-contain ${!isEarned ? 'opacity-40' : ''}`}
                          style={{ 
                            filter: selectedTrophy.level === 'Ultimate' 
                              ? (isEarned 
                                ? 'sepia(0.3) saturate(0.8) brightness(0.9)' 
                                : 'sepia(0.8) saturate(0.6) brightness(0.7) grayscale(0.3)')
                              : (isEarned ? 'none' : 'grayscale(1)')
                          }}
                        />
                      ) : (
                        <div className="w-20 h-20 mb-2 flex items-center justify-center bg-gray-100 border border-gray-300 rounded">
                          <span className="text-gray-400 text-xs">No Image</span>
                        </div>
                      );
                    })()}
                    <p className="text-xs font-fell" style={{ color: '#76360C' }}>
                      {isTrophyEarned(selectedTrophy.name.replace(`${selectedTrophy.level} `, ''), selectedTrophy.level) ? 'Earned Trophy' : 'Target Trophy'}
                    </p>
                  </div>

                  {/* Next trophy to work towards */}
                  {(() => {
                    const skillName = selectedTrophy.name.replace(`${selectedTrophy.level} `, '');
                    const nextTrophy = getNextTrophyLevel(skillName, selectedTrophy.level);

                    if (nextTrophy) {
                      const imageUrl = getTrophyImageUrl(skillName, nextTrophy.level);

                      return imageUrl ? (
                        <div className="text-center">
                          <img
                            src={imageUrl}
                            alt={`${nextTrophy.level} ${skillName}`}
                            className="w-20 h-20 mb-2 object-contain opacity-40 grayscale"
                            style={{ 
                              filter: nextTrophy.level === 'Ultimate' 
                                ? 'sepia(0.8) saturate(0.6) brightness(0.7) grayscale(0.3) opacity(0.4)' 
                                : 'grayscale(1) opacity(0.4)' 
                            }}
                          />
                          <p className="text-xs font-fell" style={{ color: '#76360C' }}>Next: {nextTrophy.level}</p>
                        </div>
                      ) : null;
                    }

                    return null;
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
                        Trophy Earned!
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