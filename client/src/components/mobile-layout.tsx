import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
// Removed lucide-react imports, using Font Awesome duotone icons instead
import SettingsContent from "./settings-content";
import { usePirate } from "@/context/pirate-context";

interface MobileLayoutProps {
  children: React.ReactNode;
  activeTab: 'home' | 'trophies' | 'pillage' | 'yarrg-age' | 'new' | 'dub-calc' | 'privacy-policy';
  onTabChange: (tab: 'home' | 'trophies' | 'pillage' | 'yarrg-age' | 'new' | 'dub-calc' | 'privacy-policy') => void;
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
          <SheetContent side="right" className="settings-panel overflow-y-auto" style={{ backgroundColor: 'rgba(253, 247, 241, 0.95) !important' }}>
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
            <div className="mt-6 pb-6">
              <SettingsContent 
              onClose={() => setSettingsOpen(false)} 
              onNavigateToPrivacyPolicy={() => onTabChange('privacy-policy')}
            />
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
            data-text={
              activeTab === 'new' ? 'GAME STATUS' :
              activeTab === 'home' ? displayName.toUpperCase() :
              activeTab === 'pillage' ? 'PILLAGE' :
              activeTab === 'dub-calc' ? 'SINK RUNS' :
              'SINK RUNS'
            }
            onClick={() => setSettingsOpen(true)}
            title="Click to change pirate"
          >
            {
              activeTab === 'new' ? 'GAME STATUS' :
              activeTab === 'home' ? displayName.toUpperCase() :
              activeTab === 'pillage' ? 'PILLAGE' :
              activeTab === 'dub-calc' ? 'SINK RUNS' :
              'SINK RUNS'
            }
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
          <button
            onClick={() => onTabChange('new')}
            className={`flex flex-col items-center justify-center px-3 pb-1 text-xs font-medium transition-colors ${
              activeTab === 'new' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
            style={{ paddingTop: '5px' }}
          >
            Home
          </button>

          <button
            onClick={() => onTabChange('home')}
            className={`flex flex-col items-center justify-center px-3 pb-1 text-xs font-medium transition-colors ${
              activeTab === 'home' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
            style={{ paddingTop: '5px' }}
          >
            Pirate
          </button>

          <button
            onClick={() => onTabChange('pillage')}
            className={`flex flex-col items-center justify-center px-3 pb-1 text-xs font-medium transition-colors ${
              activeTab === 'pillage' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
            style={{ paddingTop: '5px' }}
          >
            Pillage
          </button>

          <button
            onClick={() => onTabChange('dub-calc')}
            className={`flex flex-col items-center justify-center px-3 pb-1 text-xs font-medium transition-colors ${
              activeTab === 'dub-calc' ? 'text-white' : 'text-white/70 hover:text-white'
            }`}
            style={{ paddingTop: '5px' }}
          >
            Sink
          </button>
        </div>
      </nav>
    </div>
  );
}