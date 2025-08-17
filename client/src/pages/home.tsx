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
    <div className="main-content">
      {/* Reputation Section */}
      {currentPirate.reputations && Object.keys(currentPirate.reputations).length > 0 && (
        <>
          <SubHeaderBanner title="Reputation" />
          <Card className="card-section">
            <CardContent className="card-content">
              <div className="skills-grid">
                {Object.entries(currentPirate.reputations).map(([skillName, skillData]) => (
                  <ReputationGauge 
                    key={skillName}
                    skillName={skillName}
                    skill={skillData}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Skills Section */}
      {currentPirate.skills && (
        <>
          <SubHeaderBanner title="Skills" />
          <Card className="card-section">
            <CardContent className="card-content">
              <SkillsGauge skills={currentPirate.skills} />
            </CardContent>
          </Card>
        </>
      )}


    </div>
  );
}