import { usePirate } from "@/context/pirate-context";
import { useQuery } from "@tanstack/react-query";
import SubHeaderBanner from "@/components/subheader-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TROPHY_CATEGORIES, YPPEDIA_TROPHY_IMAGES, type TrophyData } from "@shared/schema";

export default function TrophiesPage() {
  const { currentPirate } = usePirate();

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
      
      {Object.entries(TROPHY_CATEGORIES).map(([categoryKey, category]) => (
        <Card key={categoryKey} className="bg-transparent doodle-border">
          <CardHeader>
            <CardTitle className="font-fell-sc text-lg" style={{ color: '#76360C' }}>
              {category.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {category.trophies.map((trophy) => {
                const isEarned = earnedTrophies.some((earned: TrophyData) => 
                  earned.name.toLowerCase().includes(trophy.toLowerCase().replace(/\s+/g, '').replace(/'/g, ''))
                );
                
                const trophyImageUrl = YPPEDIA_TROPHY_IMAGES[trophy] || 
                  earnedTrophies.find((earned: TrophyData) => 
                    earned.name.toLowerCase().includes(trophy.toLowerCase().replace(/\s+/g, '').replace(/'/g, ''))
                  )?.imageUrl;
                
                return (
                  <div 
                    key={trophy}
                    className="text-center p-3 rounded-lg transition-colors flex flex-col items-center"
                    style={{ 
                      backgroundColor: 'rgba(118, 54, 12, 0.05)',
                      border: `1px solid ${isEarned ? '#76360C' : '#ccc'}`
                    }}
                  >
                    {trophyImageUrl && (
                      <img
                        src={trophyImageUrl}
                        alt={trophy}
                        className="w-12 h-12 mb-2 object-contain"
                        style={{ 
                          opacity: isEarned ? 1 : 0.4,
                          filter: isEarned ? 'none' : 'grayscale(100%)'
                        }}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    )}
                    <div 
                      className="text-sm font-fell"
                      style={{ 
                        color: isEarned ? '#76360C' : '#999',
                        fontWeight: isEarned ? 'bold' : 'normal'
                      }}
                    >
                      {trophy}
                    </div>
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
    </div>
  );
}