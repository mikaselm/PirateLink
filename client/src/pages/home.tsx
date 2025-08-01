import PirateSearchForm from "@/components/pirate-search-form";
import PirateProfileDisplay from "@/components/pirate-profile-display";
import RecentSearches from "@/components/recent-searches";
import { usePirate } from "@/context/pirate-context";

export default function Home() {
  const { currentPirate, setCurrentPirate } = usePirate();

  const handleSearchSelect = (pirateName: string, ocean: string) => {
    console.log("Recent search selected:", pirateName, ocean);
  };

  const handleCloseProfile = () => {
    setCurrentPirate(null);
  };

  return (
    <div className="space-y-6">
      <PirateSearchForm onProfileFound={setCurrentPirate} />
      
      {currentPirate && (
        <PirateProfileDisplay 
          profileData={currentPirate}
          onClose={handleCloseProfile}
        />
      )}

      <RecentSearches onSearchSelect={handleSearchSelect} />
    </div>
  );
}