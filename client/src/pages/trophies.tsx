import { useState } from "react";
import { usePirate } from "@/context/pirate-context";
import { useQuery } from "@tanstack/react-query";
import SubHeaderBanner from "@/components/subheader-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SKILLS_TROPHY_CATEGORIES, type TrophyData, type Trophy } from "@shared/schema";

export default function TrophiesPage() {
  const { currentPirate } = usePirate();
  const [selectedTrophy, setSelectedTrophy] = useState<Trophy | null>(null);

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

  // Check if a trophy is earned based on the pirate's current skills
  const isTrophyEarned = (trophy: Trophy): boolean => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    
    // Check if trophy name appears in earned trophies (from actual trophy page)
    return earnedTrophies.some((earned: TrophyData) => 
      earned.name.toLowerCase().includes(trophy.name.toLowerCase().replace(/\s+/g, '').replace(/'/g, '')) ||
      trophy.name.toLowerCase().includes(earned.name.toLowerCase().replace(/\s+/g, '').replace(/'/g, ''))
    );
  };

  // Get the real image URL from earned trophies if available
  const getTrophyImageUrl = (trophy: Trophy): string => {
    const earnedTrophies = trophyData?.earnedTrophies || [];
    
    // Find matching earned trophy with real image URL
    const earnedTrophy = earnedTrophies.find((earned: TrophyData) => 
      earned.name.toLowerCase().includes(trophy.name.toLowerCase().replace(/\s+/g, '').replace(/'/g, '')) ||
      trophy.name.toLowerCase().includes(earned.name.toLowerCase().replace(/\s+/g, '').replace(/'/g, ''))
    );
    
    // Use real image URL if found, otherwise use placeholder
    return earnedTrophy?.imageUrl || trophy.imageUrl;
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
      <SubHeaderBanner title="Trophies" />
      
      {Object.entries(SKILLS_TROPHY_CATEGORIES).map(([categoryKey, category]) => (
        <Card key={categoryKey} className="bg-transparent doodle-border">
          <CardHeader>
            <CardTitle className="font-fell-sc text-lg" style={{ color: '#76360C' }}>
              {category.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {category.trophies.map((trophy) => {
                const isEarned = isTrophyEarned(trophy);
                
                return (
                  <div 
                    key={trophy.name}
                    className="text-center p-4 rounded-lg transition-all cursor-pointer hover:scale-105 flex flex-col items-center"
                    style={{ 
                      backgroundColor: 'rgba(118, 54, 12, 0.05)',
                      border: `2px solid ${isEarned ? '#76360C' : '#ccc'}`
                    }}
                    onClick={() => setSelectedTrophy(trophy)}
                    data-testid={`trophy-${trophy.name.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <img
                      src={getTrophyImageUrl(trophy)}
                      alt={trophy.name}
                      className="w-16 h-16 mb-3 object-contain transition-all"
                      style={{ 
                        opacity: isEarned ? 1 : 0.4,
                        filter: isEarned ? 'none' : 'grayscale(100%)'
                      }}
                      onError={(e) => {
                        console.log('Failed to load trophy image:', getTrophyImageUrl(trophy));
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div 
                      className="text-sm font-fell font-bold text-center"
                      style={{ 
                        color: isEarned ? '#76360C' : '#999'
                      }}
                    >
                      {trophy.name}
                    </div>
                    {isEarned && (
                      <div className="text-xs font-fell mt-1" style={{ color: '#76360C' }}>
                        ✓ Earned
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ))}
      
      {earnedTrophies.length > 0 && (
        <Card className="bg-transparent doodle-border">
          <CardHeader>
            <CardTitle className="font-fell-sc text-lg" style={{ color: '#76360C' }}>
              Earned Trophies ({earnedTrophies.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {earnedTrophies.map((trophy: TrophyData, index: number) => (
                <div key={index} className="text-center p-2 rounded-lg" style={{ backgroundColor: 'rgba(118, 54, 12, 0.1)' }}>
                  {trophy.imageUrl && (
                    <img
                      src={trophy.imageUrl}
                      alt={trophy.name}
                      className="w-16 h-16 mx-auto mb-2 object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="text-xs font-fell font-bold" style={{ color: '#76360C' }}>
                    {trophy.name}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
                  src={getTrophyImageUrl(selectedTrophy)}
                  alt={selectedTrophy.name}
                  className="w-24 h-24 mb-4 object-contain"
                  style={{ 
                    opacity: isTrophyEarned(selectedTrophy) ? 1 : 0.4,
                    filter: isTrophyEarned(selectedTrophy) ? 'none' : 'grayscale(100%)'
                  }}
                  onError={(e) => {
                    console.log('Failed to load dialog trophy image:', getTrophyImageUrl(selectedTrophy));
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="text-center">
                  <h3 className="font-fell-sc text-lg mb-2" style={{ color: '#76360C' }}>
                    Requirements:
                  </h3>
                  <p className="font-fell text-sm" style={{ color: '#76360C' }}>
                    {selectedTrophy.requirement}
                  </p>
                  {isTrophyEarned(selectedTrophy) && (
                    <div className="mt-4 p-2 rounded-lg" style={{ backgroundColor: 'rgba(118, 54, 12, 0.1)' }}>
                      <p className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                        ✓ Trophy Earned!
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