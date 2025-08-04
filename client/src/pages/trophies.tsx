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

// Trophy levels in order
const TROPHY_LEVELS = [
  { name: 'Ultimate', color: '#5F9CFB' },
  { name: 'Incredible', color: '#C877E8' },
  { name: 'Broad', color: '#DFE786' },
  { name: 'Expert', color: '#ACDABC' },
  { name: 'Sublime', color: '#F0C674' },
  { name: 'Revered', color: '#E06C75' },
  { name: 'Exalted', color: '#7FB3D3' },
  { name: 'Transcendent', color: '#C5A3E8' }
];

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

  // Get the highest experience trophy earned for this skill (for the "Incredible" column)
  const getHighestExperienceTrophy = (skillName: string): string | null => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    
    // Experience trophy keywords in order of preference
    const experienceLevels = ['Frenetic', 'Cursed', 'Greedy', 'Atlantean', 'Spectral'];
    
    for (const level of experienceLevels) {
      const found = earnedTrophies.find((earned: TrophyData) => 
        earned.name.toLowerCase().includes(level.toLowerCase()) && 
        earned.name.toLowerCase().includes(skillName.toLowerCase())
      );
      if (found) return found.imageUrl;
    }
    
    return null;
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
              <div className="grid grid-cols-11 bg-[#E8D5B7] border-b-2 border-[#76360C]">
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Skill
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Ultimate
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  #1
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Broad
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Expert
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Sublime
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Revered
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Exalted
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Transcendent
                </div>
                <div className="p-2 font-fell-sc text-xs text-center" style={{ color: '#76360C' }}>
                  Incredible
                </div>
              </div>

              {/* Skill Rows */}
              {PIRACY_SKILLS.map((skill) => (
                <div key={skill.name} className="grid grid-cols-11 border-b border-[#76360C] hover:bg-[#F5E6D3]">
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
                      <div className="w-12 h-12 bg-gray-200 opacity-40 rounded border-2 border-dashed border-gray-400 flex items-center justify-center">
                        <span className="text-xs text-gray-500">✗</span>
                      </div>
                    )}
                  </div>

                  {/* #1 Experience Trophy */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {(() => {
                      const expImageUrl = getHighestExperienceTrophy(skill.name);
                      return expImageUrl ? (
                        <img
                          src={expImageUrl}
                          alt={`Experience ${skill.name}`}
                          className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 opacity-40 rounded border-2 border-dashed border-gray-400 flex items-center justify-center">
                          <span className="text-xs text-gray-500">✗</span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Other Standing Trophies */}
                  {['Broad', 'Expert', 'Sublime', 'Revered', 'Exalted', 'Transcendent'].map((level) => (
                    <div key={level} className="p-2 border-r border-[#76360C] flex items-center justify-center">
                      {isTrophyEarned(skill.name, level) ? (
                        <img
                          src={getTrophyImageUrl(skill.name, level)}
                          alt={`${level} ${skill.name}`}
                          className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                          onClick={() => setSelectedTrophy({ name: `${level} ${skill.name}`, skill: skill.skill, level })}
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 opacity-40 rounded border-2 border-dashed border-gray-400 flex items-center justify-center">
                          <span className="text-xs text-gray-500">✗</span>
                        </div>
                      )}
                    </div>
                  ))}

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
                      <div className="w-12 h-12 bg-gray-200 opacity-40 rounded border-2 border-dashed border-gray-400 flex items-center justify-center">
                        <span className="text-xs text-gray-500">✗</span>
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
        <DialogContent className="bg-[#F5E6D3] border-2 border-[#76360C] max-w-md">
          <DialogHeader>
            <DialogTitle className="font-fell-sc text-xl text-center" style={{ color: '#76360C' }}>
              {selectedTrophy?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center p-6">
            {selectedTrophy && (
              <>
                <img
                  src={getTrophyImageUrl(selectedTrophy.name.replace(`${selectedTrophy.level} `, ''), selectedTrophy.level)}
                  alt={selectedTrophy.name}
                  className="w-24 h-24 mb-4 object-contain"
                />
                <div className="text-center">
                  <h3 className="font-fell-sc text-lg mb-2" style={{ color: '#76360C' }}>
                    Requirements:
                  </h3>
                  <p className="font-fell text-sm" style={{ color: '#76360C' }}>
                    Achieve {selectedTrophy.level} standing in {selectedTrophy.skill}
                  </p>
                  <div className="mt-4 p-2 rounded-lg" style={{ backgroundColor: 'rgba(118, 54, 12, 0.1)' }}>
                    <p className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                      ✓ Trophy Earned!
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}