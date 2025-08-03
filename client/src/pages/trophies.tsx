import { usePirate } from "@/context/pirate-context";
import { useQuery } from "@tanstack/react-query";
import SubHeaderBanner from "@/components/subheader-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TROPHY_CATEGORIES } from "@shared/schema";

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
                const isEarned = earnedTrophies.some((earned: string) => 
                  earned.toLowerCase().includes(trophy.toLowerCase().replace(/\s+/g, '').replace(/'/g, ''))
                );
                
                return (
                  <div 
                    key={trophy}
                    className="text-center p-3 rounded-lg transition-colors"
                    style={{ 
                      backgroundColor: 'rgba(118, 54, 12, 0.05)',
                      border: `1px solid ${isEarned ? '#76360C' : '#ccc'}`
                    }}
                  >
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
            <div className="text-sm font-fell" style={{ color: '#76360C' }}>
              Raw trophy names found: {earnedTrophies.join(', ')}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}