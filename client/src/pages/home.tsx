import { useEffect } from "react";
import { usePirate } from "@/context/pirate-context";
import SubHeaderBanner from "@/components/subheader-banner";
import SkillsGauge from "@/components/skills-gauge";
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
    <div className="space-y-4">
      {/* Reputation Section */}
      {currentPirate.reputations && Object.keys(currentPirate.reputations).length > 0 && (
        <>
          <SubHeaderBanner title="Reputation" />
          <Card className="bg-transparent border-parchment-medium">
            <CardContent className="p-4">
              {Object.entries(currentPirate.reputations).map(([category, skills]) => (
                <div key={category} className="mb-4">
                  <h3 className="font-fell-sc text-base tracking-wide mb-3" style={{ color: '#2c1810' }}>
                    {category.toUpperCase()}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(skills as any).map(([skillName, skillData]) => (
                      <div key={skillName} className="bg-transparent rounded-md p-3 text-center">
                        <div className="text-xs font-medium mb-2 truncate flex items-center justify-center" style={{ color: '#2c1810' }}>
                          {skillName}
                        </div>
                        
                        <div className="relative flex justify-center mb-2">
                          <svg width={80} height={50} className="overflow-visible">
                            {/* Fan gauge background */}
                            <path
                              d={`M 10 40 A 30 30 0 0 1 70 40`}
                              fill="none"
                              stroke="#e5e7eb"
                              strokeWidth="8"
                              strokeLinecap="round"
                            />
                            
                            {/* Progress arc */}
                            <path
                              d={`M 10 40 A 30 30 0 0 1 70 40`}
                              fill="none"
                              stroke={(skillData as any)?.standing?.color || "#D16B6B"}
                              strokeWidth="8"
                              strokeLinecap="round"
                              strokeDasharray={`${((skillData as any)?.standing?.level || 1) / 12 * 94.2} 94.2`}
                            />
                            
                            {/* Center dot */}
                            <circle cx={40} cy={40} r="3" fill="#2c1810" />
                            
                            {/* Needle */}
                            <line
                              x1={40}
                              y1={40}
                              x2={40 + 25 * Math.cos((180 - ((skillData as any)?.standing?.level || 1 - 1) / 11 * 180) * Math.PI / 180)}
                              y2={40 - 25 * Math.sin((180 - ((skillData as any)?.standing?.level || 1 - 1) / 11 * 180) * Math.PI / 180)}
                              stroke="#2c1810"
                              strokeWidth="2"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                        
                        <div className="text-xs font-medium" style={{ color: (skillData as any)?.standing?.color || "#D16B6B" }}>
                          {(skillData as any)?.standing?.name || "Unknown"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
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