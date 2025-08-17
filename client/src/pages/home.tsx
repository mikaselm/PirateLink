import { useEffect } from "react";
import { usePirate } from "@/context/pirate-context";
import SubHeaderBanner from "@/components/subheader-banner";
import SkillsGauge from "@/components/skills-gauge";
import ReputationGauge from "@/components/reputation-gauge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import MapStainCard from "@/components/map-stain-card"; // Assuming MapStainCard is imported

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

  if (!currentPirate) {
    return (
      <div className="space-y-6">
        <Card className="bg-transparent doodle-border doodle-shadow">
          <CardHeader>
            <CardTitle className="font-fell-sc text-lg tracking-wide doodle-text" style={{ color: '#76360C' }}
                       data-text="NO PIRATE PROFILE">
              NO PIRATE PROFILE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-fell" style={{ color: '#76360C' }}>
              Configure your default pirate in Settings to get started
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }



  return (
    <div className="space-y-6">
      {/* Reputation Section */}
      {currentPirate.reputations && Object.keys(currentPirate.reputations).length > 0 && (
        <div>
          <SubHeaderBanner title="Reputation" />
          <Card className="bg-transparent doodle-border">
            <CardContent className="pt-8 p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 justify-items-center">
                {Object.entries(currentPirate.reputations).map(([category, skills]) => (
                  <React.Fragment key={category}>
                    {Object.entries(skills as any).map(([skillName, skillData]) => (
                      <div key={skillName} className="w-full max-w-[150px] min-w-[120px]">
                        <MapStainCard className="h-full">
                          <div className="text-center">
                            <h4 className="font-fell-sc text-sm tracking-wide mb-2 text-parchment-dark">
                              {skillName.toUpperCase()}
                            </h4>
                            <div className="flex justify-center mb-2">
                              <ReputationGauge
                                skillName={skillName}
                                skill={(skillData as any)?.standing}
                              />
                            </div>
                          </div>
                        </MapStainCard>
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Skills Section */}
      {currentPirate.skills && (
        <div>
          <SubHeaderBanner title="Skills" />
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