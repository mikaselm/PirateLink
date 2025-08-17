import { useQuery } from "@tanstack/react-query";
import { History, User, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type PirateSearch, PUZZLE_PIRATES_OCEANS } from "@shared/schema";

interface RecentSearchesProps {
  onSearchSelect: (pirateName: string, ocean: string) => void;
}

export default function RecentSearches({ onSearchSelect }: RecentSearchesProps) {
  const { data: recentSearches, isLoading, error } = useQuery<PirateSearch[]>({
    queryKey: ["/api/pirate-searches/recent"],
    staleTime: 30000, // Cache for 30 seconds
  });

  if (isLoading) {
    return (
      <div className="mt-8 content-overlay rounded-xl shadow-lg p-6">
        <h3 className="font-semibold text-slate-dark mb-4 flex items-center">
          <History className="w-4 h-4 mr-2 text-ocean-teal" />
          Recent Searches
        </h3>
        <div className="animate-pulse space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-slate-light rounded-lg p-3 h-12"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 content-overlay rounded-xl shadow-lg p-6">
        <h3 className="font-semibold text-slate-dark mb-4 flex items-center">
          <History className="w-4 h-4 mr-2 text-ocean-teal" />
          Recent Searches
        </h3>
        <div className="text-center py-6 text-slate-medium">
          <p>Failed to load recent searches</p>
        </div>
      </div>
    );
  }

  const hasSearches = recentSearches && recentSearches.length > 0;

  return (
    <div className="mt-8 content-overlay rounded-xl shadow-lg p-6">
      <h3 className="font-semibold text-slate-dark mb-4 flex items-center">
        <History className="w-4 h-4 mr-2 text-ocean-teal" />
        Recent Searches
      </h3>

      {hasSearches ? (
        <div className="space-y-2">
          {recentSearches.map((search) => {
            const oceanLabel = PUZZLE_PIRATES_OCEANS.find(o => o.value === search.ocean)?.label || search.ocean;

            return (
              <div
                key={search.id}
                className="flex items-center justify-between p-3 bg-slate-light rounded-lg hover:bg-gray-100 transition duration-200"
              >
                <div className="flex items-center space-x-3">
                  <User className="w-4 h-4 text-slate-medium" />
                  <div>
                    <span className="font-medium text-slate-dark">{search.pirateName}</span>
                    <span className="text-slate-medium text-sm ml-2">{oceanLabel}</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSearchSelect(search.pirateName, search.ocean)}
                  className="text-ocean-teal hover:text-ocean-deep"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-6 text-slate-medium">
          <Search className="text-2xl mb-2 mx-auto" />
          <p>No recent searches yet</p>
        </div>
      )}
    </div>
  );
}