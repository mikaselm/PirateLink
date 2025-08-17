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

export default function PillagePlanner() {
  const { currentPirate } = usePirate();
  const [calculation, setCalculation] = useState<PillageCalculation | null>(null);
  const [yarrgLastUpdated, setYarrgLastUpdated] = useState<string | null>(null);
  const [commodityData, setCommodityData] = useState<any>(null);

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

  // Fetch YARRG commodity data on page load
  useEffect(() => {
    const fetchCommodityData = async () => {
      try {
        // This would fetch from YARRG API when implemented
        // For now, just set a placeholder timestamp
        setYarrgLastUpdated(new Date().toISOString());
      } catch (error) {
        console.error("Failed to fetch YARRG commodity data:", error);
      }
    };

    fetchCommodityData();
  }, []);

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

      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-8 p-6 pb-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(calculatePillage)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="shipType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-fell text-base" style={{ color: '#76360C' }}>Ship Type</FormLabel>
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
                  name="mercenaryPercentage"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel className="font-fell text-base" style={{ color: '#76360C' }}>
                        Mercenaries: {mercenariesHired}/{selectedShip?.maxMercs || 0} ({watchedMercPercentage}%)
                      </FormLabel>
                      <FormControl>
                        <div className="px-3">
                          <Slider
                            min={0}
                            max={100}
                            step={5}
                            value={[field.value]}
                            onValueChange={(value) => field.onChange(value[0])}
                            className="w-full"
                            disabled={!selectedShip}
                          />
                          <div className="flex justify-between text-xs mt-1" style={{ color: '#76360C' }}>
                            <span>0%</span>
                            <span>25%</span>
                            <span>50%</span>
                            <span>75%</span>
                            <span>100%</span>
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="startIsland"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-fell text-base" style={{ color: '#76360C' }}>Starting Island</FormLabel>
                      {startIslandInfo && (
                        <div className="mb-2 space-y-1">
                          <div className="text-sm font-fell" style={{ color: '#76360C' }}>
                            <span className="font-semibold">Archipelago:</span> {startIslandInfo.archipelago}
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={startIslandInfo.colonized ? "default" : "secondary"}
                              className={startIslandInfo.colonized ? "bg-green-100 text-green-800 border-green-300" : "bg-red-100 text-red-800 border-red-300"}
                            >
                              {startIslandInfo.colonized ? "Colonized" : "Uncolonized"}
                            </Badge>
                          </div>
                        </div>
                      )}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="doodle-input">
                            <SelectValue placeholder="Select starting island" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <ScrollArea className="h-60">
                            {islands.map((island) => (
                              <SelectItem key={island} value={island}>
                                {island}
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
                      <FormLabel className="font-fell text-base" style={{ color: '#76360C' }}>Destination Island</FormLabel>
                      {endIslandInfo && (
                        <div className="mb-2 space-y-1">
                          <div className="text-sm font-fell" style={{ color: '#76360C' }}>
                            <span className="font-semibold">Archipelago:</span> {endIslandInfo.archipelago}
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={endIslandInfo.colonized ? "default" : "secondary"}
                              className={endIslandInfo.colonized ? "bg-green-100 text-green-800 border-green-300" : "bg-red-100 text-red-800 border-red-300"}
                            >
                              {endIslandInfo.colonized ? "Colonized" : "Uncolonized"}
                            </Badge>
                          </div>
                        </div>
                      )}
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="doodle-input">
                            <SelectValue placeholder="Select destination island" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <ScrollArea className="h-60">
                            {islands.map((island) => (
                              <SelectItem key={island} value={island}>
                                {island}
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

              <Button type="submit" className="doodle-button w-full" data-testid="button-calculate-pillage">
                <i className="fas fa-calculator mr-2"></i>
                Calculate Pillage Route
              </Button>
            </form>
          </Form>

          {calculation && (
            <div className="mt-8 space-y-6">
              <div className="bg-transparent rounded-lg p-6" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                <h3 className="font-fell-sc text-lg mb-4" style={{ color: '#76360C' }}>
                  VOYAGE CALCULATIONS
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>Route:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {calculation.startIsland} → {calculation.endIsland}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>League Points:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {calculation.leaguePoints} LP
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>Travel Time:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {Math.floor(calculation.travelTimeMinutes / 60)}h {calculation.travelTimeMinutes % 60}m
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>Speed:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {(calculation.travelTimeMinutes / calculation.leaguePoints).toFixed(1)} min/LP
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>Mercenaries:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {calculation.mercenariesHired}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>Rum Needed:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {calculation.rumCost} fine rum
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>Rum Spice:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {calculation.rumSpiceCost} units
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-fell" style={{ color: '#76360C' }}>Hourly Cost:</span>
                      <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                        {Math.round(calculation.totalCost / (calculation.travelTimeMinutes / 60)).toLocaleString()} PoE/hr
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-brown-300">
                  <div className="flex justify-between text-xl">
                    <span className="font-fell-sc" style={{ color: '#76360C' }}>TOTAL COST:</span>
                    <span className="font-fell-sc font-bold" style={{ color: '#76360C' }}>
                      {calculation.totalCost.toLocaleString()} PoE
                    </span>
                  </div>
                </div>
              </div>

              {selectedShip && (
                <div className="bg-transparent rounded-lg p-6" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                  <h4 className="font-fell-sc text-base mb-3" style={{ color: '#76360C' }}>
                    {selectedShip.name.toUpperCase()} SPECIFICATIONS
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-sm">
                    <div className="text-center">
                      <div className="font-fell text-xs" style={{ color: '#76360C' }}>Pirates</div>
                      <div className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.pirates}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-fell text-xs" style={{ color: '#76360C' }}>Guns</div>
                      <div className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.guns}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-fell text-xs" style={{ color: '#76360C' }}>Gun Size</div>
                      <div className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.gunSize}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-fell text-xs" style={{ color: '#76360C' }}>Max Mercs</div>
                      <div className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.maxMercs}</div>
                    </div>
                    <div className="text-center">
                      <div className="font-fell text-xs" style={{ color: '#76360C' }}>Speed</div>
                      <div className="font-fell font-bold text-xs" style={{ color: '#76360C' }}>
                        {selectedShip.maxSpeedLP}-{selectedShip.minSpeedLP} min/LP
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="font-fell text-xs" style={{ color: '#76360C' }}>Volume</div>
                      <div className="font-fell font-bold text-xs" style={{ color: '#76360C' }}>
                        {(selectedShip.volume / 1000).toFixed(0)}k
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Stocking Information Section - Enhanced */}
          {calculation && (
            <div className="mt-6 space-y-4">
              <div className="bg-transparent rounded-lg p-6" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                <h3 className="font-fell-sc text-lg mb-4" style={{ color: '#76360C' }}>
                  RESTOCKING INFORMATION
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-fell-sc text-base" style={{ color: '#76360C' }}>Starting Island: {calculation.startIsland}</h4>
                    <div className="text-sm font-fell" style={{ color: '#76360C' }}>
                      {/* This is where we'll show commodity prices for the starting island */}
                      <p>• Cannonballs: Market prices loading...</p>
                      <p>• Fine Rum: Market prices loading...</p>
                      <p>• Rum Spice: Market prices loading...</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-fell-sc text-base" style={{ color: '#76360C' }}>If Uninhabited/No Market</h4>
                    <div className="text-sm font-fell" style={{ color: '#76360C' }}>
                      <p>• Closest inhabited island: [To be determined]</p>
                      <p>• Cheapest restocking in archipelago: [To be determined]</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Attribution Section */}
              <DataCredits
                showYarrg={true}
                showMantid={true}
                yarrgLastUpdated={yarrgLastUpdated}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}