import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Search, Award, Medal, Crown, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { usePirate } from "@/context/pirate-context";
import { apiRequest } from "@/lib/queryClient";

export default function TrophiesPage() {
  const { toast } = useToast();
  const { currentPirate, defaultPirateName, defaultOcean } = usePirate();
  const [isLoading, setIsLoading] = useState(false);
  const [trophies, setTrophies] = useState<any[]>([]);

  const searchTrophies = async () => {
    const pirateName = currentPirate?.pirateName || defaultPirateName;
    const ocean = currentPirate?.ocean || defaultOcean;

    if (!pirateName.trim()) {
      toast({
        title: "Error",
        description: "No pirate selected. Please search for a pirate first or set a default in settings.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      // This would fetch trophy data from the profile
      // For now, we'll show a placeholder
      toast({
        title: "Coming Soon",
        description: "Trophy parsing functionality will be added soon!",
      });
      
      // Placeholder trophy data based on current pirate
      setTrophies([
        {
          name: "Bilge Rat",
          description: "Achieved Legendary standing in Bilging",
          category: "Piracy",
          rarity: "legendary",
          icon: "🏆"
        },
        {
          name: "Sword Master",
          description: "Achieved Grand-Master standing in Sword Fighting",
          category: "Piracy", 
          rarity: "grand-master",
          icon: "⚔️"
        },
        {
          name: "Ultimate Forager",
          description: "Achieved Ultimate standing in Foraging",
          category: "Crafting",
          rarity: "ultimate",
          icon: "🌿"
        }
      ]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch trophies",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "ultimate": return "text-blue-600 bg-blue-50";
      case "legendary": return "text-purple-600 bg-purple-50";
      case "grand-master": return "text-green-600 bg-green-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case "ultimate": return <Crown className="text-blue-600" size={20} />;
      case "legendary": return <Trophy className="text-purple-600" size={20} />;
      case "grand-master": return <Medal className="text-green-600" size={20} />;
      default: return <Award className="text-gray-600" size={20} />;
    }
  };

  const displayPirateName = currentPirate?.pirateName || defaultPirateName;
  const displayOcean = currentPirate?.ocean || defaultOcean;

  return (
    <div className="space-y-6">
      {/* Current Pirate Info */}
      <div className="content-overlay rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Trophy className="text-ocean-teal text-xl" />
            <h1 className="text-2xl font-fell-sc font-bold text-slate-dark tracking-wide">PIRATE TROPHIES</h1>
          </div>
          
          <Button 
            onClick={searchTrophies}
            disabled={isLoading || !displayPirateName}
            className="bg-ocean-teal hover:bg-ocean-deep text-white"
          >
            {isLoading ? (
              <RefreshCw className="mr-2 animate-spin" size={16} />
            ) : (
              <Search className="mr-2" size={16} />
            )}
            {isLoading ? "Loading..." : "Load Trophies"}
          </Button>
        </div>

        {displayPirateName ? (
          <div className="bg-slate-light/50 rounded-lg p-4">
            <p className="text-slate-dark">
              <span className="font-semibold">Current Pirate:</span> {displayPirateName}
            </p>
            <p className="text-slate-medium text-sm">
              Ocean: {displayOcean.charAt(0).toUpperCase() + displayOcean.slice(1)}
            </p>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-amber-800 text-sm">
              No pirate selected. Go to Home to search for a pirate or set a default in Settings.
            </p>
          </div>
        )}
      </div>

      {/* Trophies Display */}
      {trophies.length > 0 && (
        <div className="content-overlay rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-fell-sc font-semibold text-slate-dark mb-4 flex items-center tracking-wide">
            <Award className="text-ocean-teal mr-2" />
            ACHIEVEMENTS & TROPHIES
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trophies.map((trophy, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between text-lg">
                    <span className="flex items-center">
                      {getRarityIcon(trophy.rarity)}
                      <span className="ml-2">{trophy.name}</span>
                    </span>
                    <span className="text-2xl">{trophy.icon}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="mb-3">
                    {trophy.description}
                  </CardDescription>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-slate-medium">
                      {trophy.category}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRarityColor(trophy.rarity)}`}>
                      {trophy.rarity}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {trophies.length === 0 && !isLoading && (
        <div className="content-overlay rounded-xl shadow-lg p-6">
          <div className="text-center py-8 text-slate-medium">
            <Trophy className="text-4xl mx-auto mb-4 text-slate-light" />
            <p>Search for a pirate to view their trophies and achievements</p>
          </div>
        </div>
      )}
    </div>
  );
}