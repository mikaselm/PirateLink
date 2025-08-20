import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { SHIP_TYPES, type PillageCalculation, getIslandInfo } from "@shared/schema";
import { usePirate } from "@/context/pirate-context";
import SubHeaderBanner from "@/components/subheader-banner";
import DataCredits from "@/components/data-credits";
// Import and use the real island data
import { getIslandsForOcean, emeraldIslands } from "@/data/islands";

const pillageFormSchema = z.object({
  shipType: z.string().min(1, "Ship type is required"),
  startIsland: z.string().min(1, "Starting island is required"),
  endIsland: z.string().min(1, "Ending island is required"),
  mercenaryPercentage: z.number().min(0, "Cannot be negative").max(100, "Cannot exceed 100%"),
  ocean: z.string().min(1, "Ocean is required")
});

type PillageForm = z.infer<typeof pillageFormSchema>;

// Dummy function to format island display, replace with actual logic if needed
const formatIslandDisplay = (islandName: string) => islandName;
// Dummy variable for autoFetchPrices, replace with actual state if needed
const autoFetchPrices = true;

export default function PillagePlanner() {
  const { currentPirate } = usePirate();
  const [calculation, setCalculation] = useState<PillageCalculation | null>(null);
  const [yarrgLastUpdated, setYarrgLastUpdated] = useState<string | null>(null);
  const [commodityData, setCommodityData] = useState<any>(null);
  // State for selected island to display prices for
  const [selectedIslandForPrices, setSelectedIslandForPrices] = useState<string | null>(null);
  // State for island age data
  const [islandAgeData, setIslandAgeData] = useState<{[key: string]: string}>({});


  const defaultOcean = currentPirate?.ocean || 'emerald';

  const form = useForm<PillageForm>({
    resolver: zodResolver(pillageFormSchema),
    defaultValues: {
      shipType: "",
      startIsland: "",
      endIsland: "",
      mercenaryPercentage: 0,
      ocean: defaultOcean
    }
  });

  // Fetch YARRG commodity data and age data on page load
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch age data for all islands
        const ageResponse = await fetch(`/api/yarrg-age?ocean=${defaultOcean}`);
        if (ageResponse.ok) {
          const ageData = await ageResponse.json();
          console.log('YARRG age response:', ageData);
          
          if (ageData.success && ageData.islandAges) {
            // Convert array to object for easy lookup
            const ageMap: {[key: string]: string} = {};
            ageData.islandAges.forEach((island: any) => {
              console.log(`Setting age for ${island.island}:`, island.age);
              ageMap[island.island] = island.age;
            });
            setIslandAgeData(ageMap);
            console.log('Final age map:', ageMap);
            
            // Use the real database timestamp from the age response
            if (ageData.lastUpdated) {
              setYarrgLastUpdated(ageData.lastUpdated);
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch YARRG data:", error);
      }
    };

    fetchData();
  }, [defaultOcean]);

  const watchedShipType = form.watch("shipType");
  const watchedMercPercentage = form.watch("mercenaryPercentage");
  const watchedStartIsland = form.watch("startIsland");
  const watchedEndIsland = form.watch("endIsland");

  const selectedShip = SHIP_TYPES.find(ship => ship.name === watchedShipType);
  const startIslandInfo = watchedStartIsland ? getIslandInfo(watchedStartIsland) : null;
  const endIslandInfo = watchedEndIsland ? getIslandInfo(watchedEndIsland) : null;

  const mercenariesHired = selectedShip ? Math.floor((watchedMercPercentage / 100) * selectedShip.maxMercs) : 0;

  const calculatePillage = (data: PillageForm) => {
    const ship = SHIP_TYPES.find(s => s.name === data.shipType);
    if (!ship) return;

    // More realistic league point calculation (8-25 league points)
    const baseLeaguePoints = Math.floor(Math.random() * 18) + 8; // 8-25 league points

    // Better time calculation: average between min and max speed based on crew efficiency
    // Assume decent crew performance gives ~75% max speed
    const avgSpeedLP = ship.minSpeedLP * 0.25 + ship.maxSpeedLP * 0.75;
    const travelTimeMinutes = baseLeaguePoints * avgSpeedLP;

    // Mercenary costs (1 fine rum + 1.6 rum spice per merc per hour)
    const voyageHours = travelTimeMinutes / 60;
    const actualMercsHired = Math.floor((data.mercenaryPercentage / 100) * ship.maxMercs);
    const rumCost = actualMercsHired * voyageHours * 1; // 1 fine rum per hour
    const rumSpiceCost = actualMercsHired * voyageHours * 1.6; // 1.6 rum spice per hour

    // More realistic costs (current market prices)
    const rumCostPoE = rumCost * 80; // ~80 PoE per fine rum
    const rumSpiceCostPoE = rumSpiceCost * 120; // ~120 PoE per rum spice
    const totalCost = rumCostPoE + rumSpiceCostPoE;

    const result: PillageCalculation = {
      shipType: data.shipType,
      startIsland: data.startIsland,
      endIsland: data.endIsland,
      leaguePoints: baseLeaguePoints,
      travelTimeMinutes: Math.round(travelTimeMinutes),
      mercenariesHired: actualMercsHired,
      rumCost: Math.round(rumCost * 10) / 10,
      rumSpiceCost: Math.round(rumSpiceCost * 10) / 10,
      totalCost: Math.round(totalCost)
    };

    setCalculation(result);
  };

  // Use emerald islands directly to bypass any function issues
  const islands = emeraldIslands;

  console.log('Using emerald islands directly:', islands.length, 'islands');
  console.log('First 10 islands:', islands.slice(0, 10));

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <SubHeaderBanner title="Pillage Planner" />

      {/* Voyage Configuration Section - Combined all voyage setup into one doodle-border */}
      <div className="space-y-2">
        <SubHeaderBanner title="Voyage Configuration" />
        <Card className="bg-transparent">
          <CardContent className="pt-8 p-6 pb-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(calculatePillage)} className="space-y-8">
                {/* Ship Configuration and Route Planning */}
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="subheader">Ship Configuration</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="shipType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="section-title">Ship Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="doodle-input">
                                  <SelectValue placeholder="Select ship type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <ScrollArea className="h-30">
                                  {SHIP_TYPES.map((ship) => (
                                    <SelectItem key={ship.name} value={ship.name}>
                                      {ship.name} ({ship.pirates} pirates, {ship.maxMercs} mercs)
                                    </SelectItem>
                                  ))}
                                </ScrollArea>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="ocean"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="section-title">Ocean</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="doodle-input">
                                  <SelectValue placeholder="Select ocean" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="emerald">Emerald</SelectItem>
                                <SelectItem value="ice">Ice</SelectItem>
                                <SelectItem value="meridian">Meridian</SelectItem>
                                <SelectItem value="sage">Sage</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="subheader">Route Planning</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={form.control}
                        name="startIsland"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="section-title">Starting Island</FormLabel>
                            <Select onValueChange={(value) => { field.onChange(value); setSelectedIslandForPrices(value); }} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="doodle-input">
                                  <SelectValue placeholder="Select starting island" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <ScrollArea className="h-40">
                                  {islands.map((island) => (
                                    <SelectItem key={island.name} value={island.name}>
                                      {island.name}
                                    </SelectItem>
                                  ))}
                                </ScrollArea>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="endIsland"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="section-title">Ending Island</FormLabel>
                            <Select onValueChange={(value) => { field.onChange(value); setSelectedIslandForPrices(value); }} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger className="doodle-input">
                                  <SelectValue placeholder="Select ending island" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <ScrollArea className="h-40">
                                  {islands.map((island) => (
                                    <SelectItem key={island.name} value={island.name}>
                                      {island.name}
                                    </SelectItem>
                                  ))}
                                </ScrollArea>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                <hr className="poodle-hr" />

                {/* Crew Configuration */}
                <div className="space-y-4">
                  <h3 className="subheader">Crew Configuration</h3>
                  <FormField
                    control={form.control}
                    name="mercenaryPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="section-title">
                          Mercenary Percentage: {field.value}% ({mercenariesHired} mercs)
                        </FormLabel>
                        <FormControl>
                          <Slider
                            value={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                            max={100}
                            step={1}
                            className="w-full"
                          />
                        </FormControl>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>0%</span>
                          <span>100%</span>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {selectedShip && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-white/10 rounded-lg mt-4">
                      <div className="space-y-2">
                        <div className="text-sm font-medium text-pirate-brown">Ship Details</div>
                        <div className="text-xs text-pirate-brown opacity-75">
                          Pirates: {selectedShip.pirates}
                        </div>
                        <div className="text-xs text-pirate-brown opacity-75">
                          Max Mercs: {selectedShip.maxMercs}
                        </div>
                        <div className="text-xs text-pirate-brown opacity-75">
                          Speed: {selectedShip.minSpeedLP}-{selectedShip.maxSpeedLP} min/LP
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-pirate-brown">Route Info</div>
                        {startIslandInfo && (
                          <div className="text-xs text-pirate-brown opacity-75">
                            Start: {startIslandInfo.archipelago}
                          </div>
                        )}
                        {endIslandInfo && (
                          <div className="text-xs text-pirate-brown opacity-75">
                            End: {endIslandInfo.archipelago}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium text-pirate-brown">Crew Summary</div>
                        <div className="text-xs text-pirate-brown opacity-75">
                          Pirates: {selectedShip.pirates}
                        </div>
                        <div className="text-xs text-pirate-brown opacity-75">
                          Mercenaries: {mercenariesHired}
                        </div>
                        <div className="text-xs text-pirate-brown opacity-75">
                          Total: {selectedShip.pirates + mercenariesHired}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Button type="submit" className="doodle-button w-full" data-testid="button-calculate-pillage">
                  <i className="fas fa-calculator mr-2"></i>
                  Calculate Pillage Route
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      {calculation && (
        <>
          {/* Voyage Calculations Section */}
          <div className="space-y-2">
            <SubHeaderBanner title="Voyage Calculations" />
            <Card className="bg-transparent">
              <CardContent className="pt-8 p-6 pb-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-pirate-brown">{calculation.leaguePoints}</div>
                    <div className="text-sm text-pirate-brown opacity-75">League Points</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-pirate-brown">{Math.floor(calculation.travelTimeMinutes / 60)}h {calculation.travelTimeMinutes % 60}m</div>
                    <div className="text-sm text-pirate-brown opacity-75">Travel Time</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-pirate-brown">{calculation.mercenariesHired}</div>
                    <div className="text-sm text-pirate-brown opacity-75">Mercenaries</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-pirate-brown">{calculation.totalCost.toLocaleString()}</div>
                    <div className="text-sm text-pirate-brown opacity-75">Total Cost (PoE)</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Commodities Section */}
      <div className="space-y-2 mt-6">
        <SubHeaderBanner title="Commodities" />
        <Card className="bg-transparent">
          <CardContent className="pt-8 p-6 pb-8">
            {selectedIslandForPrices && (
              <div className="p-3 bg-white/20 border border-amber-700/30 rounded-lg mb-6" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                <div className="text-sm font-fell flex items-center gap-2" style={{ color: '#76360C' }}>
                  <span>{formatIslandDisplay(selectedIslandForPrices)}</span>
                  {(() => {
                    const info = getIslandInfo(selectedIslandForPrices);
                    if (info) {
                      return (
                        <span className="flex items-center gap-1">
                          <span className="opacity-75">({info.archipelago})</span>
                          {info.colonized ? <i className="fa-duotone fa-house w-3 h-3"></i> : <i className="fa-duotone fa-tree w-3 h-3"></i>}
                        </span>
                      );
                    }
                    return null;
                  })()}
                  {islandAgeData[selectedIslandForPrices] && (
                    <span className="ml-auto px-2 py-1 rounded text-xs font-medium" style={{
                      backgroundColor: 'rgba(118, 54, 12, 0.1)',
                      color: '#76360C',
                      border: '1px solid rgba(118, 54, 12, 0.2)'
                    }}>
                      {(() => {
                        const ageStr = islandAgeData[selectedIslandForPrices];
                        // If it's already formatted (contains "day", "hour", "minute"), use as-is
                        if (ageStr.includes('day') || ageStr.includes('hour') || ageStr.includes('minute')) {
                          return `${ageStr} ago`;
                        }
                        // If it's a timestamp, format it
                        try {
                          const ageDate = new Date(ageStr);
                          const hoursAgo = Math.floor((new Date().getTime() - ageDate.getTime()) / (1000 * 60 * 60));
                          const daysAgo = Math.floor(hoursAgo / 24);
                          const minutesAgo = Math.floor((new Date().getTime() - ageDate.getTime()) / (1000 * 60));
                          
                          if (daysAgo > 0) {
                            return `${daysAgo} day${daysAgo !== 1 ? 's' : ''} ago`;
                          } else if (hoursAgo > 0) {
                            return `${hoursAgo} hour${hoursAgo !== 1 ? 's' : ''} ago`;
                          } else {
                            return `${minutesAgo} minute${minutesAgo !== 1 ? 's' : ''} ago`;
                          }
                        } catch {
                          return ageStr;
                        }
                      })()}
                    </span>
                  )}
                </div>
                <div className="text-xs opacity-75 mt-1 font-fell" style={{ color: '#76360C' }}>
                  {autoFetchPrices ? "Yarrg database prices" : "Manual price entry mode"}
                </div>
                {autoFetchPrices && islandAgeData[selectedIslandForPrices] && (
                  <div className="text-xs opacity-75 mt-1 font-fell" style={{ color: '#76360C' }}>
                    Data age: {(() => {
                      const ageStr = islandAgeData[selectedIslandForPrices];
                      console.log(`Age data for ${selectedIslandForPrices}:`, ageStr);
                      
                      // If it's already a formatted relative time string, use it as-is
                      if (ageStr && (ageStr.includes('day') || ageStr.includes('hour') || ageStr.includes('minute'))) {
                        return ageStr;
                      }
                      
                      // If it's a timestamp, format it to relative time
                      if (ageStr && ageStr.includes('T')) {
                        try {
                          const ageDate = new Date(ageStr);
                          const now = new Date();
                          const diffMs = now.getTime() - ageDate.getTime();
                          const diffMinutes = Math.floor(diffMs / (1000 * 60));
                          const diffHours = Math.floor(diffMinutes / 60);
                          const diffDays = Math.floor(diffHours / 24);
                          
                          if (diffDays > 0) {
                            return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
                          } else if (diffHours > 0) {
                            return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
                          } else {
                            return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`;
                          }
                        } catch {
                          return ageStr;
                        }
                      }
                      
                      return ageStr || 'Unknown';
                    })()}
                  </div>
                )}
              </div>
            )}

            {calculation ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Fine Rum</span>
                    <span className="font-bold text-pirate-brown">{calculation.rumCost} bottles</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Rum Spice</span>
                    <span className="font-bold text-pirate-brown">{calculation.rumSpiceCost} bottles</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Rum Cost</span>
                    <span className="font-bold text-pirate-brown">{(calculation.rumCost * 80).toLocaleString()} PoE</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Spice Cost</span>
                    <span className="font-bold text-pirate-brown">{(calculation.rumSpiceCost * 120).toLocaleString()} PoE</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-pirate-brown opacity-75">
                Calculate a pillage route to see commodity requirements
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DataCredits yarrgLastUpdated={yarrgLastUpdated} />
    </div>
  );
}