import React, { useMemo, useState } from "react";
import { computeTotals, pairMap, bestDrink, type Ship, type Leg, type Config } from "@/utils/calc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Ship as ShipIcon, Clock, Zap, Package } from "lucide-react";

type Props = {
  islands: string[];
  graph: Record<string, string[]>;
  lpPairs?: Array<{ from: string; to: string; lp: number }>; // optional, drop in later
  defaultConfig?: Partial<Config>;
};

const DEFAULTS: Config = {
  minutesPerLP: { sloop:3.5, cutter:3.3, merchant:4.2, warBrig:4.5, warFrig:5.0 },
  battlesPerLP: 0.20,
  battleDurationMin: 8,
  cannonballsPerBattle: { sloop:20, cutter:24, merchant:40, warBrig:80, warFrig:120 },
  cannonballsPerLP: 2,
  crewSizeByShip: { sloop:4, cutter:6, merchant:8, warBrig:12, warFrig:20 },
  mercenariesPerShip: { sloop:6, cutter:10, merchant:18, warBrig:23, warFrig:54 },
  // Based on YPPedia: rum consumption varies by rank, using estimated rates per hour
  rumPerHour: {
    cabinPerson: 0.8, // Lower consumption
    pirate: 1.0,      // Baseline consumption  
    officer: 1.2      // Higher consumption
  },
  // YPPedia exact rates: 1 fine rum + 1.6 rum spice per mercenary per hour
  mercenaryRumPerHour: 1.0,
  mercenaryRumSpicePerHour: 1.6,
  mercenaryRumSpiceMinimum: 5 // 5 rum spice per mercenary to hire
};

const SHIP_LABELS = {
  sloop: "Sloop",
  cutter: "Cutter", 
  merchant: "Merchant Brig",
  warBrig: "War Brig",
  warFrig: "War Frigate"
};

