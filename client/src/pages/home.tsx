import { useEffect } from "react";
import PirateProfileDisplay from "@/components/pirate-profile-display";
import { usePirate } from "@/context/pirate-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const { currentPirate, setCurrentPirate, defaultPirateName, defaultOcean } = usePirate();

  // Auto-load default pirate on mount
  useEffect(() => {
    const loadDefaultPirate = async () => {
      if (defaultPirateName && defaultOcean && !currentPirate) {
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

    loadDefaultPirate();
  }, [defaultPirateName, defaultOcean, currentPirate, setCurrentPirate]);

  const handleCloseProfile = () => {
    setCurrentPirate(null);
  };

  return (
    <div className="space-y-6">
      {currentPirate ? (
        <PirateProfileDisplay 
          profileData={currentPirate}
          onClose={handleCloseProfile}
        />
      ) : (
        <Card className="content-overlay">
          <CardHeader>
            <CardTitle className="font-fell-sc text-lg tracking-wide">
              No Pirate Profile
            </CardTitle>
            <CardDescription className="font-fell">
              Configure your default pirate in Settings to get started
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}