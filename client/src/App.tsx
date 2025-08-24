import { useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PirateProvider } from "@/context/pirate-context";
import MobileLayout from "@/components/mobile-layout";
import Home from "@/pages/home";
import PiratePage from "@/pages/pirate";
import TrophiesPage from "@/pages/trophies";
import PillageCalculatorPage from "@/pages/pillage-calculator";
import YarrgAgePage from "@/pages/yarrg-age";

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'pirate' | 'trophies' | 'pillage' | 'yarrg-age'>('home');

  const renderCurrentTab = () => {
    switch (activeTab) {
      case 'home':
        return <Home />;
      case 'pirate':
        return <PiratePage />;
      case 'trophies':
        return <TrophiesPage />;
      case 'pillage':
        return <PillageCalculatorPage />;
      case 'yarrg-age':
        return <YarrgAgePage />;
      default:
        return <Home />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PirateProvider>
          <Toaster />
          <MobileLayout activeTab={activeTab} onTabChange={setActiveTab}>
            {renderCurrentTab()}
          </MobileLayout>
        </PirateProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
