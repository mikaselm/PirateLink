import { Anchor } from "lucide-react";
import PirateSearchForm from "@/components/pirate-search-form";
import PirateProfileDisplay from "@/components/pirate-profile-display";
import RecentSearches from "@/components/recent-searches";
import { useState } from "react";
import { type PirateReputations, type PirateSkills } from "@shared/schema";

interface PirateProfileData {
  html: string;
  profileUrl: string;
  pirateName: string;
  ocean: string;
  reputations: PirateReputations | null;
  skills: PirateSkills | null;
}

export default function Home() {
  const [profileData, setProfileData] = useState<PirateProfileData | null>(null);

  const handleProfileFound = (data: PirateProfileData) => {
    setProfileData(data);
  };

  const handleCloseProfile = () => {
    setProfileData(null);
  };

  return (
    <div className="min-h-screen relative" style={{
      backgroundImage: `url('/attached_assets/image_1754021380019.png')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed'
    }}>
      {/* Header */}
      <header className="bg-ocean-deep text-white shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center space-x-3">
            <Anchor className="text-sand-gold text-2xl" />
            <h1 className="text-2xl font-bold">Puzzle Pirates Companion</h1>
          </div>
          <p className="text-blue-200 mt-2">Find and view pirate profiles across the seven seas</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        <PirateSearchForm onProfileFound={handleProfileFound} />
        
        {profileData && (
          <PirateProfileDisplay 
            profileData={profileData} 
            onClose={handleCloseProfile}
          />
        )}

        <RecentSearches onSearchSelect={(pirateName, ocean) => {
          // Handle recent search selection - you could trigger a new search here
          console.log("Selected recent search:", pirateName, ocean);
        }} />
      </main>

      {/* Footer */}
      <footer className="bg-slate-dark text-white mt-12">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-4">
              <Anchor className="text-sand-gold" />
              <span className="font-medium">Puzzle Pirates Companion</span>
            </div>
            <p className="text-gray-400 text-sm mb-2">
              Unofficial companion app for Puzzle Pirates
            </p>
            <p className="text-gray-500 text-xs">
              Not affiliated with Three Rings Design or Grey Havens
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
