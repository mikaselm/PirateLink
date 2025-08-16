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
import { SHIP_TYPES, OCEAN_ISLANDS, type PillageCalculation } from "@shared/schema";
import { usePirate } from "@/context/pirate-context";
import SubHeaderBanner from "@/components/subheader-banner";
import DataCredits from "@/components/data-credits";

const pillageFormSchema = z.object({
  shipType: z.string().min(1, "Ship type is required"),
  startIsland: z.string().min(1, "Starting island is required"),
  endIsland: z.string().min(1, "Ending island is required"),
  mercenaryPercentage: z.number().min(0, "Cannot be negative").max(100, "Cannot exceed 100%"),
  ocean: z.string().min(1, "Ocean is required")
});

type PillageForm = z.infer<typeof pillageFormSchema>;

// Placeholder for the PillageCalculator component - assuming it's defined elsewhere
// For demonstration, we'll just use a simple div. Replace with your actual component.
const PillageCalculator = ({ calculation }: { calculation: PillageCalculation }) => (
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
);


export default function PillagePlanner() {
  const { currentPirate } = usePirate();
  const [calculation, setCalculation] = useState<PillageCalculation | null>(null);
  const [yarrgLastUpdated, setYarrgLastUpdated] = useState<string | null>(null);
  const [commodityData, setCommodityData] = useState<any>(null);
  const [restockingInfo, setRestockingInfo] = useState<any>(null); // State for restocking info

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
  const selectedShip = SHIP_TYPES.find(ship => ship.name === watchedShipType);
  const mercenariesHired = selectedShip ? Math.floor((watchedMercPercentage / 100) * selectedShip.maxMercs) : 0;

  const calculatePillage = (data: PillageForm) => {
    const ship = SHIP_TYPES.find(s => s.name === data.shipType);
    if (!ship) return;

    // Placeholder for restocking data - replace with actual YARRG data fetch
    const mockRestockingInfo = {
      canRestockHere: Math.random() > 0.5, // Simulate whether restock is possible
      cannonballCost: Math.floor(Math.random() * 50) + 10,
      rumCost: Math.floor(Math.random() * 100) + 20,
      rumSpiceCost: Math.floor(Math.random() * 150) + 30,
      totalCost: 0,
      nearestRestockIsland: "Port Royale",
      distanceToRestock: 15
    };
    mockRestockingInfo.totalCost = mockRestockingInfo.cannonballCost + mockRestockingInfo.rumCost + mockRestockingInfo.rumSpiceCost;
    setRestockingInfo(mockRestockingInfo);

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

  const islands = OCEAN_ISLANDS[defaultOcean as keyof typeof OCEAN_ISLANDS] || [];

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
                          <ScrollArea className="h-60">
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
                      <FormLabel className="font-fell text-base" style={{ color: '#76360C' }}>Target Island</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="doodle-input">
                            <SelectValue placeholder="Select target island" />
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

          {/* Restocking Information Section - Enhanced */}
          {restockingInfo && (
            <>
              <SubHeaderBanner title="Restocking Information" />
              <Card className="bg-transparent doodle-border">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {restockingInfo.canRestockHere ? (
                      <div className="border-2 border-green-500/30 rounded-lg p-4 bg-green-50/20">
                        <h4 className="font-fell-sc text-base mb-3" style={{ color: '#76360C' }}>
                          ⚓ Restocking Available at Starting Island
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm font-fell">
                          <div>
                            <span className="text-gray-600">Cannonballs:</span>
                            <br />
                            <span style={{ color: '#76360C' }}>{restockingInfo.cannonballCost} PoE each</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Rum:</span>
                            <br />
                            <span style={{ color: '#76360C' }}>{restockingInfo.rumCost} PoE each</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Rum Spice:</span>
                            <br />
                            <span style={{ color: '#76360C' }}>{restockingInfo.rumSpiceCost} PoE each</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Total Cost:</span>
                            <br />
                            <span className="font-bold" style={{ color: '#76360C' }}>
                              {restockingInfo.totalCost.toLocaleString()} PoE
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-orange-500/30 rounded-lg p-4 bg-orange-50/20">
                        <h4 className="font-fell-sc text-base mb-3" style={{ color: '#76360C' }}>
                          ⚠️ No Restocking Available at Starting Island
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-fell">
                          <div>
                            <span className="text-gray-600">Nearest Restock Island:</span>
                            <br />
                            <span style={{ color: '#76360C' }}>{restockingInfo.nearestRestockIsland}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Distance:</span>
                            <br />
                            <span style={{ color: '#76360C' }}>{restockingInfo.distanceToRestock} League Points</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {calculation && (
            <>
              <SubHeaderBanner title="Voyage Summary" />
              <Card className="bg-transparent doodle-border">
                <CardContent className="pt-6">
                  <PillageCalculator calculation={calculation} />
                </CardContent>
              </Card>
            </>
          )}

          {/* Data Attribution Section */}
          <DataCredits
            showYarrg={true}
            showMantid={true}
            yarrgLastUpdated={yarrgLastUpdated}
          />
        </CardContent>
      </Card>
    </div>
  );
}