import { useEffect } from "react";
import { usePirate } from "@/context/pirate-context";
import SubHeaderBanner from "@/components/subheader-banner";
import SkillsGauge from "@/components/skills-gauge";
import ReputationGauge from "@/components/reputation-gauge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
        <Card className="bg-transparent border-parchment-medium">
          <CardHeader>
            <CardTitle className="font-fell-sc text-lg tracking-wide" style={{ color: '#2c1810' }}>
              NO PIRATE PROFILE
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-fell" style={{ color: '#4a3728' }}>
              Configure your default pirate in Settings to get started
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Reputation Section */}
      {currentPirate.reputations && Object.keys(currentPirate.reputations).length > 0 && (
        <>
          <SubHeaderBanner title="Reputation" />
          <Card className="bg-transparent border-parchment-medium">
            <CardContent className="p-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.entries(currentPirate.reputations).map(([category, skills]) => 
                  Object.entries(skills as any).map(([skillName, skillData]) => (
                    <ReputationGauge 
                      key={`${category}-${skillName}`}
                      skillName={skillName}
                      skill={skillData}
                    />
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Skills Section */}
      {currentPirate.skills && (
        <>
          <SubHeaderBanner title="Skills" />
          <Card className="bg-transparent border-parchment-medium">
            <CardContent className="p-4">
              <SkillsGauge skills={currentPirate.skills} />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}