
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import SubHeaderBanner from "@/components/subheader-banner";
import DataCredits from "@/components/data-credits";
import { usePirate } from "@/context/pirate-context";
import { PUZZLE_PIRATES_OCEANS } from "@shared/schema";
import { Ship, TrendingUp, MapPin, Clock } from "lucide-react";

// Import the route data
import emeraldGraphData from "@assets/emerald_graph_by_island_1755380717795.json";
import emeraldRoutesData from "@assets/emerald_routes_1755380717796.json";
import emeraldColonizedData from "@assets/emerald_archipelagos_colonized_1755381421769.json";

const tradeFormSchema = z.object({
  ocean: z.string().min(1, "Ocean selection is required"),
  startIsland: z.string().min(1, "Starting island is required"),
  endIsland: z.string().min(1, "Destination island is required"),
  maxHops: z.number().min(1).max(5).default(3),
});

type TradeForm = z.infer<typeof tradeFormSchema>;

interface RouteResult {
  path: string[];
  totalLeaguePoints: number;
  profitability?: number;
}

export default function TradeRoutes() {
  const { currentPirate } = usePirate();
  const [routes, setRoutes] = useState<RouteResult[]>([]);
  const [yarrgLastUpdated, setYarrgLastUpdated] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  const defaultOcean = currentPirate?.ocean || 'emerald';

  const form = useForm<TradeForm>({
    resolver: zodResolver(tradeFormSchema),
    defaultValues: {
      ocean: defaultOcean,
      startIsland: "",
      endIsland: "",
      maxHops: 3
    }
  });

  // Set YARRG update timestamp on load
  useEffect(() => {
    setYarrgLastUpdated(new Date().toISOString());
  }, []);

  // Helper function to get all colonized islands for a given ocean
  const getColonizedIslands = (ocean: string): Set<string> => {
    if (ocean !== 'emerald') return new Set();
    
    const colonizedIslands = new Set<string>();
    Object.values(emeraldColonizedData).forEach(archipelago => {
      archipelago.forEach(island => {
        if (island.colonized) {
          // Convert island name to the format used in graph data (lowercase with underscores)
          const graphFormat = island.name.toLowerCase().replace(/[\s']/g, '_').replace(/[^a-z0-9_]/g, '');
          colonizedIslands.add(graphFormat);
        }
      });
    });
    return colonizedIslands;
  };

  // Get available islands based on selected ocean (all islands with colonization status)
  const getAvailableIslands = (ocean: string) => {
    if (ocean === 'emerald') {
      const colonizedIslands = getColonizedIslands(ocean);
      return Object.keys(emeraldGraphData)
        .map(island => ({
          id: island,
          name: island.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          colonized: colonizedIslands.has(island)
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return [];
  };

  const availableIslands = getAvailableIslands(form.watch("ocean"));

  // Simple pathfinding algorithm
  const findRoutes = (start: string, end: string, maxHops: number, ocean: string): RouteResult[] => {
    if (ocean !== 'emerald') return [];
    
    const graph = emeraldGraphData as Record<string, Array<{to: string, lp: number}>>;
    const routes: RouteResult[] = [];
    
    const dfs = (current: string, target: string, path: string[], totalLp: number, hops: number) => {
      if (hops > maxHops) return;
      if (current === target) {
        routes.push({
          path: [...path, current],
          totalLeaguePoints: totalLp
        });
        return;
      }
      
      const connections = graph[current] || [];
      for (const connection of connections) {
        if (!path.includes(connection.to)) {
          dfs(connection.to, target, [...path, current], totalLp + connection.lp, hops + 1);
        }
      }
    };

    dfs(start, end, [], 0, 0);
    return routes.sort((a, b) => a.totalLeaguePoints - b.totalLeaguePoints).slice(0, 10);
  };

  const onSubmit = async (values: TradeForm) => {
    setIsCalculating(true);
    try {
      const calculatedRoutes = findRoutes(
        values.startIsland,
        values.endIsland,
        values.maxHops,
        values.ocean
      );
      setRoutes(calculatedRoutes);
    } catch (error) {
      console.error("Error calculating routes:", error);
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      <SubHeaderBanner title="Trade Routes" />
      
      <Card className="bg-transparent doodle-border">
        <CardHeader>
          <CardTitle className="font-fell-sc text-lg tracking-wide flex items-center gap-2" 
                     style={{ color: '#76360C' }}>
            <Ship className="h-5 w-5" />
            Route Planning
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="ocean"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-fell" style={{ color: '#76360C' }}>
                        Ocean
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="doodle-input">
                            <SelectValue placeholder="Select ocean" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PUZZLE_PIRATES_OCEANS.map((ocean) => (
                            <SelectItem key={ocean.value} value={ocean.value}>
                              {ocean.label}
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
                  name="maxHops"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-fell" style={{ color: '#76360C' }}>
                        Max Hops
                      </FormLabel>
                      <Select onValueChange={(value) => field.onChange(parseInt(value))} 
                              value={field.value.toString()}>
                        <FormControl>
                          <SelectTrigger className="doodle-input">
                            <SelectValue placeholder="Max hops" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">1 Hop</SelectItem>
                          <SelectItem value="2">2 Hops</SelectItem>
                          <SelectItem value="3">3 Hops</SelectItem>
                          <SelectItem value="4">4 Hops</SelectItem>
                          <SelectItem value="5">5 Hops</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startIsland"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-fell" style={{ color: '#76360C' }}>
                        From Island
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="doodle-input">
                            <SelectValue placeholder="Select starting island" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-48">
                          {availableIslands.map((island) => (
                            <SelectItem key={island.id} value={island.id}>
                              <div className="flex items-center justify-between w-full">
                                <span>{island.name}</span>
                                {!island.colonized && (
                                  <span className="text-xs text-red-600 ml-2">(Uninhabited)</span>
                                )}
                              </div>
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
                      <FormLabel className="font-fell" style={{ color: '#76360C' }}>
                        To Island
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="doodle-input">
                            <SelectValue placeholder="Select destination island" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="max-h-48">
                          {availableIslands.map((island) => (
                            <SelectItem key={island.id} value={island.id}>
                              <div className="flex items-center justify-between w-full">
                                <span>{island.name}</span>
                                {!island.colonized && (
                                  <span className="text-xs text-red-600 ml-2">(Uninhabited)</span>
                                )}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button
                type="submit"
                disabled={isCalculating}
                className="w-full doodle-button"
                style={{ background: 'rgba(118, 54, 12, 0.1)', border: '2px solid #76360C', color: '#76360C' }}
              >
                {isCalculating ? "Calculating Routes..." : "Find Routes"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {routes.length > 0 && (
        <Card className="bg-transparent doodle-border">
          <CardHeader>
            <CardTitle className="font-fell-sc text-lg tracking-wide flex items-center gap-2" 
                       style={{ color: '#76360C' }}>
              <TrendingUp className="h-5 w-5" />
              Route Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {routes.map((route, index) => (
                <div key={index} className="border-2 border-amber-600/30 rounded-lg p-4 bg-amber-50/20">
                  <div className="flex justify-between items-center mb-2">
                    <Badge variant="outline" className="font-fell">
                      Route {index + 1}
                    </Badge>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" style={{ color: '#76360C' }} />
                      <span className="font-fell text-sm" style={{ color: '#76360C' }}>
                        {route.totalLeaguePoints} LP
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {route.path.map((island, hopIndex) => (
                      <div key={hopIndex} className="flex items-center">
                        <Badge variant="secondary" className="font-fell">
                          {island.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </Badge>
                        {hopIndex < route.path.length - 1 && (
                          <span className="mx-2 text-amber-600">→</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <DataCredits 
        yarrgLastUpdated={yarrgLastUpdated}
        sources={["YARRG", "Mantid"]}
      />
    </div>
  );
}
