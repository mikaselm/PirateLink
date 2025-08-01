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
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.entries(currentPirate.reputations).map(([category, skills]) => 
                  Object.entries(skills as any).map(([skillName, skillData]) => {
                    const size = 80;
                    const strokeWidth = 8;
                    const radius = (size - strokeWidth) / 2;
                    const center = size / 2;
                    
                    const level = (skillData as any)?.standing?.level || 1;
                    const color = (skillData as any)?.standing?.color || "#D16B6B";
                    const name = (skillData as any)?.standing?.name || "Unknown";
                    
                    // Calculate needle position (flipped so level 1 is on left, level 12 on right)
                    const angle = (1 - (level - 1) / 11) * 180;
                    const needleAngle = angle * (Math.PI / 180);
                    const needleLength = radius - 5;
                    const needleX = center + needleLength * Math.cos(needleAngle);
                    const needleY = center - needleLength * Math.sin(needleAngle);

                    // Standing levels with colors for segments
                    const STANDING_LEVELS = [
                      { level: 1, color: "#D16B6B" },   // Red
                      { level: 2, color: "#D67F71" },   
                      { level: 3, color: "#DA9477" },   
                      { level: 4, color: "#DDA87D" },   
                      { level: 5, color: "#E0BC83" },   
                      { level: 6, color: "#DFE786" },   // Yellow
                      { level: 7, color: "#C5E3A0" },   
                      { level: 8, color: "#ACDABC" },   // Green
                      { level: 9, color: "#93D4D7" },   // Cyan
                      { level: 10, color: "#7BC8E2" },  
                      { level: 11, color: "#6BB8ED" },  
                      { level: 12, color: "#5F9CFB" }   // Blue
                    ];
                    
                    return (
                      <div key={`${category}-${skillName}`} className="bg-transparent rounded-md p-3 text-center">
                        <div className="text-xs font-medium mb-2 truncate" style={{ color: '#2c1810' }}>
                          {skillName}
                        </div>
                        
                        <div className="relative flex justify-center mb-2">
                          <svg width={size} height={size/2 + 10} className="overflow-visible">
                            {/* Background semicircle segments */}
                            {STANDING_LEVELS.map((standingLevel, index) => {
                              const reversedIndex = STANDING_LEVELS.length - 1 - index;
                              const startAngle = (reversedIndex / STANDING_LEVELS.length) * 180;
                              const endAngle = ((reversedIndex + 1) / STANDING_LEVELS.length) * 180;
                              
                              const startAngleRad = startAngle * (Math.PI / 180);
                              const endAngleRad = endAngle * (Math.PI / 180);
                              
                              const x1 = center + radius * Math.cos(startAngleRad);
                              const y1 = center - radius * Math.sin(startAngleRad);
                              const x2 = center + radius * Math.cos(endAngleRad);
                              const y2 = center - radius * Math.sin(endAngleRad);
                              
                              const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
                              
                              return (
                                <path
                                  key={standingLevel.level}
                                  d={`M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                                  fill={standingLevel.color}
                                  className="drop-shadow-sm"
                                />
                              );
                            })}
                            
                            {/* Center dot */}
                            <circle cx={center} cy={center} r="3" fill="#2c1810" />
                            
                            {/* Needle */}
                            <line
                              x1={center}
                              y1={center}
                              x2={needleX}
                              y2={needleY}
                              stroke="#2c1810"
                              strokeWidth="2"
                              strokeLinecap="round"
                              className="drop-shadow-sm"
                            />
                            
                            {/* Needle tip circle */}
                            <circle cx={center} cy={center} r="2" fill="#2c1810" />
                          </svg>
                        </div>
                        
                        <div className="text-xs font-medium" style={{ color: color }}>
                          {name}
                        </div>
                      </div>
                    );
                  })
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