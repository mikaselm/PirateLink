import { useState } from "react";
import { usePirate } from "@/context/pirate-context";
import { useQuery } from "@tanstack/react-query";
import SubHeaderBanner from "@/components/subheader-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { type TrophyPageData, type RecentTrophy, getYPPediaTrophyImageUrl, normalizeTrophyName } from "@shared/schema";
import { RefreshCw, Trophy, Star, Calendar, TrendingUp } from "lucide-react";

// Assuming DataCredits component is defined elsewhere and imported
// import DataCredits from "@/components/data-credits"; 

// Placeholder for DataCredits component if not provided externally
const DataCredits = ({ showMantid, className }: { showMantid?: boolean; className?: string }) => (
  <div className={`text-center text-sm text-gray-500 ${className || ''}`}>
    {showMantid && (
      <p>
        Data for trophies is sourced from <a href="https://www.mantid.org/" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-500">mantid.org</a>.
      </p>
    )}
  </div>
);

export default function EnhancedTrophiesPage() {
  const { currentPirate } = usePirate();
  const [selectedTrophy, setSelectedTrophy] = useState<RecentTrophy | null>(null);

  const { data: trophyData, isLoading, refetch } = useQuery({
    queryKey: ['pirate-trophies', currentPirate?.pirateName, currentPirate?.ocean],
    queryFn: async (): Promise<TrophyPageData> => {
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
    }
  };

  const formatLastUpdated = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes === 1) return '1 minute ago';
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  if (!currentPirate) {
    return (
      <div className="min-h-screen bg-parchment text-ink">
        <SubHeaderBanner title="Trophy Collection" />
        <div className="p-6 text-center">
          <p className="text-lg">Please search for a pirate first to view their trophy collection.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-parchment text-ink">
      <SubHeaderBanner title="Trophy Collection" />

      <div className="p-6 space-y-6">
        {/* Pirate Profile Section */}
        <Card className="bg-weathered-wood border-wood-dark">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-pirate-gold">
                {currentPirate.pirateName}
              </h2>
              <Badge variant="outline" className="bg-ocean text-white border-ocean">
                {currentPirate.ocean.charAt(0).toUpperCase() + currentPirate.ocean.slice(1)} Ocean
              </Badge>
            </div>

            {/* Trophy Statistics */}
            {trophyData?.statistics && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center bg-parchment p-3 rounded border border-wood-dark">
                  <div className="text-2xl font-bold text-pirate-gold">
                    {trophyData.statistics.obtainable}
                  </div>
                  <div className="text-sm text-gray-600">Obtainable</div>
                  <div className="text-xs text-gray-500">/ {600}</div>
                </div>

                <div className="text-center bg-parchment p-3 rounded border border-wood-dark">
                  <div className="text-2xl font-bold text-ocean">
                    {trophyData.statistics.historical}
                  </div>
                  <div className="text-sm text-gray-600">Historical</div>
                  <div className="text-xs text-gray-500">/ {682}</div>
                </div>

                <div className="text-center bg-parchment p-3 rounded border border-wood-dark">
                  <div className="text-2xl font-bold text-ink">
                    {trophyData.statistics.total}
                  </div>
                  <div className="text-sm text-gray-600">Total</div>
                  <div className="text-xs text-gray-500">/ {1282}</div>
                </div>

                <div className="text-center bg-parchment p-3 rounded border border-wood-dark">
                  <div className="text-2xl font-bold text-pirate-gold flex items-center justify-center gap-1">
                    {trophyData.statistics.reputationPercentage}%
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div className="text-sm text-gray-600">Reputation</div>
                  <div className="text-xs text-gray-500">Based on trophies</div>
                </div>
              </div>
            )}

            {/* Last Updated & Actions */}
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Last updated: {trophyData?.statistics?.lastUpdated ? formatLastUpdated(trophyData.statistics.lastUpdated) : 'Never'}
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => refetch()}
                  disabled={isLoading}
                  className="bg-ocean text-white border-ocean hover:bg-ocean-dark"
                >
                  <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
                  Update
                </Button>

                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleExtractTrophies}
                  className="bg-pirate-gold text-ink border-pirate-gold hover:bg-yellow-400"
                >
                  <Trophy className="w-4 h-4 mr-1" />
                  Extract Images
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Trophies Section */}
        {trophyData?.recentTrophies && trophyData.recentTrophies.length > 0 && (
          <Card className="bg-weathered-wood border-wood-dark">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-pirate-gold">
                <Star className="w-5 h-5" />
                Most Recent Trophies
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 md:grid-cols-10 gap-3">
                {trophyData.recentTrophies.map((trophy, index) => (
                  <div 
                    key={index}
                    className="text-center cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => setSelectedTrophy(trophy)}
                  >
                    <div className="w-12 h-12 mx-auto mb-1 bg-parchment border border-wood-dark rounded flex items-center justify-center overflow-hidden">
                      {(() => {
                        // Try to get YPPedia image URL first
                        const yppediaUrl = getYPPediaTrophyImageUrl(trophy.name);
                        const displayUrl = yppediaUrl || trophy.imageUrl;
                        
                        return (
                          <img 
                            src={displayUrl} 
                            alt={trophy.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              // Fallback to a colored circle if image fails to load
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                parent.innerHTML = `
                                  <div class="w-8 h-8 rounded-full bg-pirate-gold flex items-center justify-center">
                                    <span class="text-xs font-bold text-ink">${trophy.name.charAt(0)}</span>
                                  </div>
                                `;
                              }
                            }}
                          />
                        );
                      })()}
                    </div>
                    <div className="text-[10px] text-gray-600 leading-tight">
                      {trophy.name.length > 12 ? `${trophy.name.substring(0, 12)}...` : trophy.name}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="text-center py-8">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-pirate-gold" />
            <p className="text-gray-600">Loading trophy collection...</p>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && (!trophyData?.earnedTrophies || trophyData.earnedTrophies.length === 0) && (
          <Card className="bg-weathered-wood border-wood-dark">
            <CardContent className="p-8 text-center">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold mb-2">No Trophies Found</h3>
              <p className="text-gray-600 mb-4">
                This pirate doesn't have any trophies yet, or there was an issue loading them.
              </p>
              <Button onClick={() => refetch()} className="bg-ocean text-white hover:bg-ocean-dark">
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Trophy Detail Modal */}
      <Dialog open={!!selectedTrophy} onOpenChange={() => setSelectedTrophy(null)}>
        <DialogContent className="bg-weathered-wood border-wood-dark">
          <DialogHeader>
            <DialogTitle className="text-pirate-gold">Trophy Details</DialogTitle>
          </DialogHeader>

          {selectedTrophy && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-parchment border border-wood-dark rounded flex items-center justify-center overflow-hidden">
                  {(() => {
                    // Try to get YPPedia image URL first
                    const yppediaUrl = getYPPediaTrophyImageUrl(selectedTrophy.name);
                    const displayUrl = yppediaUrl || selectedTrophy.imageUrl;
                    
                    return (
                      <img 
                        src={displayUrl} 
                        alt={selectedTrophy.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div class="w-12 h-12 rounded-full bg-pirate-gold flex items-center justify-center">
                                <span class="text-lg font-bold text-ink">${selectedTrophy.name.charAt(0)}</span>
                              </div>
                            `;
                          }
                        }}
                      />
                    );
                  })()}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-ink">{selectedTrophy.name}</h3>
                  <p className="text-sm text-gray-600">
                    Earned: {selectedTrophy.earnedDate ? formatLastUpdated(selectedTrophy.earnedDate) : 'Unknown date'}
                  </p>
                </div>
              </div>

              <div className="bg-parchment p-4 rounded border border-wood-dark">
                <h4 className="font-medium mb-2">Trophy Information</h4>
                <p className="text-sm text-gray-600">
                  This trophy represents an achievement in Puzzle Pirates. Trophy requirements and details 
                  can be found on YPPedia or the official Puzzle Pirates website.
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

        {/* Data Credits */}
        <DataCredits showMantid={true} className="mt-6" />
      </div>
    </div>
  );
}