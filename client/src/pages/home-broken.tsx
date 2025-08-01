import { useEffect } from "react";
import { usePirate } from "@/context/pirate-context";
import SubHeaderBanner from "@/components/subheader-banner";
import MapStainCard from "@/components/map-stain-card";
import SimpleSkillGauge from "@/components/simple-skill-gauge";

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
        <MapStainCard>
          <h3 className="font-fell-sc text-lg tracking-wide mb-2">NO PIRATE PROFILE</h3>
          <p className="font-fell text-parchment-medium">
            Configure your default pirate in Settings to get started
          </p>
        </MapStainCard>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Reputation Section */}
      {currentPirate.reputations && Object.keys(currentPirate.reputations).length > 0 && (
        <>
          <SubHeaderBanner title="Reputation" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(currentPirate.reputations).map(([category, skills]) => (
              <div key={category}>
                {Object.entries(skills as any).map(([skillName, skillData]) => (
                  <MapStainCard key={skillName} className="mb-3">
                    <div className="text-center">
                      <h4 className="font-fell-sc text-sm tracking-wide mb-2 text-parchment-dark">
                        {skillName.toUpperCase()}
                      </h4>
                      <div className="flex justify-center mb-2">
                        <SimpleSkillGauge
                          level={(skillData as any)?.standing?.level || 1}
                          maxLevel={12}
                          color={(skillData as any)?.standing?.color || "#D16B6B"}
                          size={60}
                        />
                      </div>
                      <p className="font-fell text-xs text-parchment-medium">
                        {(skillData as any)?.standing?.name || "Unknown"}
                      </p>
                    </div>
                  </MapStainCard>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Piracy Skills Section */}
      {currentPirate.skills?.piracy && Object.keys(currentPirate.skills.piracy).length > 0 && (
        <>
          <SubHeaderBanner title="Piracy Skills" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(currentPirate.skills.piracy).map(([skillName, skillData]) => (
              <MapStainCard key={skillName} className="mb-3">
                <div className="text-center">
                  <h4 className="font-fell-sc text-sm tracking-wide mb-2 text-parchment-dark">
                    {skillName.toUpperCase()}
                  </h4>
                  <div className="flex justify-center mb-2">
                    <SimpleSkillGauge
                      level={(skillData as any).standing.level}
                      maxLevel={12}
                      color={(skillData as any).standing.color}
                      size={60}
                    />
                  </div>
                  <p className="font-fell text-xs text-parchment-medium">
                    {(skillData as any).standing.name}
                  </p>
                </div>
              </MapStainCard>
            ))}
          </div>
        </>
      )}

      {/* Carousing Skills Section */}
      {currentPirate.skills?.carousing && Object.keys(currentPirate.skills.carousing).length > 0 && (
        <>
          <SubHeaderBanner title="Carousing Skills" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(currentPirate.skills.carousing).map(([skillName, skillData]) => (
              <MapStainCard key={skillName} className="mb-3">
                <div className="text-center">
                  <h4 className="font-fell-sc text-sm tracking-wide mb-2 text-parchment-dark">
                    {skillName.toUpperCase()}
                  </h4>
                  <div className="flex justify-center mb-2">
                    <SimpleSkillGauge
                      level={(skillData as any).standing.level}
                      maxLevel={12}
                      color={(skillData as any).standing.color}
                      size={60}
                    />
                  </div>
                  <p className="font-fell text-xs text-parchment-medium">
                    {(skillData as any).standing.name}
                  </p>
                </div>
              </MapStainCard>
            ))}
          </div>
        </>
      )}

      {/* Crafting Skills Section */}
      {currentPirate.skills?.crafting && Object.keys(currentPirate.skills.crafting).length > 0 && (
        <>
          <SubHeaderBanner title="Crafting Skills" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries(currentPirate.skills.crafting).map(([skillName, skillData]) => (
              <MapStainCard key={skillName} className="mb-3">
                <div className="text-center">
                  <h4 className="font-fell-sc text-sm tracking-wide mb-2 text-parchment-dark">
                    {skillName.toUpperCase()}
                  </h4>
                  <div className="flex justify-center mb-2">
                    <SimpleSkillGauge
                      level={(skillData as any).standing.level}
                      maxLevel={12}
                      color={(skillData as any).standing.color}
                      size={60}
                    />
                  </div>
                  <p className="font-fell text-xs text-parchment-medium">
                    {(skillData as any).standing.name}
                  </p>
                </div>
              </MapStainCard>
            ))}
          </div>
        </>
      )}
    </div>
  );
}