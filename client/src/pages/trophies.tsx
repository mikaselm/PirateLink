import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Search, User, Anchor, Award, Medal, Crown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PUZZLE_PIRATES_OCEANS } from "@shared/schema";

export default function TrophiesPage() {
  const { toast } = useToast();
  const [pirateName, setPirateName] = useState("");
  const [ocean, setOcean] = useState("emerald");
  const [isLoading, setIsLoading] = useState(false);
  const [trophies, setTrophies] = useState<any[]>([]);

  const searchTrophies = async () => {
    if (!pirateName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a pirate name",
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
      
      // Placeholder trophy data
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

  return (
    <div className="space-y-6">
      {/* Search Section */}
      <div className="content-overlay rounded-xl shadow-lg p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Trophy className="text-ocean-teal text-xl" />
          <h1 className="text-2xl font-bold text-slate-dark">Pirate Trophies</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-dark mb-2">
              <User className="inline text-ocean-teal mr-1" size={16} />
              Pirate Name
            </label>
            <Input
              placeholder="Enter pirate name"
              value={pirateName}
              onChange={(e) => setPirateName(e.target.value)}
              className="focus:ring-ocean-teal focus:border-ocean-teal"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-dark mb-2">
              <Anchor className="inline text-ocean-teal mr-1" size={16} />
              Ocean
            </label>
            <Select value={ocean} onValueChange={setOcean}>
              <SelectTrigger className="focus:ring-ocean-teal focus:border-ocean-teal">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PUZZLE_PIRATES_OCEANS.map((oceanOption) => (
                  <SelectItem key={oceanOption.value} value={oceanOption.value}>
                    {oceanOption.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end">
            <Button 
              onClick={searchTrophies}
              disabled={isLoading}
              className="w-full bg-ocean-teal hover:bg-ocean-deep text-white"
            >
              <Search className="mr-2" size={16} />
              {isLoading ? "Searching..." : "Search Trophies"}
            </Button>
          </div>
        </div>
      </div>

      {/* Trophies Display */}
      {trophies.length > 0 && (
        <div className="content-overlay rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-slate-dark mb-4 flex items-center">
            <Award className="text-ocean-teal mr-2" />
            Achievements & Trophies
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