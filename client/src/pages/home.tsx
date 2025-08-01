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

  const handleSearchSelect = (pirateName: string, ocean: string) => {
    console.log("Recent search selected:", pirateName, ocean);
  };

  const handleCloseProfile = () => {
    setProfileData(null);
  };

  return (
    <div className="space-y-6">
      <PirateSearchForm onProfileFound={handleProfileFound} />
      
      {profileData && (
        <PirateProfileDisplay 
          profileData={profileData}
          onClose={handleCloseProfile}
        />
      )}

      <RecentSearches onSearchSelect={handleSearchSelect} />
    </div>
  );
}