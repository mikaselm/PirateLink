import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SHIP_TYPES, OCEAN_ISLANDS, type PillageCalculation } from "@shared/schema";

const pillageFormSchema = z.object({
  shipType: z.string().min(1, "Ship type is required"),
  startIsland: z.string().min(1, "Starting island is required"),
  endIsland: z.string().min(1, "Ending island is required"),
  mercenariesHired: z.number().min(0, "Cannot be negative").max(200, "Too many mercenaries"),
  ocean: z.string().min(1, "Ocean is required")
});

type PillageForm = z.infer<typeof pillageFormSchema>;

interface PillageCalculatorProps {
  ocean: string;
}

export default function PillageCalculator({ ocean }: PillageCalculatorProps) {
  const [calculation, setCalculation] = useState<PillageCalculation | null>(null);

  const form = useForm<PillageForm>({
    resolver: zodResolver(pillageFormSchema),
    defaultValues: {
      shipType: "",
      startIsland: "",
      endIsland: "",
      mercenariesHired: 0,
      ocean: ocean
    }
  });

  const watchedShipType = form.watch("shipType");
  const selectedShip = SHIP_TYPES.find(ship => ship.name === watchedShipType);

  const calculatePillage = (data: PillageForm) => {
    const ship = SHIP_TYPES.find(s => s.name === data.shipType);
    if (!ship) return;

    // Simple league point calculation (in real app, you'd use actual island distances)
    const baseLeaguePoints = Math.floor(Math.random() * 15) + 5; // 5-20 league points

    // Travel time calculation based on ship speed
    const travelTimeMinutes = baseLeaguePoints * ship.maxSpeed;

    // Mercenary costs (1 fine rum + 1.6 rum spice per merc per hour)
    const voyageHours = travelTimeMinutes / 60;
    const rumCost = data.mercenariesHired * voyageHours * 1; // 1 fine rum per hour
    const rumSpiceCost = data.mercenariesHired * voyageHours * 1.6; // 1.6 rum spice per hour

    // Estimated costs (PoE values - adjust as needed)
    const rumCostPoE = rumCost * 50; // ~50 PoE per fine rum
    const rumSpiceCostPoE = rumSpiceCost * 80; // ~80 PoE per rum spice
    const totalCost = rumCostPoE + rumSpiceCostPoE;

    const result: PillageCalculation = {
      shipType: data.shipType,
      startIsland: data.startIsland,
      endIsland: data.endIsland,
      leaguePoints: baseLeaguePoints,
      travelTimeMinutes: Math.round(travelTimeMinutes),
      mercenariesHired: data.mercenariesHired,
      rumCost: Math.round(rumCost * 10) / 10,
      rumSpiceCost: Math.round(rumSpiceCost * 10) / 10,
      totalCost: Math.round(totalCost)
    };

    setCalculation(result);
  };

  const islands = OCEAN_ISLANDS[ocean as keyof typeof OCEAN_ISLANDS] || [];

  return (
    <Card className="bg-transparent doodle-border">
      <CardContent className="pt-8 p-6 pb-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(calculatePillage)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                              {ship.name} ({ship.pirates} pirates)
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
                name="mercenariesHired"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-fell text-base" style={{ color: '#76360C' }}>
                      Mercenaries ({selectedShip ? `Max: ${selectedShip.maxMercs}` : 'Select ship first'})
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        className="doodle-input"
                        placeholder="0"
                        min="0"
                        max={selectedShip?.maxMercs || 0}
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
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
                        {islands.map((island) => (
                          <SelectItem key={island} value={island}>
                            {island}
                          </SelectItem>
                        ))}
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
                    <FormLabel className="font-fell text-base" style={{ color: '#76360C' }}>Ending Island</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="doodle-input">
                          <SelectValue placeholder="Select ending island" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {islands.map((island) => (
                          <SelectItem key={island} value={island}>
                            {island}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="doodle-button w-full">
              <i className="fas fa-calculator mr-2"></i>
              Calculate Pillage
            </Button>
          </form>
        </Form>

        {/* Data Freshness Info */}
        {calculation && (
          <div className="mt-4 p-3 bg-white/10 border border-amber-700/20 rounded text-xs font-fell" style={{ color: '#76360C' }}>
            <div className="opacity-75">
              Note: This calculator uses estimated costs. For real-time commodity prices, use the Route Calculator with YARRG data.
            </div>
          </div>
        )}

        {calculation && (
          <div className="mt-6 space-y-4">
            <div className="bg-transparent rounded-lg p-4" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
              <h3 className="font-fell-sc text-lg mb-3" style={{ color: '#76360C' }}>
                PILLAGE CALCULATIONS
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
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
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-fell" style={{ color: '#76360C' }}>Mercenaries:</span>
                    <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                      {calculation.mercenariesHired}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-fell" style={{ color: '#76360C' }}>Rum Needed:</span>
                    <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                      {calculation.rumCost}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-fell" style={{ color: '#76360C' }}>Rum Spice:</span>
                    <span className="font-fell font-bold" style={{ color: '#76360C' }}>
                      {calculation.rumSpiceCost}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-brown-300">
                <div className="flex justify-between text-lg">
                  <span className="font-fell-sc" style={{ color: '#76360C' }}>ESTIMATED COST:</span>
                  <span className="font-fell-sc font-bold" style={{ color: '#76360C' }}>
                    {calculation.totalCost.toLocaleString()} PoE
                  </span>
                </div>
              </div>
            </div>

            {selectedShip && (
              <div className="bg-transparent rounded-lg p-4" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                <h4 className="font-fell-sc text-base mb-2" style={{ color: '#76360C' }}>
                  {selectedShip.name.toUpperCase()} SPECIFICATIONS
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-fell" style={{ color: '#76360C' }}>Pirates:</span>
                    <span className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.pirates}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-fell" style={{ color: '#76360C' }}>Guns:</span>
                    <span className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.guns} ({selectedShip.gunSize})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-fell" style={{ color: '#76360C' }}>Max Mercs:</span>
                    <span className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.maxMercs}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-fell" style={{ color: '#76360C' }}>Volume:</span>
                    <span className="font-fell font-bold" style={{ color: '#76360C' }}>{selectedShip.volume.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}