import PirateProfileDisplay from "@/components/pirate-profile-display";
import RecentSearches from "@/components/recent-searches";
import { usePirate } from "@/context/pirate-context";
import { Button } from "@/components/ui/button";
import { Search, User } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const { currentPirate, setCurrentPirate, defaultPirateName, defaultOcean } = usePirate();

  const handleSearchSelect = async (pirateName: string, ocean: string) => {
    try {
      const response = await fetch(`/api/pirate-profile?pirateName=${encodeURIComponent(pirateName)}&ocean=${ocean}`);
      const data = await response.json();
      setCurrentPirate({
        html: data.html,
        profileUrl: data.profileUrl,
        pirateName: pirateName,
        ocean: ocean,
        reputations: data.reputations,
        skills: data.skills
      });
    } catch (error) {
      console.error("Failed to load pirate from recent search:", error);
    }
  };

  const handleCloseProfile = () => {
    setCurrentPirate(null);
  };

  const loadDefaultPirate = async () => {
    if (defaultPirateName && defaultOcean) {
      // Auto-load the default pirate
      try {
        const response = await fetch(`/api/pirate-profile?pirateName=${encodeURIComponent(defaultPirateName)}&ocean=${defaultOcean}`);
        const data = await response.json();
        setCurrentPirate({
          html: data.html,
          profileUrl: data.profileUrl,
          pirateName: defaultPirateName,
          ocean: defaultOcean,
          reputations: data.reputations,
          skills: data.skills
        });
      } catch (error) {
        console.error("Failed to load default pirate:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {!currentPirate && defaultPirateName ? (
        <Card className="content-overlay">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="text-ocean-teal" />
              <span>Welcome Back!</span>
            </CardTitle>
            <CardDescription>
              Load your default pirate: {defaultPirateName} ({defaultOcean})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={loadDefaultPirate}
              className="w-full bg-ocean-teal hover:bg-ocean-deep text-white"
            >
              <Search className="mr-2" size={16} />
              Load {defaultPirateName}
            </Button>
          </CardContent>
        </Card>
      ) : !currentPirate ? (
        <Card className="content-overlay">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="text-ocean-teal" />
              <span>No Pirate Selected</span>
            </CardTitle>
            <CardDescription>
              Set a default pirate in Settings or use Recent Searches below
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}
      
      {currentPirate && (
        <PirateProfileDisplay 
          profileData={currentPirate}
          onClose={handleCloseProfile}
        />
      )}

      <RecentSearches onSearchSelect={handleSearchSelect} />
    </div>
  );
}