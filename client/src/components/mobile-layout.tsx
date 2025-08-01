import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Home, Trophy, Settings } from "lucide-react";
import SettingsContent from "./settings-content";

interface MobileLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'trophies';
  onTabChange: (tab: 'home' | 'trophies') => void;
}

export default function MobileLayout({ children, activeTab, onTabChange }: MobileLayoutProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen relative" style={{
      backgroundImage: `url('/attached_assets/App Background_1754080978605.png')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed'
    }}>
      {/* Top Header with Settings */}
      <header className="bg-ocean-deep text-white shadow-lg relative">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">⚓</span>
              <h1 className="text-xl font-bold">Puzzle Pirates Companion</h1>
            </div>
            
            {/* Settings Button */}
            <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-ocean-teal"
                >
                  <Settings size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="content-overlay">
                <SheetHeader>
                  <SheetTitle className="flex items-center space-x-2">
                    <Settings className="text-ocean-teal" size={20} />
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
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-ocean-deep border-t border-ocean-teal shadow-lg">
        <div className="flex justify-around items-center py-2">
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('home')}
            className={`flex flex-col items-center space-y-1 px-6 py-3 ${
              activeTab === 'home' 
                ? 'text-sand-gold bg-ocean-teal/20' 
                : 'text-white hover:bg-ocean-teal/10'
            }`}
          >
            <Home size={24} />
            <span className="text-xs font-medium">Home</span>
          </Button>
          
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('trophies')}
            className={`flex flex-col items-center space-y-1 px-6 py-3 ${
              activeTab === 'trophies' 
                ? 'text-sand-gold bg-ocean-teal/20' 
                : 'text-white hover:bg-ocean-teal/10'
            }`}
          >
            <Trophy size={24} />
            <span className="text-xs font-medium">Trophies</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}