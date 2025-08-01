import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Home, Trophy, Settings, Type } from "lucide-react";
import SettingsContent from "./settings-content";

interface MobileLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'trophies' | 'fonts';
  onTabChange: (tab: 'home' | 'trophies' | 'fonts') => void;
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

      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-ocean-deep border-t border-ocean-teal shadow-lg">
        <div className="flex justify-around items-center py-2">
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('home')}
            className={`flex flex-col items-center space-y-1 px-4 py-3 ${
              activeTab === 'home' 
                ? 'text-sand-gold bg-ocean-teal/20' 
                : 'text-white hover:bg-ocean-teal/10'
            }`}
          >
            <Home size={20} />
            <span className="text-xs font-medium">Home</span>
          </Button>
          
          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('trophies')}
            className={`flex flex-col items-center space-y-1 px-4 py-3 ${
              activeTab === 'trophies' 
                ? 'text-sand-gold bg-ocean-teal/20' 
                : 'text-white hover:bg-ocean-teal/10'
            }`}
          >
            <Trophy size={20} />
            <span className="text-xs font-medium">Trophies</span>
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={() => onTabChange('fonts')}
            className={`flex flex-col items-center space-y-1 px-4 py-3 ${
              activeTab === 'fonts' 
                ? 'text-sand-gold bg-ocean-teal/20' 
                : 'text-white hover:bg-ocean-teal/10'
            }`}
          >
            <Type size={20} />
            <span className="text-xs font-medium">Fonts</span>
          </Button>
        </div>
      </nav>
    </div>
  );
}