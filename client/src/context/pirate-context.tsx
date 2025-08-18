import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { type PirateReputations, type PirateSkills } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";

interface PirateProfileData {
  html: string;
  profileUrl: string;
  pirateName: string;
  ocean: string;
  reputations: PirateReputations | null;
  skills: PirateSkills | null;
}

interface PirateContextType {
  currentPirate: PirateProfileData | null;
  setCurrentPirate: (data: PirateProfileData | null) => void;
  defaultPirateName: string;
  defaultOcean: string;
  setDefaults: (name: string, ocean: string) => void;
  refreshAppForNewPirate: () => void;
}

const PirateContext = createContext<PirateContextType | undefined>(undefined);

export function PirateProvider({ children }: { children: ReactNode }) {
  const [currentPirate, setCurrentPirate] = useState<PirateProfileData | null>(null);
  const [defaultPirateName, setDefaultPirateName] = useState(() => 
    localStorage.getItem("defaultPirateName") || "Mikassa"
  );
  const [defaultOcean, setDefaultOcean] = useState(() => 
    localStorage.getItem("defaultOcean") || "emerald"
  );

  const setDefaults = (name: string, ocean: string) => {
    setDefaultPirateName(name);
    setDefaultOcean(ocean);
    localStorage.setItem("defaultPirateName", name);
    localStorage.setItem("defaultOcean", ocean);
    
    // Clear the current pirate when defaults change to force refresh
    setCurrentPirate(null);
    
    // Invalidate all cached data to force fresh fetches for new pirate
    queryClient.invalidateQueries();
  };

  const refreshAppForNewPirate = () => {
    // Clear current pirate data
    setCurrentPirate(null);
    
    // Invalidate all React Query cache to force fresh data fetches
    queryClient.invalidateQueries();
    
    // Clear any other cached data
    queryClient.clear();
  };

  useEffect(() => {
    // Auto-load default pirate if set and no current pirate
    if (defaultPirateName && defaultOcean && !currentPirate) {
      // Could auto-fetch here if desired
    }
  }, [defaultPirateName, defaultOcean, currentPirate]);

  return (
    <PirateContext.Provider value={{
      currentPirate,
      setCurrentPirate,
      defaultPirateName,
      defaultOcean,
      setDefaults,
      refreshAppForNewPirate
    }}>
      {children}
    </PirateContext.Provider>
  );
}

export function usePirate() {
  const context = useContext(PirateContext);
  if (context === undefined) {
    throw new Error('usePirate must be used within a PirateProvider');
  }
  return context;
}