import { useState } from "react";
import { usePirate } from "@/context/pirate-context";
import { useQuery } from "@tanstack/react-query";
import SubHeaderBanner from "@/components/subheader-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { type TrophyData, getYPPediaTrophyImageUrl, normalizeTrophyName } from "@shared/schema";
import { getTrophyInfo, ULTIMATE_TROPHIES, EXPERIENCE_TROPHIES, INCREDIBLE_TROPHIES, SKILLS_WITHOUT_INCREDIBLE_TROPHIES } from "@/data/trophyData";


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
  { name: 'Rumble', skill: 'Rumble' }, // Added Rumble
  { name: 'Treasure Hauler', skill: 'Treasure Haul' },
];

// Trophy URLs mapping from YPPedia CSV data
const TROPHY_URLS: Record<string, Record<string, string>> = {
  'Ultimate': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/f/fd/Trophy-Ultimate_Battle_Navigator.png',
    'Bilger': 'https://yppedia.puzzlepirates.com/images/2/28/Trophy-Ultimate_Bilger.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/0/01/Trophy-Ultimate_Carpenter.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/9/95/Trophy-Ultimate_Gunner.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/d/df/Trophy-Ultimate_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/1/18/Trophy-Ultimate_Rigger.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/e/e1/Trophy-Ultimate_Sailor.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/3/3f/Trophy-Ultimate_Swordfighter.png',
    'Rumble': 'https://yppedia.puzzlepirates.com/images/3/3f/Trophy-Ultimate_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/f/fe/Trophy-Ultimate_Treasure_Hauler.png',
  },
  'Incredible': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/6/68/Trophy-Iron_Coils.png', // Using similar style trophies
    'Bilger': 'https://yppedia.puzzlepirates.com/images/1/1a/Trophy-Oaken_Token_of_Bilge.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/5/5d/Trophy-Steel_Coils.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/6/68/Trophy-Iron_Coils.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/d/df/Trophy-Ultimate_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/6/61/Trophy-Oaken_Token_of_Rigging.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/a/a2/Trophy-Oaken_Token_of_Sails.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/3/3f/Trophy-Ultimate_Swordfighter.png', // Placeholder for Swordfighter
    'Rumble': 'https://yppedia.puzzlepirates.com/images/3/3f/Trophy-Ultimate_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/7/71/Trophy-Coffin_Carpenter.png',
  },
  'Broad': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/8/82/Trophy-Broad_Battle_Navigator.png',
    'Bilger': 'https://yppedia.puzzlepirates.com/images/0/0a/Trophy-Broad_Bilger.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/c/ce/Trophy-Broad_Carpenter.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/4/45/Trophy-Broad_Gunner.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/e/e4/Trophy-Broad_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/b/b4/Trophy-Broad_Rigger.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/a/a7/Trophy-Broad_Sailor.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/f/f3/Trophy-Broad_Swordfighter.png',
    'Rumble': 'https://yppedia.puzzlepirates.com/images/f/f3/Trophy-Broad_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/d/d6/Trophy-Broad_Treasure_Hauler.png',
  },
  'Expert': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/7/7c/Trophy-Expert_Battle_Navigator.png',
    'Bilger': 'https://yppedia.puzzlepirates.com/images/d/dc/Trophy-Expert_Bilger.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/5/5f/Trophy-Expert_Carpenter.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/1/13/Trophy-Expert_Gunner.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/c/c2/Trophy-Expert_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/3/38/Trophy-Expert_Rigger.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/9/91/Trophy-Expert_Sailor.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/e/e5/Trophy-Expert_Swordfighter.png',
    'Rumble': 'https://yppedia.puzzlepirates.com/images/e/e5/Trophy-Expert_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/b/b0/Trophy-Expert_Treasure_Hauler.png',
  },
  'Sublime': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/a/a3/Trophy-Sublime_Battle_Navigator.png',
    'Bilger': 'https://yppedia.puzzlepirates.com/images/0/07/Trophy-Sublime_Bilger.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/6/63/Trophy-Sublime_Carpenter.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/f/f0/Trophy-Sublime_Gunner.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/1/1e/Trophy-Sublime_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/7/73/Trophy-Sublime_Rigger.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/5/56/Trophy-Sublime_Sailor.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/2/27/Trophy-Sublime_Swordfighter.png',
    'Rumble': 'https://yppedia.puzzlepirates.com/images/2/27/Trophy-Sublime_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/e/ea/Trophy-Sublime_Treasure_Hauler.png',
  },
  'Revered': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/4/4b/Trophy-Revered_Battle_Navigator.png',
    'Bilger': 'https://yppedia.puzzlepirates.com/images/c/c1/Trophy-Revered_Bilger.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/9/9b/Trophy-Revered_Carpenter.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/8/8c/Trophy-Revered_Gunner.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/b/be/Trophy-Revered_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/a/a0/Trophy-Revered_Rigger.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/f/f8/Trophy-Revered_Sailor.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/6/68/Trophy-Revered_Swordfighter.png',
    'Rumble': 'https://yppedia.puzzlepirates.com/images/6/68/Trophy-Revered_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/2/25/Trophy-Revered_Treasure_Hauler.png',
  },
  'Exalted': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/7/7f/Trophy-Exalted_Battle_Navigator.png',
    'Bilger': 'https://yppedia.puzzlepirates.com/images/4/4f/Trophy-Exalted_Bilger.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/c/c0/Trophy-Exalted_Carpenter.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/5/51/Trophy-Exalted_Gunner.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/e/e8/Trophy-Exalted_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/d/d3/Trophy-Exalted_Rigger.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/8/8f/Trophy-Exalted_Sailor.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/1/1a/Trophy-Exalted_Swordfighter.png',
    'Rumble': 'https://yppedia.puzzlepirates.com/images/1/1a/Trophy-Exalted_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/f/fb/Trophy-Exalted_Treasure_Hauler.png',
  },
  'Transcendent': {
    'Battle Navigator': 'https://yppedia.puzzlepirates.com/images/0/03/Trophy-Transcendent_Battle_Navigator.png',
    'Bilger': 'https://yppedia.puzzlepirates.com/images/2/22/Trophy-Transcendent_Bilger.png',
    'Carpenter': 'https://yppedia.puzzlepirates.com/images/3/33/Trophy-Transcendent_Carpenter.png',
    'Gunner': 'https://yppedia.puzzlepirates.com/images/e/ec/Trophy-Transcendent_Gunner.png',
    'Navigator': 'https://yppedia.puzzlepirates.com/images/a/ab/Trophy-Transcendent_Navigator.png',
    'Rigger': 'https://yppedia.puzzlepirates.com/images/9/94/Trophy-Transcendent_Rigger.png',
    'Sailor': 'https://yppedia.puzzlepirates.com/images/b/bb/Trophy-Transcendent_Sailor.png',
    'Swordfighter': 'https://yppedia.puzzlepirates.com/images/4/44/Trophy-Transcendent_Swordfighter.png',
    'Rumble': 'https://yppedia.puzzlepirates.com/images/4/44/Trophy-Transcendent_Swordfighter.png', // Placeholder for Rumble
    'Treasure Hauler': 'https://yppedia.puzzlepirates.com/images/6/60/Trophy-Transcendent_Treasure_Hauler.png',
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

    if (level === '#1') {
      // For #1 trophies, look for the exact pattern
      return earnedTrophies.some((earned: TrophyData) => 
        earned.name === `#1 ${skillName}`
      );
    }

    const trophyName = `${level} ${skillName}`;
    return earnedTrophies.some((earned: TrophyData) => 
      earned.name.toLowerCase().includes(trophyName.toLowerCase()) ||
      trophyName.toLowerCase().includes(earned.name.toLowerCase())
    );
  };

  // Get trophy image URL from our comprehensive data structure
  const getTrophyImageUrl = (skillName: string, level: string): string | null => {
    if (level === '#1') {
      // For #1 trophies, construct the image path
      const safeName = skillName.replace(/\s+/g, '_');
      return `/attached_assets/Trophy Images/Trophy-1_${safeName}.png`;
    }
    if (level === 'Ultimate') {
      return ULTIMATE_TROPHIES[skillName]?.imageUrl || null;
    }
    if (level === 'Incredible') {
      // Check if an Incredible trophy exists for this skill
      return !SKILLS_WITHOUT_INCREDIBLE_TROPHIES.includes(skillName) ? (INCREDIBLE_TROPHIES[skillName]?.imageUrl || null) : null;
    }
    if (EXPERIENCE_TROPHIES[level]) {
      return EXPERIENCE_TROPHIES[level][skillName]?.imageUrl || null;
    }
    // Fallback to old URLs structure if exists
    return TROPHY_URLS[level]?.[skillName] || null;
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

  // Get the highest experience trophy earned for this skill (medal-style ribbons)
  const getHighestExperienceTrophy = (skillName: string): { imageUrl: string; level: string } | null => {
    const earnedTrophies = trophyData?.earnedTrophies || [];

    // Experience trophy levels in order of preference (highest to lowest)
    const experienceLevels = ['Transcendent', 'Exalted', 'Revered', 'Sublime', 'Expert', 'Broad'];

    for (const level of experienceLevels) {
      const isEarned = earnedTrophies.some((earned: TrophyData) => 
        earned.name.toLowerCase().includes(level.toLowerCase()) && 
        earned.name.toLowerCase().includes(skillName.toLowerCase())
      );
      if (isEarned) {
        const imageUrl = getTrophyImageUrl(skillName, level);
        if (imageUrl) {
          return { imageUrl, level };
        }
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

    const imageUrl = getTrophyImageUrl(skillName, nextLevel);
    if (imageUrl) {
      return { level: nextLevel, imageUrl };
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
  const earnedTrophyNames = earnedTrophies.map((t: TrophyData) => t.name);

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
                  Highest Experience
                </div>
                <div className="p-2 font-fell-sc text-xs text-center border-r border-[#76360C]" style={{ color: '#76360C' }}>
                  Incredible
                </div>
                <div className="p-2 font-fell-sc text-xs text-center" style={{ color: '#76360C' }}>
                  Tokening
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
                      // Check for #1 trophy first, then fall back to Ultimate
                      const hasNumber1 = isTrophyEarned(skill.name, '#1');
                      const displayLevel = hasNumber1 ? '#1' : 'Ultimate';
                      const imageUrl = getTrophyImageUrl(skill.name, displayLevel);
                      const isEarned = hasNumber1 || isTrophyEarned(skill.name, 'Ultimate');

                      return imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={`${displayLevel} ${skill.name}`}
                          className={`w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform ${!isEarned ? 'opacity-30' : ''}`}
                          style={{ 
                            filter: isEarned 
                              ? (hasNumber1 ? 'sepia(0.1) saturate(1.2) brightness(1.1) hue-rotate(10deg)' : 'sepia(0.3) saturate(0.8) brightness(0.9)')
                              : 'sepia(0.8) saturate(0.6) brightness(0.7) grayscale(0.3)' 
                          }}
                          onClick={() => setSelectedTrophy({ name: `${displayLevel} ${skill.name}`, skill: skill.skill, level: displayLevel })}
                        />
                      ) : (
                        <div 
                          className="w-12 h-12 flex items-center justify-center cursor-pointer"
                          onClick={() => setSelectedTrophy({ name: `${displayLevel} ${skill.name}`, skill: skill.skill, level: displayLevel })}
                        >
                          <span className="text-gray-400 text-xs">No Image</span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Highest Experience Trophy */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {(() => {
                      const highestTrophy = getHighestExperienceTrophy(skill.name);

                      if (highestTrophy) {
                        return (
                          <img
                            src={highestTrophy.imageUrl}
                            alt={`${highestTrophy.level} ${skill.name}`}
                            className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform"
                            style={{ 
                              filter: 'sepia(0.3) saturate(0.8) brightness(0.9)' 
                            }}
                            onClick={() => setSelectedTrophy({ name: `${highestTrophy.level} ${skill.name}`, skill: skill.skill, level: highestTrophy.level })}
                          />
                        );
                      }

                      // Show a Broad trophy in faded state if no experience trophies earned
                      const broadImageUrl = getTrophyImageUrl(skill.name, 'Broad');
                      return broadImageUrl ? (
                        <img
                          src={broadImageUrl}
                          alt={`Broad ${skill.name}`}
                          className="w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform opacity-30"
                          style={{ 
                            filter: 'sepia(0.8) saturate(0.6) brightness(0.7) grayscale(0.3)' 
                          }}
                          onClick={() => setSelectedTrophy({ name: `Broad ${skill.name}`, skill: skill.skill, level: 'Broad' })}
                        />
                      ) : (
                        <div 
                          className="w-12 h-12 flex items-center justify-center cursor-pointer"
                          onClick={() => setSelectedTrophy({ name: `Broad ${skill.name}`, skill: skill.skill, level: 'Broad' })}
                        >
                          <span className="text-gray-400 text-xs">No Trophy</span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Incredible Trophy */}
                  <div className="p-2 border-r border-[#76360C] flex items-center justify-center">
                    {(() => {
                      // Check if this skill has an Incredible trophy available
                      const hasIncredibleTrophy = !SKILLS_WITHOUT_INCREDIBLE_TROPHIES.includes(skill.name);
                      
                      if (!hasIncredibleTrophy) {
                        return (
                          <div className="w-12 h-12 flex items-center justify-center">
                            <span className="text-gray-400 text-xs text-center">No Trophy Available</span>
                          </div>
                        );
                      }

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
                              : 'sepia(0.8) saturate(0.6) brightness(0.7) grayscale(0.3)' 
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

                  {/* Tokening Column */}
                  <div className="p-2 flex items-center justify-center">
                    {(() => {
                      // Tokening trophy hierarchy for each skill (higher rank = better trophy)
                      const tokeningHierarchy: Record<string, Record<string, number>> = {
                        'Bilger': {
                          "Oaken Token of Bilge": 1,
                          "Seal of Bilge": 2,
                          "Pillars of Bilge": 3,
                          "Token of Water": 4,
                          "Water Marble": 5,
                          "Towers of Water": 6,
                          "Token of the Pump": 7,
                          "Seal of the Pump": 8,
                          "Spires of the Pump": 9
                        },
                        'Carpenter': {
                          "Oaken Token of Carpentry": 1,
                          "Seal of Carpentry": 2,
                          "Pillars of Carpentry": 3,
                          "Token of Wood": 4,
                          "Wooden Stair": 5,
                          "Towers of Wood": 6,
                          "Token of the Hammer": 7,
                          "Seal of the Hammer": 8,
                          "Spires of the Hammer": 9
                        },
                        'Rigger': {
                          "Oaken Token of Rigging": 1,
                          "Seal of Rigging": 2,
                          "Pillars of Rigging": 3,
                          "Token of Rope": 4,
                          "Rope Knot": 5,
                          "Towers of Rope": 6,
                          "Token of the Sheets": 7,
                          "Seal of the Sheets": 8,
                          "Spires of the Sheets": 9
                        },
                        'Sailor': {
                          "Oaken Token of Sails": 1,
                          "Seal of Sails": 2,
                          "Pillars of Sails": 3,
                          "Token of Wind": 4,
                          "Wind Marble": 5,
                          "Towers of Wind": 6,
                          "Token of the Tackle": 7,
                          "Seal of the Tackle": 8,
                          "Spires of the Tackle": 9
                        }
                      };

                      // Check if this skill has tokening trophies
                      const skillTokens = tokeningHierarchy[skill.name];
                      if (!skillTokens) {
                        return (
                          <div className="w-12 h-12 flex items-center justify-center">
                            <span className="text-gray-400 text-xs text-center">No Token Available</span>
                          </div>
                        );
                      }

                      const earnedTrophies = trophyData?.earnedTrophies || [];
                      let bestToken = null;
                      let bestRank = 0;
                      let isEarned = false;

                      // Find the highest-ranked tokening trophy earned for this skill
                      for (const [trophyName, rank] of Object.entries(skillTokens)) {
                        const hasToken = earnedTrophies.some((earned: TrophyData) => 
                          earned.name.toLowerCase().includes(trophyName.toLowerCase())
                        );
                        
                        if (hasToken && rank > bestRank) {
                          bestToken = trophyName;
                          bestRank = rank;
                          isEarned = true;
                        }
                      }

                      // If no token earned, show the lowest-rank token (Oaken Token) in greyed out state
                      const displayTokenName = bestToken || Object.keys(skillTokens)[0];
                      const safeName = displayTokenName.replace(/\s+/g, '_').replace(/'/g, '');
                      const imageUrl = `/attached_assets/Trophy Images/Trophy-${safeName}.png`;

                      return (
                        <img
                          src={imageUrl}
                          alt={displayTokenName}
                          className={`w-12 h-12 object-contain cursor-pointer hover:scale-110 transition-transform ${!isEarned ? 'opacity-30' : ''}`}
                          style={{ 
                            filter: isEarned 
                              ? 'none' 
                              : 'sepia(0.8) saturate(0.6) brightness(0.7) grayscale(0.3)' 
                          }}
                          onClick={() => setSelectedTrophy({ name: displayTokenName, skill: skill.skill, level: 'Tokening' })}
                          onError={(e) => {
                            // If image fails to load, show placeholder
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.innerHTML = `
                                <div class="w-12 h-12 flex items-center justify-center">
                                  <span class="text-gray-400 text-xs">No Image</span>
                                </div>
                              `;
                            }
                          }}
                        />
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
                    {(() => {
                      if (selectedTrophy.level === '#1') {
                        return `Achieve #1 ranking on the ocean in ${selectedTrophy.skill}`;
                      }
                      const trophyInfo = getTrophyInfo(selectedTrophy.name);
                      return trophyInfo?.requirements || `Achieve ${selectedTrophy.level} standing in ${selectedTrophy.skill}`;
                    })()}
                  </p>

                  <div className="bg-[#E8D5B7] border border-[#76360C] rounded-lg p-3 mb-4">
                    <p className="font-fell text-sm" style={{ color: '#76360C' }}>
                      <strong>Skill:</strong> {selectedTrophy.skill}<br/>
                      <strong>Level:</strong> {selectedTrophy.level}
                    </p>
                  </div>

                  {isTrophyEarned(selectedTrophy.name.replace(`${selectedTrophy.level} `, ''), selectedTrophy.level) ? (
                    <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: selectedTrophy.level === '#1' ? 'rgba(255, 215, 0, 0.2)' : 'rgba(118, 54, 12, 0.1)' }}>
                      <p className="font-fell font-bold text-sm" style={{ color: selectedTrophy.level === '#1' ? '#DAA520' : '#76360C' }}>
                        {selectedTrophy.level === '#1' ? '🏆 #1 Trophy Earned!' : 'Trophy Earned!'}
                      </p>
                      {selectedTrophy.level === '#1' && (
                        <p className="font-fell text-xs mt-1" style={{ color: '#B8860B' }}>
                          You are ranked #1 on the ocean for this skill!
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 p-3 rounded-lg border-2 border-dashed border-[#76360C]" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                      <p className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                        Trophy Not Yet Earned
                      </p>
                      <p className="font-fell text-xs mt-1" style={{ color: '#666' }}>
                        {selectedTrophy.level === '#1' 
                          ? `Achieve #1 ranking on the ocean in ${selectedTrophy.skill} to earn this trophy!`
                          : `Work on improving your ${selectedTrophy.skill} skills to earn this trophy!`
                        }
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