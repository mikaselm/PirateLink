import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
// Removed lucide-react imports, using Font Awesome duotone icons instead
import SettingsContent from "./settings-content";
import { usePirate } from "@/context/pirate-context";

interface MobileLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'trophies' | 'pillage' | 'yarrg-age' | 'new' | 'dub-calc';
  onTabChange: (tab: 'home' | 'trophies' | 'pillage' | 'yarrg-age' | 'new' | 'dub-calc') => void;
}

export default function MobileLayout({ children, activeTab, onTabChange }: MobileLayoutProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { currentPirate, defaultPirateName } = usePirate();

  const displayName = currentPirate?.pirateName || defaultPirateName || "No Pirate Selected";

  return (
    <div className="min-h-screen relative" style={{
      backgroundImage: `url('/attached_assets/App Background_1754080978605.png')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed'
    }}>
      {/* Floating Settings Button */}
      <div className="fixed top-4 right-4 z-50">
        <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="bg-transparent hover:bg-black/10 p-2 rounded-full"
              style={{ 
                backgroundImage: `url('/attached_assets/settings Gear_1754081683034.png')`,
                backgroundSize: '32px 32px',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                width: '48px',
                height: '48px'
              }}
            >
              <span className="sr-only">Settings</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="content-overlay settings-panel">
            <SheetHeader>
              <SheetTitle className="flex items-center space-x-2">
                <div 
                  className="w-5 h-5"
                  style={{ 
                    backgroundImage: `url('/attached_assets/settings Gear_1754081683034.png')`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center'
                  }}
                />
                <span>Settings</span>
              </SheetTitle>
              <SheetDescription>
                Configure your default pirate settings
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6">
              <SettingsContent onClose={() => setSettingsOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Pirate Header */}
      <div className="relative pt-4 pb-0">
        <div 
          className="w-full h-20 flex items-center justify-center relative max-w-full"
          style={{
            backgroundImage: `url('/attached_assets/Full Width Header_1754082223445.png')`,
            backgroundSize: 'contain',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          <h1 
            className="font-fell-sc text-3xl font-bold tracking-wider absolute inset-0 flex items-center justify-center doodle-text cursor-pointer hover:opacity-80 transition-opacity" 
            style={{ color: '#76360C', transform: 'translateY(-3px)' }}
            data-text="GAME STATUS"
            onClick={() => setSettingsOpen(true)}
            title="Click to change pirate"
          >
            GAME STATUS
          </h1>
        </div>
      </div>

      {/* Additional Doodle Border Section */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="doodle-border bg-transparent">
          <div className="p-6">
            <div 
              className="w-full h-16 flex items-center justify-center relative mb-6"
              style={{
                backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            >
              <h2 className="subheader-banner-text">
                Pirate Dashboard
              </h2>
            </div>

            <div className="space-y-4 text-center">
              <p className="pirate-body-text text-base">
                Welcome to your personal pirate command center! Navigate through your stats and tools.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-2 pb-20 font-fell">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-parchment-dark border-t border-parchment-medium shadow-lg">
        <div className="flex justify-around items-center py-2">
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('home')}
            className={`doodle-tab flex flex-col items-center space-y-1 px-4 py-3 ${
              activeTab === 'home' 
                ? 'active text-aged-paper bg-parchment-medium/20' 
                : 'text-aged-paper hover:bg-parchment-medium/10'
            }`}
            style={{ color: 'var(--icon-color, white)' }}
          >
            <span className="text-xs font-medium" style={{ color: 'var(--icon-color, white)' }}>Pirate</span>
          </Button>

          <Button
            variant={activeTab === 'pillage' ? "default" : "ghost"}
            size="sm"
            onClick={() => onTabChange('pillage')}
            className="flex-1 text-xs"
          >
            <i className="fas fa-calculator mr-1" />
            Pillage
          </Button>
          <button
            onClick={() => onTabChange('new')}
            className={`flex flex-col items-center justify-center px-2 py-1 text-xs font-medium transition-colors ${
              activeTab === 'new' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
          >
            <i className="fas fa-star text-base mb-1"></i>
            New
          </button>
          <button
            onClick={() => onTabChange('dub-calc')}
            className={`flex flex-col items-center justify-center px-2 py-1 text-xs font-medium transition-colors ${
              activeTab === 'dub-calc' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
          >
            <i className="fas fa-coins text-base mb-1"></i>
            Sink Calc
          </button>
        </div>
      </nav>
    </div>
  );
}