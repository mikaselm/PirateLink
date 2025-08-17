import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Home, Trophy, Swords } from "lucide-react";
import { usePirate } from "@/context/pirate-context";
import SettingsContent from "./settings-content";

interface MobileLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'trophies' | 'pillage';
  onTabChange: (tab: 'home' | 'trophies' | 'pillage') => void;
}

export default function MobileLayout({ children, activeTab, onTabChange }: MobileLayoutProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { currentPirate, defaultPirateName } = usePirate();
  
  const displayName = currentPirate?.pirateName || defaultPirateName || "No Pirate Selected";

  return (
    <div className="mobile-app">
      {/* Floating Settings Button */}
      <div>
        <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
          <SheetTrigger asChild>
            <button className="settings-button">
              <span style={{ position: 'absolute', width: '1px', height: '1px', padding: '0', margin: '-1px', overflow: 'hidden', clip: 'rect(0, 0, 0, 0)', whiteSpace: 'nowrap', border: '0' }}>Settings</span>
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="content-overlay">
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
      <div className="pirate-header">
        <div className="pirate-header-bg">
          <h1 className="pirate-name" data-text={displayName.toUpperCase()}>
            {displayName.toUpperCase()}
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <main className="main-content-mobile">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="bottom-nav">
        <div className="bottom-nav-content">
          <button
            onClick={() => onTabChange('home')}
            className={`nav-tab ${activeTab === 'home' ? 'active' : ''}`}
          >
            <Home className="nav-tab-icon" />
            <span className="nav-tab-label">Home</span>
          </button>
          
          <button
            onClick={() => onTabChange('pillage')}
            className={`nav-tab ${activeTab === 'pillage' ? 'active' : ''}`}
          >
            <Swords className="nav-tab-icon" />
            <span className="nav-tab-label">Pillage</span>
          </button>
          
          <button
            onClick={() => onTabChange('trophies')}
            className={`nav-tab ${activeTab === 'trophies' ? 'active' : ''}`}
          >
            <Trophy className="nav-tab-icon" />
            <span className="nav-tab-label">Trophies</span>
          </button>
        </div>
      </nav>
    </div>
  );
}