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
      {/* Reputation Section */}
      {currentPirate.reputations && Object.keys(currentPirate.reputations).length > 0 && (
        <div>
          <SubHeaderBanner title="Reputation" className="section-title" />
          <Card className="bg-transparent doodle-border">
            <CardContent className="pt-8 p-4">
              <div className="flex flex-wrap justify-center gap-4">
                {Object.entries(currentPirate.reputations).map(([skillName, skillData]) => (
                  <div key={skillName} className="w-[150px] min-w-[120px]">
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

      {/* Disclaimer - Positioned at bottom with clear visibility */}
      <div className="w-full mt-16 mb-12 py-6 px-4 text-center border-t-2" 
           style={{ 
             borderColor: '#76360C', 
             backgroundColor: 'rgba(253, 247, 241, 0.8)',
             borderRadius: '8px'
           }}>
        <p className="font-fell" style={{ 
          color: '#76360C', 
          fontWeight: 'bold', 
          fontSize: '14px',
          lineHeight: '1.5'
        }}>
          Yohoho Puzzle Pirates is a trademark of Grey Havens. This app is not endorsed or sponsored by Grey Havens.
        </p>
      </div>
    </div>
  );
}