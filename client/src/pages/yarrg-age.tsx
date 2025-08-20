
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SubHeaderBanner from "@/components/subheader-banner";

const OCEANS = [
  'cerulean',
  'emerald', 
  'ice',
  'jade',
  'meridian',
  'obsidian',
  'opal'
];

interface IslandAgeData {
  archipelago: string;
  island: string;
  age: string;
}

interface YarrgAgeResponse {
  ocean: string;
  islandAges: IslandAgeData[];
  totalIslands: number;
  databaseAge: string;
  lastUpdated: string;
  success: boolean;
}

export default function YarrgAgePage() {
  const [selectedOcean, setSelectedOcean] = useState<string>('emerald');
  const [ageData, setAgeData] = useState<YarrgAgeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [hasInitialized, setHasInitialized] = useState(false);

  // Safe initialization
  useEffect(() => {
    try {
      setHasInitialized(true);
    } catch (err) {
      console.error('Component initialization error:', err);
      setError('Failed to initialize component');
    }
  }, []);

  const handleQuery = async () => {
    if (!selectedOcean) {
      setError('Please select an ocean');
      return;
    }

    setLoading(true);
    setError('');
    setAgeData(null);

    try {
      console.log(`Requesting YARRG age data for ocean: ${selectedOcean}`);
      
      // Use our backend API to query YARRG database
      const response = await fetch(`/api/yarrg-age?ocean=${encodeURIComponent(selectedOcean)}`);
      
      console.log(`Response status: ${response.status} ${response.statusText}`);
      
      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorText = await response.text();
          if (errorText && errorText.length > 0) {
            try {
              const errorData = JSON.parse(errorText);
              errorMessage = errorData.message || errorData.error || errorMessage;
            } catch {
              errorMessage = errorText.substring(0, 200);
            }
          }
        } catch {
          // Ignore error when reading response
        }
        throw new Error(errorMessage);
      }

      const data: YarrgAgeResponse = await response.json();
      
      console.log('Parsed response data:', data);
      
      if (!data.success) {
        throw new Error(data.message || 'Request failed');
      }
      
      if (data.islandAges && Array.isArray(data.islandAges)) {
        setAgeData(data);
        console.log(`Successfully received age data for ${data.totalIslands} islands`);
      } else {
        throw new Error('No island age data received');
      }
    } catch (err) {
      console.error('YARRG age query error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch age data';
      setError(errorMessage);
      setAgeData(null);
    } finally {
      setLoading(false);
    }
  };

  // Group islands by archipelago for better organization
  const groupedData = ageData?.islandAges.reduce((acc, island) => {
    if (!acc[island.archipelago]) {
      acc[island.archipelago] = [];
    }
    acc[island.archipelago].push(island);
    return acc;
  }, {} as Record<string, IslandAgeData[]>) || {};

  // Don't render anything until initialized
  if (!hasInitialized) {
    return (
      <div className="doodle-pirate doodle-border">
        <div className="p-6">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="doodle-pirate doodle-border">
      <SubHeaderBanner title="YARRG Age Lookup" />

      <div className="p-6 space-y-6">
        <Card className="bg-white/10">
          <CardHeader>
            <CardTitle className="pirate-header-text">Database Age Query</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="pirate-label-text">Ocean:</label>
              <Select value={selectedOcean || ''} onValueChange={(value) => {
                try {
                  setSelectedOcean(value);
                } catch (err) {
                  console.error('Error setting ocean:', err);
                }
              }}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select an ocean" />
                </SelectTrigger>
                <SelectContent>
                  {OCEANS.map((ocean) => (
                    <SelectItem key={ocean} value={ocean}>
                      {ocean.charAt(0).toUpperCase() + ocean.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleQuery} 
              disabled={loading || !selectedOcean}
              className="w-full doodle-button"
            >
              {loading ? 'Querying...' : 'Query Age'}
            </Button>

            {error && error.length > 0 && (
              <div className="text-red-600 text-sm p-3 bg-red-50 rounded border">
                Error: {error}
              </div>
            )}

            {ageData && (
              <div className="space-y-4">
                <div className="p-3 bg-blue-50 rounded border">
                  <div className="pirate-subtitle-text">Database Overview</div>
                  <div className="text-sm space-y-1 mt-2">
                    <div>Ocean: <span className="font-medium">{ageData.ocean}</span></div>
                    <div>Total Islands: <span className="font-medium">{ageData.totalIslands}</span></div>
                    <div>Database Age: <span className="font-medium">{ageData.databaseAge}</span></div>
                    <div>Last Updated: <span className="font-medium">{new Date(ageData.lastUpdated).toLocaleString()}</span></div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="pirate-subtitle-text">Island Data Ages by Archipelago</h3>
                  
                  {Object.entries(groupedData).map(([archipelago, islands]) => (
                    <Card key={archipelago} className="bg-white/10">
                      <CardHeader className="pb-3">
                        <CardTitle className="pirate-label-text text-base">{archipelago}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="pirate-label-text">Island</TableHead>
                              <TableHead className="pirate-label-text">Data Age</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {islands.map((island, index) => (
                              <TableRow key={index}>
                                <TableCell className="pirate-body-text">{island.island}</TableCell>
                                <TableCell className="pirate-body-text">
                                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    island.age === 'Recent' ? 'bg-green-100 text-green-800' :
                                    island.age === 'Moderate' ? 'bg-yellow-100 text-yellow-800' :
                                    island.age === 'Stale' ? 'bg-red-100 text-red-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {island.age}
                                  </span>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-white/10">
          <CardHeader>
            <CardTitle className="pirate-header-text">About YARRG Age</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="pirate-body-text">
              This page queries the YARRG database directly to show the data freshness for each island's commodity prices. 
              Islands are grouped by archipelago and show relative data age to help you understand which islands have the most current pricing information for trading decisions.
            </p>
            <div className="mt-4 space-y-2">
              <h4 className="pirate-subtitle-text">Available Oceans:</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {OCEANS.map((ocean) => (
                  <div key={ocean} className="pirate-small-text bg-white/20 p-2 rounded">
                    {ocean.charAt(0).toUpperCase() + ocean.slice(1)}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
