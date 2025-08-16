import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Home, Trophy, Swords, Ship } from "lucide-react";
import { usePirate } from "@/context/pirate-context";
import SettingsContent from "./settings-content";

interface MobileLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'trophies' | 'pillage' | 'trade' | 'settings';
  onTabChange: (tab: 'home' | 'trophies' | 'pillage' | 'trade' | 'settings') => void;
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
          <h1 className="font-fell-sc text-3xl font-bold tracking-wider absolute inset-0 flex items-center justify-center doodle-text" 
              style={{ color: '#76360C', transform: 'translateY(-3px)' }}
              data-text={displayName.toUpperCase()}>
            {displayName.toUpperCase()}
          </h1>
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
          >
            <Home size={20} />
            <span className="text-xs font-medium">Home</span>
          </Button>
          
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('pillage')}
            className={`doodle-tab flex flex-col items-center space-y-1 px-4 py-3 ${
              activeTab === 'pillage' 
                ? 'active text-aged-paper bg-parchment-medium/20' 
                : 'text-aged-paper hover:bg-parchment-medium/10'
            }`}
          >
            <Swords size={20} />
            <span className="text-xs font-medium">Pillage</span>
          </Button>
          
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('trade')}
            className={`doodle-tab flex flex-col items-center space-y-1 px-4 py-3 ${
              activeTab === 'trade' 
                ? 'active text-aged-paper bg-parchment-medium/20' 
                : 'text-aged-paper hover:bg-parchment-medium/10'
            }`}
          >
            <Ship size={20} />
            <span className="text-xs font-medium">Trade</span>
          </Button>
          
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('trophies')}
            className={`doodle-tab flex flex-col items-center space-y-1 px-4 py-3 ${
              activeTab === 'trophies' 
                ? 'active text-aged-paper bg-parchment-medium/20' 
                : 'text-aged-paper hover:bg-parchment-medium/10'
            }`}
          >
            <Trophy size={20} />
            <span className="text-xs font-medium">Trophies</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}