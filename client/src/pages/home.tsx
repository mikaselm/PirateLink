import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SubHeaderBanner from "@/components/subheader-banner";

export default function Home() {
  return (
    <div className="space-y-6">
      <SubHeaderBanner title="Welcome to YPP Tools" />

      <Card className="bg-transparent doodle-border doodle-shadow">
        <CardHeader>
          <CardTitle className="pirate-title-text doodle-text" data-text="AHOY MATEY!">
            AHOY MATEY!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="pirate-body-text">
              Welcome to your one-stop destination for all things Puzzle Pirates! 
              This collection of tools will help you navigate the seven seas with ease.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="pirate-subtitle-text mb-2">🏴‍☠️ Pirate Profile</h3>
                <p className="pirate-body-text text-sm">
                  View your skills, reputation, and achievements. Configure your default pirate in Settings.
                </p>
              </div>

              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="pirate-subtitle-text mb-2">🏆 Trophies</h3>
                <p className="pirate-body-text text-sm">
                  Track your trophy collection and see what achievements you're working towards.
                </p>
              </div>

              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="pirate-subtitle-text mb-2">⚔️ Pillage Calculator</h3>
                <p className="pirate-body-text text-sm">
                  Plan your voyages with detailed calculations for crew, supplies, and costs.
                </p>
              </div>

              <div className="bg-white/10 rounded-lg p-4">
                <h3 className="pirate-subtitle-text mb-2">📊 YARRG Age</h3>
                <p className="pirate-body-text text-sm">
                  Check commodity prices and market data freshness across the archipelago.
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-amber-900/20 rounded-lg border border-amber-700/30">
              <p className="pirate-body-text text-sm opacity-75">
                <strong>Getting Started:</strong> Head to Settings to configure your default pirate, 
                then explore the tools using the navigation tabs below.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}