import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PirateProvider } from "@/context/pirate-context";
import MobileLayout from "@/components/mobile-layout";
import Home from "@/pages/home";
import TrophiesPage from "@/pages/trophies";
import PillageCalculatorPage from "@/pages/pillage-calculator";
import YarrgAgePage from "@/pages/yarrg-age";
import NewPage from "@/pages/new";
import SinkCalc from "@/pages/dub-calc";
import PrivacyPolicyPage from "@/pages/privacy-policy";

function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'trophies' | 'pillage' | 'yarrg-age' | 'new' | 'dub-calc' | 'privacy-policy'>('new');

  // Handle direct URL navigation
  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/privacy-policy') {
      setActiveTab('privacy-policy');
    } else if (path === '/trophies') {
      setActiveTab('trophies');
    } else if (path === '/pillage') {
      setActiveTab('pillage');
    } else if (path === '/yarrg-age') {
      setActiveTab('yarrg-age');
    } else if (path === '/dub-calc') {
      setActiveTab('dub-calc');
    } else if (path === '/home') {
      setActiveTab('home');
    } else if (path === '/') {
      setActiveTab('new');
    }
  }, []);

  const renderCurrentTab = () => {
    switch (activeTab) {
      case 'home':
        return <Home />;
      case 'trophies':
        return <TrophiesPage />;
      case 'pillage':
        return <PillageCalculatorPage />;
      case 'yarrg-age':
        return <YarrgAgePage />;
      case 'new':
        return <NewPage />;
      case 'dub-calc':
        return <SinkCalc />;
      case 'privacy-policy':
        return <PrivacyPolicyPage />;
      default:
        return <NewPage />;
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
