
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

export default function YarrgAgePage() {
  const [selectedOcean, setSelectedOcean] = useState<string>('emerald');
  const [ageData, setAgeData] = useState<string | null>(null);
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
      // Capitalize the ocean name for the YARRG API
      const capitalizedOcean = selectedOcean.charAt(0).toUpperCase() + selectedOcean.slice(1);
      const response = await fetch(`https://yarrg.chiark.net/lookup?submit=Reload&query=age&ocean=${capitalizedOcean}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const html = await response.text();
      
      // Validate the response
      if (typeof html === 'string' && html.length > 0) {
        setAgeData(html);
      } else {
        setAgeData('No data received');
      }
    } catch (err) {
      console.error('YARRG age query error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch age data');
      setAgeData(null);
    } finally {
      setLoading(false);
    }
  };

  const parseAgeFromHtml = (html: string | null | undefined): string | null => {
    if (!html || typeof html !== 'string' || html.length === 0) {
      return null;
    }
    
    try {
      // Try to extract meaningful age information from the HTML
      const patterns = [
        /database.*?updated.*?(\d+(?:\.\d+)?)\s*(hours?|days?|minutes?)\s*ago/i,
        /updated.*?(\d+(?:\.\d+)?)\s*(hours?|days?|minutes?)\s*ago/i,
        /age.*?(\d+(?:\.\d+)?)\s*(hours?|days?|minutes?)/i,
        /(\d+(?:\.\d+)?)\s*(hours?|days?|minutes?)\s*old/i,
        /(\d+(?:\.\d+)?)\s*(hours?|days?|minutes?)\s*since/i,
        /last.*?updated.*?(\d+(?:\.\d+)?)\s*(hours?|days?|minutes?)/i
      ];
      
      for (const pattern of patterns) {
        const match = html.match(pattern);
        if (match && match[1] && match[2]) {
          return `${match[1]} ${match[2]}`;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error parsing age from HTML:', error);
      return null;
    }
  };

  // Safe parsing with error handling
  const parsedAge = (() => {
    try {
      return parseAgeFromHtml(ageData);
    } catch (err) {
      console.error('Error in parsedAge calculation:', err);
      return null;
    }
  })();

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
      <SubHeaderBanner imageSrc="/attached_assets/SubHeader_1754082223445.png">
        YARRG Age Lookup
      </SubHeaderBanner>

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

            {parsedAge && typeof parsedAge === 'string' && parsedAge.length > 0 && (
              <div className="space-y-2">
                <h3 className="pirate-subtitle-text">Parsed Age:</h3>
                <div className="p-3 bg-green-50 rounded border text-green-800 font-medium">
                  Database updated {parsedAge} ago
                </div>
              </div>
            )}

            {ageData && typeof ageData === 'string' && ageData.length > 0 && (
              <div className="space-y-2">
                <h3 className="pirate-subtitle-text">Raw Response:</h3>
                <div className="p-4 bg-gray-50 rounded border text-xs overflow-auto max-h-96">
                  <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                    {ageData.substring(0, 2000)}{ageData.length > 2000 ? '...' : ''}
                  </pre>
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
              This page queries the YARRG database to determine when commodity price data was last updated. 
              This helps you understand how fresh the price information is for trading decisions.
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
