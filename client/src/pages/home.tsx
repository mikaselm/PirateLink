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

      {/* Crew and Flag Advertisement */}
      <div>
        <SubHeaderBanner title="Join Our Crew" className="section-title" />
        <Card className="bg-transparent doodle-border doodle-shadow">
          <CardContent className="pt-6 p-6">
            <div className="text-center space-y-4">
              <p className="pirate-body-text text-lg font-semibold" style={{ color: '#76360C' }}>
                This app created by{' '}
                <a 
                  href="https://emerald.puzzlepirates.com/yoweb/pirate.wm?target=Mikassa" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ color: '#76360C' }}
                  className="underline font-semibold"
                >
                  Mikassa
                </a>
                {' '}of the Emerald Ocean
              </p>
              
              <div className="space-y-3">
                <p className="pirate-body-text" style={{ color: '#76360C' }}>
                  Captain of the crew{' '}
                  <a 
                    href="https://emerald.puzzlepirates.com/yoweb/crew/info.wm?crewid=5030222&classic=false" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ color: '#76360C' }}
                    className="underline font-semibold"
                  >
                    Unevolved Atlanteans
                  </a>
                </p>
                
                <p className="pirate-body-text" style={{ color: '#76360C' }}>
                  and of the flag{' '}
                  <a 
                    href="https://emerald.puzzlepirates.com/yoweb/flag/info.wm?flagid=10007105&classic=false" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ color: '#76360C' }}
                    className="underline font-semibold"
                  >
                    High Spirits
                  </a>
                </p>
              </div>
              
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="pirate-body-text text-sm" style={{ color: '#76360C' }}>
                  <strong>New pirates looking for a crew?</strong><br />
                  Contact Mikassa or any senior officer for an invite!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}