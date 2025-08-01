import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { type PirateReputations, type PirateSkills } from "@shared/schema";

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
      setDefaults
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