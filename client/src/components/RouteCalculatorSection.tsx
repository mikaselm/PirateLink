import React, { useMemo, useState } from "react";
import { computeTotals, pairMap, bestDrink, type Ship, type Leg, type Config } from "@/utils/calc";
import { SHIP_TYPES } from "../../../shared/schema";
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
  // YPPedia exact ship capacities
  maxCrewByShip: { sloop:7, cutter:12, merchant:20, warBrig:30, warFrig:75 },
  maxSwabbiesByShip: { sloop:5, cutter:10, merchant:18, warBrig:22, warFrig:54 },
  maxMercenariesByShip: { sloop:6, cutter:10, merchant:18, warBrig:23, warFrig:54 },
  // Based on YPPedia: rum consumption varies by rank, using estimated rates per hour
  rumPerHour: {
    cabinPerson: 0.8, // Lower consumption
    pirate: 1.0,      // Baseline consumption  
    officer: 1.2      // Higher consumption
  },
  // Swabbies consume less rum than pirates
  swabbieRumPerHour: 0.6,
  // YPPedia exact rates: 1 fine rum + 1.6 rum spice per mercenary per hour
  mercenaryRumPerHour: 1.0,
  mercenaryRumSpicePerHour: 1.6,
  mercenaryRumSpiceMinimum: 5 // 5 rum spice per mercenary to hire
};

// Create ship options from the shared schema
const SHIP_OPTIONS = SHIP_TYPES.map(ship => ({
  value: ship.name.toLowerCase().replace(/ /g, ''),
  label: ship.name
}));

export default function RouteCalculatorSection({ islands, graph, lpPairs, defaultConfig }: Props) {
  const cfg = { ...DEFAULTS, ...defaultConfig };
  const pairs = useMemo(() => pairMap(lpPairs), [lpPairs]);

  const [ship, setShip] = useState<Ship>("sloop");
  const [legs, setLegs] = useState<Leg[]>([{ from: "", to: "" }]);
  const [prices, setPrices] = useState({ rum: "", grog: "", swill: "" });
  const [swabbiePercent, setSwabbiePercent] = useState<number>(100);
  const [mercenaryPercent, setMercenaryPercent] = useState<number>(0);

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
    result = computeTotals(ship, validLegs, cfg, pairs, graph, swabbiePercent, mercenaryPercent);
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
  
  // Get current ship capacities
  const maxSwabbies = cfg.maxSwabbiesByShip[ship];
  const maxMercenaries = cfg.maxMercenariesByShip[ship];
  const maxCrew = cfg.maxCrewByShip[ship];
  
  // Calculate current crew numbers - when both are at 100%, prioritize mercenaries
  const swabbieCount = Math.floor((swabbiePercent / 100) * maxSwabbies);
  const mercenaryCount = Math.floor((mercenaryPercent / 100) * maxMercenaries);
  
  // If both are hired, prioritize mercenaries up to max capacity, then fill with swabbies
  let currentMercenaries, currentSwabbies;
  if (swabbiePercent > 0 && mercenaryPercent > 0) {
    currentMercenaries = mercenaryCount;
    const remainingBotSlots = Math.max(0, (maxCrew - 1) - currentMercenaries); // -1 for at least one player
    currentSwabbies = Math.min(swabbieCount, remainingBotSlots);
  } else {
    currentMercenaries = mercenaryCount;
    currentSwabbies = swabbieCount;
  }
  
  const totalBots = currentSwabbies + currentMercenaries;
  const availablePlayerSlots = maxCrew - totalBots;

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
                  {SHIP_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>{label}</SelectItem>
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

      {/* Crew Configuration */}
      <Card className="bg-transparent doodle-border">
        <CardContent className="pt-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: '#76360C' }}>
            <i className="fas fa-users"></i>
            Configure Crew ({ship.charAt(0).toUpperCase() + ship.slice(1)} - Max {maxCrew})
          </h3>
          
          <div className="space-y-6">
            {/* Swabbies Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label className="text-base font-medium" style={{ color: '#76360C' }}>
                  Swabbies to hire: {swabbiePercent}%
                </Label>
                <span className="text-sm opacity-75" style={{ color: '#76360C' }}>
                  {currentSwabbies}/{maxSwabbies}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={swabbiePercent}
                onChange={(e) => setSwabbiePercent(parseInt(e.target.value))}
                className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #8B4513 0%, #8B4513 ${swabbiePercent}%, #F5DEB3 ${swabbiePercent}%, #F5DEB3 100%)`
                }}
              />
              <div className="text-xs mt-1 opacity-60" style={{ color: '#76360C' }}>
                Standard crew, consume rum at lower rate than players
              </div>
            </div>

            {/* Mercenaries Slider */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label className="text-base font-medium" style={{ color: '#76360C' }}>
                  Mercenaries to hire: {mercenaryPercent}%
                </Label>
                <span className="text-sm opacity-75" style={{ color: '#76360C' }}>
                  {currentMercenaries}/{maxMercenaries}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={mercenaryPercent}
                onChange={(e) => setMercenaryPercent(parseInt(e.target.value))}
                className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer"
                style={{
                  background: `linear-gradient(to right, #DC143C 0%, #DC143C ${mercenaryPercent}%, #F5DEB3 ${mercenaryPercent}%, #F5DEB3 100%)`
                }}
              />
              <div className="text-xs mt-1 opacity-60" style={{ color: '#76360C' }}>
                Requires 5 rum spice minimum + 1 rum + 1.6 rum spice per hour each
              </div>
            </div>
            
            {/* Crew Summary */}
            <div className="p-3 bg-white/10 rounded-lg">
              <div className="text-sm font-medium mb-1" style={{ color: '#76360C' }}>
                Total Crew: {totalBots + Math.max(1, availablePlayerSlots)}/{maxCrew}
              </div>
              <div className="text-xs opacity-75" style={{ color: '#76360C' }}>
                {Math.max(1, availablePlayerSlots)} players + {currentSwabbies} swabbies + {currentMercenaries} mercenaries
              </div>
              {totalBots > maxCrew - 1 && (
                <div className="text-xs text-red-600 mt-1">
                  ⚠️ Not enough room for player crew!
                </div>
              )}
              {swabbiePercent > 0 && mercenaryPercent > 0 && (
                <div className="text-xs text-blue-600 mt-1">
                  ℹ️ Both bot types selected - mercenaries prioritized
                </div>
              )}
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
                      Players: {result.crew.playerRumConsumption} + Swabbies: {result.crew.swabbieRumConsumption} + Mercs: {result.crew.mercenaryRumConsumption}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-white/10 rounded-lg">
                  <i className="fas fa-pepper-hot text-2xl" style={{ color: '#76360C' }}></i>
                  <div>
                    <div className="text-sm opacity-80" style={{ color: '#76360C' }}>Rum Spice Needed</div>
                    <div className="text-xl font-bold" style={{ color: '#76360C' }}>{result.supplies.rumSpiceUnits}</div>
                    <div className="text-xs opacity-60" style={{ color: '#76360C' }}>
                      Min: {result.supplies.mercenaryRumSpiceMinimum} (for hiring)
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