export default function RouteCalculatorSection({ islands, graph, lpPairs, defaultConfig }: Props) {
  const cfg = { ...DEFAULTS, ...defaultConfig };
  const pairs = useMemo(() => pairMap(lpPairs), [lpPairs]);

  const [ship, setShip] = useState<Ship>("sloop");
  const [legs, setLegs] = useState<Leg[]>([{ from: "", to: "" }]);
  const [prices, setPrices] = useState({ rum: "", grog: "", swill: "" });
  const [mercenaries, setMercenaries] = useState<number>(0);

  const addLeg = () => {
    const last = legs[legs.length - 1];
    setLegs([...legs, { from: last.to || "", to: "" }]);
  };
  
  const updateLeg = (i: number, patch: Partial<Leg>) => {
    const copy = legs.slice();
    copy[i] = { ...copy[i], ...patch };
    setLegs(copy);
  };
  
  const removeLeg = (i: number) => setLegs(legs.filter((_, idx) => idx !== i));

  const connected = (from: string) => islands.filter(n => graph[from]?.includes(n));

  const validLegs = legs.filter(l => l.from && l.to);
  let result;
  try {
    result = computeTotals(ship, validLegs, cfg, pairs, graph, mercenaries);
  } catch (e) {
    result = null;
  }

  // Calculate drink recommendations
  const numPrices = {
    rum: prices.rum ? parseFloat(prices.rum) : undefined,
    grog: prices.grog ? parseFloat(prices.grog) : undefined,
    swill: prices.swill ? parseFloat(prices.swill) : undefined
  };
  const drinkAnalysis = bestDrink(numPrices);
  
  const maxMercenaries = cfg.mercenariesPerShip[ship];

  return (
    <div className="space-y-6">
      {/* Ship Selection */}
      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <ShipIcon className="w-6 h-6" style={{ color: '#76360C' }} />
            <div className="flex-1">
              <Label htmlFor="ship-select" className="text-base font-medium" style={{ color: '#76360C' }}>
                Ship Type
              </Label>
              <Select value={ship} onValueChange={(value) => setShip(value as Ship)}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SHIP_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Route Planning */}
      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2" style={{ color: '#76360C' }}>
              <i className="fas fa-map"></i>
              Route Planning
            </h3>
            
            {legs.map((l, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white/20 rounded-lg">
                <div className="flex-1">
                  <Select value={l.from} onValueChange={(value) => updateLeg(i, { from: value, to: "" })}>
                    <SelectTrigger>
                      <SelectValue placeholder="From island" />
                    </SelectTrigger>
                    <SelectContent>
                      {islands.map(island => (
                        <SelectItem key={island} value={island}>{island}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="text-lg" style={{ color: '#76360C' }}>→</div>

                <div className="flex-1">
                  <Select 
                    value={l.to} 
                    onValueChange={(value) => updateLeg(i, { to: value })} 
                    disabled={!l.from}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="To island" />
                    </SelectTrigger>
                    <SelectContent>
                      {(l.from ? connected(l.from) : []).map(island => (
                        <SelectItem key={island} value={island}>{island}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => removeLeg(i)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}

            <Button onClick={addLeg} variant="outline" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Leg
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Mercenaries */}
      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <i className="fas fa-user-friends text-2xl" style={{ color: '#76360C' }}></i>
            <div className="flex-1">
              <Label htmlFor="mercenaries" className="text-base font-medium" style={{ color: '#76360C' }}>
                Mercenaries (Max: {maxMercenaries})
              </Label>
              <Input
                id="mercenaries"
                type="number"
                min="0"
                max={maxMercenaries}
                value={mercenaries}
                onChange={(e) => setMercenaries(Math.min(maxMercenaries, Math.max(0, parseInt(e.target.value) || 0)))}
                className="mt-2"
                placeholder="Number of mercenaries to hire"
              />
              <div className="text-sm mt-1 opacity-75" style={{ color: '#76360C' }}>
                Requires 5 rum spice minimum + 1 rum + 1.6 rum spice per hour each
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#76360C' }}>
            <i className="fas fa-calculator"></i>
            Voyage Calculations
          </h3>

          {!lpPairs || lpPairs.length === 0 ? (
            <div className="mb-4 p-3 bg-yellow-100 border border-yellow-300 rounded-lg">
              <div className="text-sm text-yellow-800">
                Real LP data not loaded, using 5 LP per hop for now
              </div>
            </div>
          ) : null}

          {result ? (
            <div className="grid gap-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg">
                  <i className="fas fa-anchor text-2xl" style={{ color: '#76360C' }}></i>
                  <div>
                    <div className="text-sm opacity-80" style={{ color: '#76360C' }}>Total League Points</div>
                    <div className="text-xl font-bold" style={{ color: '#76360C' }}>{result.totalLP}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg">
                  <Clock className="w-8 h-8" style={{ color: '#76360C' }} />
                  <div>
                    <div className="text-sm opacity-80" style={{ color: '#76360C' }}>Total Time</div>
                    <div className="text-xl font-bold" style={{ color: '#76360C' }}>{result.time.hours}h ({result.time.total}m)</div>
                    <div className="text-xs opacity-60" style={{ color: '#76360C' }}>
                      Base: {result.time.base}m + Battles: {result.time.battles}m
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg">
                  <Zap className="w-8 h-8" style={{ color: '#76360C' }} />
                  <div>
                    <div className="text-sm opacity-80" style={{ color: '#76360C' }}>Expected Battles</div>
                    <div className="text-xl font-bold" style={{ color: '#76360C' }}>{result.battles.rounded}</div>
                    <div className="text-xs opacity-60" style={{ color: '#76360C' }}>
                      Expected: {result.battles.expected}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg">
                  <Package className="w-8 h-8" style={{ color: '#76360C' }} />
                  <div>
                    <div className="text-sm opacity-80" style={{ color: '#76360C' }}>Cannonballs</div>
                    <div className="text-xl font-bold" style={{ color: '#76360C' }}>{result.ammo.cannonballs}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg">
                  <i className="fas fa-wine-bottle text-2xl" style={{ color: '#76360C' }}></i>
                  <div>
                    <div className="text-sm opacity-80" style={{ color: '#76360C' }}>Total Rum Needed</div>
                    <div className="text-xl font-bold" style={{ color: '#76360C' }}>{result.supplies.rumUnits}</div>
                    <div className="text-xs opacity-60" style={{ color: '#76360C' }}>
                      {result.crew.size} crew: {result.crew.rumConsumption} + {result.mercenaries.count} mercs: {result.mercenaries.rumConsumption}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg">
                  <i className="fas fa-pepper-hot text-2xl" style={{ color: '#76360C' }}></i>
                  <div>
                    <div className="text-sm opacity-80" style={{ color: '#76360C' }}>Rum Spice Needed</div>
                    <div className="text-xl font-bold" style={{ color: '#76360C' }}>{result.supplies.rumSpiceUnits}</div>
                    <div className="text-xs opacity-60" style={{ color: '#76360C' }}>
                      Min: {result.mercenaries.rumSpiceMinimum} + Consumed: {result.mercenaries.rumSpiceConsumption}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 opacity-60" style={{ color: '#76360C' }}>
              Pick valid adjacent legs to see calculations
            </div>
          )}
        </CardContent>
      </Card>

      {/* Drink Value Helper */}
      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#76360C' }}>
            <i className="fas fa-glass-cheers"></i>
            Drink Value Helper
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <Label htmlFor="rum-price" style={{ color: '#76360C' }}>Rum Price</Label>
              <Input
                id="rum-price"
                placeholder="Enter rum price"
                value={prices.rum}
                onChange={(e) => setPrices(p => ({ ...p, rum: e.target.value }))}
                type="number"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="grog-price" style={{ color: '#76360C' }}>Grog Price</Label>
              <Input
                id="grog-price"
                placeholder="Enter grog price"
                value={prices.grog}
                onChange={(e) => setPrices(p => ({ ...p, grog: e.target.value }))}
                type="number"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="swill-price" style={{ color: '#76360C' }}>Swill Price</Label>
              <Input
                id="swill-price"
                placeholder="Enter swill price"
                value={prices.swill}
                onChange={(e) => setPrices(p => ({ ...p, swill: e.target.value }))}
                type="number"
                className="mt-1"
              />
            </div>
          </div>

          {drinkAnalysis.winner && (
            <div className="p-4 bg-green-100 border border-green-300 rounded-lg">
              <div className="font-semibold text-green-800 text-lg">
                {drinkAnalysis.recommendation}
              </div>
              <div className="text-sm text-green-700 mt-2">
                Cost per fine rum equivalent:
              </div>
              <div className="text-sm text-green-700">
                {Object.entries(drinkAnalysis.analysis)
                  .map(([drink, data]) => `${drink.charAt(0).toUpperCase() + drink.slice(1)}: ${data.costPerUnit.toFixed(1)} PoE`)
                  .join(" • ")}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}