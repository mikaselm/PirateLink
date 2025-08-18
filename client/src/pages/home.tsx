import { useEffect, useState } from "react";
import { usePirate } from "@/context/pirate-context";
import SubHeaderBanner from "@/components/subheader-banner";
import SkillsGauge from "@/components/skills-gauge";
import ReputationGauge from "@/components/reputation-gauge";
import PirateSearchForm from "@/components/pirate-search-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import MapStainCard from "@/components/map-stain-card"; // Assuming MapStainCard is imported

export default function Home() {
  const { currentPirate, setCurrentPirate, defaultPirateName, defaultOcean } = usePirate();
  const [isSearchDialogOpen, setIsSearchDialogOpen] = useState(false);

  const handleProfileFound = (data: any) => {
    setCurrentPirate(data);
    setIsSearchDialogOpen(false);
  };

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

  if (!currentPirate) {
    return (
      <div className="space-y-6">
        <Card className="bg-transparent doodle-border doodle-shadow">
          <CardHeader>
            <CardTitle className="pirate-title-text doodle-text" data-text="NO PIRATE PROFILE">
              NO PIRATE PROFILE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="pirate-body-text">
              Configure your default pirate in Settings to get started
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }



  return (
    <div className="space-y-6 piracy-skills-page-container">
      {/* Pirate Header */}
      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-6 p-4 text-center">
          <Dialog open={isSearchDialogOpen} onOpenChange={setIsSearchDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="ghost" 
                className="text-2xl font-bold hover:bg-parchment-light/20 transition-colors"
              >
                <div className="flex flex-col items-center space-y-1">
                  <span className="pirate-header-text">{currentPirate.pirateName}</span>
                  <span className="pirate-small-text text-sm opacity-70">
                    {currentPirate.ocean} ocean
                  </span>
                  <span className="text-xs opacity-50">Click to change pirate</span>
                </div>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Search for a Different Pirate</DialogTitle>
              </DialogHeader>
              <PirateSearchForm onProfileFound={handleProfileFound} />
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Reputation Section */}
      {currentPirate.reputations && Object.keys(currentPirate.reputations).length > 0 && (
        <div>
          <SubHeaderBanner title="Reputation" className="section-title" />
          <Card className="bg-transparent doodle-border">
            <CardContent className="pt-8 p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 justify-items-center">
                {Object.entries(currentPirate.reputations).map(([skillName, skillData]) => (
                  <div key={skillName} className="w-full max-w-[150px] min-w-[120px]">
                    <ReputationGauge
                      skillName={skillName}
                      skill={skillData}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Skills Section */}
      {currentPirate.skills && (
        <div>
          <SubHeaderBanner title="Skills" className="section-title" />
          <Card className="bg-transparent doodle-border">
            <CardContent className="pt-8 p-4">
              <SkillsGauge skills={currentPirate.skills} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}