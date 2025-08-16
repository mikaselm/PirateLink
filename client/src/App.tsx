import { useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PirateProvider } from "@/context/pirate-context";
import MobileLayout from "@/components/mobile-layout";
import Home from "@/pages/home";
import TrophiesPage from "@/pages/trophies";
import PillagePlanner from "@/pages/pillage-planner";
import TradeRoutes from "@/pages/trade-routes";
import Settings from "@/pages/settings";

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'trophies' | 'pillage' | 'trade' | 'settings'>('home');

  const renderCurrentTab = () => {
    switch (activeTab) {
      case 'home':
        return <Home />;
      case 'trophies':
        return <TrophiesPage />;
      case 'pillage':
        return <PillagePlanner />;
      case 'trade':
        return <TradeRoutes />;
      case 'settings':
        return <Settings />;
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