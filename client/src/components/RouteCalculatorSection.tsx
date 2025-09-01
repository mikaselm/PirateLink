import React, { useMemo, useState, useEffect } from "react";
import { computeTotals, pairMap, bestDrink, type Ship, type Leg, type Config } from "@/utils/calc";
import { SHIP_TYPES } from "../../../shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus, Ship as ShipIcon, Clock, Zap, Package, Home, TreePine } from "lucide-react";
import { useQuery } from '@tanstack/react-query';
import FullWidthHeader from "@/components/full-width-header";
import SubHeaderBanner from "@/components/subheader-banner";

// Import ship images
import sloopImage from '@assets/Sloop_dock_1755466173806.png';
import cutterImage from '@assets/Cutter_dock_1755466173807.png';
import dhowImage from '@assets/Dhow_dock_1755466173806.png';
import fanchuanImage from '@assets/Fanchuan_dock_1755466173805.png';
import longshipImage from '@assets/Longship_dock_1755466173805.png';
import baghlaImage from '@assets/Baghlah_dock_1755466173804.png';
import junkImage from '@assets/Junk_dock_1755466173804.png';
import merchantBrigImage from '@assets/Merchant_brig_dock_1755466173803.png';
import warBrigImage from '@assets/War_brig_dock_1755466173803.png';
import merchantGalleonImage from '@assets/Merchant_galleon_dock_1755466173802.png';
import warGalleonImage from '@assets/War_galleon_dock_1755466173801.png';
import xebecImage from '@assets/Xebec_dock_1755466173800.png';
import warFrigateImage from '@assets/War_frigate_dock_1755466173799.png';
import grandFrigateImage from '@assets/Grand_frigate_dock_1755466173797.png';


type Props = {
  islands: string[];
  graph: Record<string, string[]>;
  lpPairs?: Array<{ from: string; to: string; lp: number }>; // optional, drop in later
  defaultConfig?: Partial<Config>;
  selectedOcean?: string; // Added selectedOcean prop
};

// Create configuration from SHIP_TYPES data automatically
const createShipConfig = () => {
  const minutesPerLP: Record<string, number> = {};
  const cannonballsPerBattle: Record<string, number> = {};
  const maxCrewByShip: Record<string, number> = {};
  const maxSwabbiesByShip: Record<string, number> = {};
  const maxMercenariesByShip: Record<string, number> = {};

  // Specific max swabbie counts per user requirements
  const specificSwabbieCounts: Record<string, number> = {
    'warbrig': 22,
    'wargalleon': 32,
    'xebec': 36,
    'warfrigate': 54,
    'grandfrigate': 75
  };

  SHIP_TYPES.forEach(ship => {
    const key = ship.name.toLowerCase().replace(/ /g, '');
    minutesPerLP[key] = ship.minSpeedLP * 3.5; // Base sloop timing scaled by speed
    cannonballsPerBattle[key] = ship.shots; // Based on guns and shots
    maxCrewByShip[key] = ship.pirates;
    
    // Use specific swabbie count if defined, otherwise use formula
    maxSwabbiesByShip[key] = specificSwabbieCounts[key] || Math.max(1, ship.pirates - 2);
    maxMercenariesByShip[key] = ship.maxMercs;
  });

  return { minutesPerLP, cannonballsPerBattle, maxCrewByShip, maxSwabbiesByShip, maxMercenariesByShip };
};

const shipConfig = createShipConfig();

const DEFAULTS: Config = {
  minutesPerLP: shipConfig.minutesPerLP as any,
  battlesPerLP: 0.20,
  battleDurationMin: 8,
  cannonballsPerBattle: shipConfig.cannonballsPerBattle as any,
  cannonballsPerLP: 30,
  // YPPedia exact ship capacities
  maxCrewByShip: shipConfig.maxCrewByShip as any,
  maxSwabbiesByShip: shipConfig.maxSwabbiesByShip as any,
  maxMercenariesByShip: shipConfig.maxMercenariesByShip as any,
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
  mercenaryRumSpiceMinimum: 5, // 5 rum spice per mercenary to hire
  rumSafetyMargin: 0.30, // 30% extra for losses
  cannonballSafetyMargin: 0.30 // 30% extra for losses
};

// Create ship options from the shared schema with proper mapping
const SHIP_OPTIONS = SHIP_TYPES.map(ship => ({
  value: ship.name.toLowerCase().replace(/ /g, ''),
  label: ship.name
}));

export default function RouteCalculatorSection({ islands, graph, lpPairs: initialLPPairs, defaultConfig, selectedOcean }: Props) {
  // Read battle settings from localStorage
  const [minutesPerBattle, setMinutesPerBattle] = useState(() => 
    Number(localStorage.getItem("minutesPerBattle")) || 8
  );
  const [cannonballsPerBattle, setCannonballsPerBattle] = useState(() => 
    Number(localStorage.getItem("cannonballsPerBattle")) || 2
  );

  // Update config with user settings
  const cfg = { 
    ...DEFAULTS, 
    ...defaultConfig,
    battleDurationMin: minutesPerBattle,
    cannonballsPerLP: cannonballsPerBattle
  };

  // Listen for localStorage changes (when settings are updated)
  useEffect(() => {
    const handleStorageChange = () => {
      const newMinutesPerBattle = Number(localStorage.getItem("minutesPerBattle")) || 8;
      const newCannonballsPerBattle = Number(localStorage.getItem("cannonballsPerBattle")) || 2;
      setMinutesPerBattle(newMinutesPerBattle);
      setCannonballsPerBattle(newCannonballsPerBattle);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Load LP data for the selected ocean
  const { data: lpData, isLoading: lpLoading } = useQuery({
    queryKey: ['lp-data', selectedOcean],
    queryFn: async () => {
      if (!selectedOcean) return null;

      // For now, we'll use the emerald data directly
      // In the future, this could be dynamic based on selectedOcean
      if (selectedOcean === 'emerald') {
        try {
          // Load the real emerald routes data
          const routesResponse = await fetch('/attached_assets/emerald_routes_1755387151977.json');
          const graphResponse = await fetch('/attached_assets/emerald_graph_by_island_1755387156069.json');

          if (routesResponse.ok && graphResponse.ok) {
            const routes = await routesResponse.json();
            const graph = await graphResponse.json();
            return { routes: routes.routes, graph };
          }
        } catch (error) {
          console.error('Failed to load real LP data:', error);
        }
      }

      // Fallback to API if available
      try {
        const response = await fetch(`/api/pillage-data/${selectedOcean}/routes`);
        if (!response.ok) return null;
        return await response.json();
      } catch (error) {
        console.error('Failed to load LP data:', error);
        return null;
      }
    },
    enabled: !!selectedOcean
  });

  // Process LP pairs from real data
  const lpPairs = useMemo(() => {
    if (!lpData?.routes) return initialLPPairs || []; // Use initialLPPairs as fallback
    return lpData.routes.map((route: any) => ({
      from: route.from,
      to: route.to,
      lp: route.league_points || route.lp
    }));
  }, [lpData, initialLPPairs]);


  const pairs = useMemo(() => {
    const pairMapResult = pairMap(lpPairs);
    console.log('LP Pairs sample:', Array.from(pairMapResult.entries()).slice(0, 5));
    console.log('Total LP pairs:', pairMapResult.size);
    return pairMapResult;
  }, [lpPairs]);

  const [ship, setShip] = useState<Ship>("sloop"); // Proper state management for ship selection

  const [legs, setLegs] = useState<Leg[]>([{ from: "", to: "" }]);
  const [prices, setPrices] = useState<any>({});
  const [archipelagoPrices, setArchipelagoPrices] = React.useState<any>(null);
  const [isPotentiallyStaleData, setIsPotentiallyStaleData] = React.useState(false);
  const [selectedIslandForPrices, setSelectedIslandForPrices] = useState<string>("");
  const [autoFetchPrices, setAutoFetchPrices] = useState<boolean>(true);
  const [swabbiePercent, setSwabbiePercent] = useState<number>(100);
  const [mercenaryPercent, setMercenaryPercent] = useState<number>(0);
  const [rumDisplayType, setRumDisplayType] = useState<"Fine Rum" | "Grog" | "Swill">("Fine Rum");
  const [userSelectedRumType, setUserSelectedRumType] = useState<boolean>(false);
  const [lastUpdatedTime, setLastUpdatedTime] = useState<string | null>(null);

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

  // Create island graph for pathfinding
  const islandGraph = useMemo(() => {
    // If we have real graph data from JSON files, use it directly
    if (lpData?.graph) {
      const graph: Record<string, string[]> = {};

      // Helper function to properly format island names
      const formatIslandName = (underscoreName: string): string => {
        return underscoreName
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')
          .replace(/\bIsle\b/g, 'Isle')
          .replace(/\bOf\b/g, 'of')
          .replace(/\bThe\b/g, 'The')
          .replace(/\bDa\b/g, 'da')
          .replace(/\bMcguffins\b/g, "McGuffin's")
          .replace(/\bMessiers\b/g, "Messier's")
          .replace(/\bHubbles\b/g, "Hubble's")
          .replace(/\bIlha Da Aguia\b/g, "Ilha da Aguia")
          .replace(/\bJacks Last Gift\b/g, "Jack's Last Gift")
          .replace(/\bEdgars Choice\b/g, "Edgar's Choice")
          .replace(/\bSho-ke\b/g, "Sho-ke");
      };

      // Convert the real graph data to the format we need
      Object.entries(lpData.graph).forEach(([island, connections]: [string, any]) => {
        const displayName = formatIslandName(island);

        const connectedIslands = (connections as any[]).map(conn => {
          return formatIslandName(conn.to);
        });

        graph[displayName] = connectedIslands;
      });

      console.log('Built graph from real JSON data:', Object.keys(graph).length, 'islands');
      console.log('Sample connections for Admiral Island:', graph['Admiral Island']);
      return graph;
    }

    // Use the static graph data from islands.ts as fallback
    console.log('Using static graph data from islands.ts');
    console.log('Static graph connections for Admiral Island:', graph['Admiral Island']);
    return graph;
  }, [lpData, graph]);


  const connected = (from: string) => {
    const connections = islandGraph[from] || [];
    console.log(`Getting connections for "${from}":`, connections);
    console.log('Available graph keys sample:', Object.keys(islandGraph).slice(0, 5));
    // Return all connections that exist in the graph, don't filter by islands array
    return connections;
  };



  const validLegs = legs.filter(l => l.from && l.to);
  let result;
  try {
    result = computeTotals(ship, validLegs, cfg, pairs, islandGraph, swabbiePercent, mercenaryPercent);
  } catch (e) {
    result = null;
  }

  // Helper function to format data age
  const formatDataAge = (dateString: string | null): string => {
    if (!dateString) return "";

    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return "today";
      if (diffDays === 1) return "1 day";
      return `${diffDays} days`;
    } catch {
      return "";
    }
  };

  // Calculate drink recommendations
  const numPrices = {
    rum: prices.rum ? parseFloat(prices.rum) : undefined,
    grog: prices.grog ? parseFloat(prices.grog) : undefined,
    swill: prices.swill ? parseFloat(prices.swill) : undefined
  };
  const drinkAnalysis = bestDrink(numPrices, false);

  // Automatically set price island to the starting island when available
  React.useEffect(() => {
    if (legs.length > 0 && legs[0].from && !selectedIslandForPrices) {
      setSelectedIslandForPrices(legs[0].from);
    }
  }, [legs, selectedIslandForPrices]);

  // Reset user selection when island changes to allow auto-selection for new island
  React.useEffect(() => {
    setUserSelectedRumType(false);
  }, [selectedIslandForPrices]);

  // Fetch real prices from Yarrg database
  const fetchPricesForIsland = async (island: string) => {
    if (!island || !autoFetchPrices || !selectedOcean) {
      setIsPotentiallyStaleData(false); // Reset flag if conditions not met
      return;
    }

    try {
      console.log(`Fetching prices for ${island} from Yarrg database...`);
      const response = await fetch(`/api/commodity-prices?ocean=${selectedOcean}&island=${encodeURIComponent(island)}&includeCannonballs=true&includeRumSpice=true`);

      if (response.ok) {
        const data = await response.json();
        console.log('Received price data:', data);

        // Check if island is uninhabited (no commodities available at all)
        const isUninhabited = data.available.length === 0;
        setIsPotentiallyStaleData(isUninhabited); // Set flag if uninhabited

        setPrices({
          rum: data.prices.fineRum?.price?.toString() || (isUninhabited ? "Uninhabited" : ""),
          rumAge: data.prices.fineRum?.dataAge || null,
          grog: data.prices.grog?.price?.toString() || (isUninhabited ? "Uninhabited" : ""),
          grogAge: data.prices.grog?.dataAge || null,
          swill: data.prices.swill?.price?.toString() || (isUninhabited ? "Uninhabited" : ""),
          swillAge: data.prices.swill?.dataAge || null,
          smallCannonballs: data.prices.smallCannonballs?.price?.toString() || (isUninhabited ? "Uninhabited" : ""),
          smallCannonballsAge: data.prices.smallCannonballs?.dataAge || null,
          mediumCannonballs: data.prices.mediumCannonballs?.price?.toString() || (isUninhabited ? "Uninhabited" : ""),
          mediumCannonballsAge: data.prices.mediumCannonballs?.dataAge || null,
          largeCannonballs: data.prices.largeCannonballs?.price?.toString() || (isUninhabited ? "Uninhabited" : ""),
          largeCannonballsAge: data.prices.largeCannonballs?.dataAge || null,
          rumSpice: data.prices.rumSpice?.price?.toString() || (isUninhabited ? "Uninhabited" : ""),
          rumSpiceAge: data.prices.rumSpice?.dataAge || null
        });
        setLastUpdatedTime(data.lastUpdated);
      } else {
        console.error('Failed to fetch prices:', response.status);
        // On error, show as uninhabited and set flag
        setPrices({ 
          rum: "Uninhabited", 
          grog: "Uninhabited", 
          swill: "Uninhabited",
          smallCannonballs: "Uninhabited",
          mediumCannonballs: "Uninhabited", 
          largeCannonballs: "Uninhabited",
          rumSpice: "Uninhabited",
          rumAge: null,
          grogAge: null,
          swillAge: null,
          smallCannonballsAge: null,
          mediumCannonballsAge: null,
          largeCannonballsAge: null,
          rumSpiceAge: null
        });
        setIsPotentiallyStaleData(true);
        setLastUpdatedTime(null);
      }
    } catch (error) {
      console.error('Error fetching prices:', error);
      // On error, show as uninhabited and set flag
      setPrices({ 
        rum: "Uninhabited", 
        grog: "Uninhabited", 
        swill: "Uninhabited",
        smallCannonballs: "Uninhabited",
        mediumCannonballs: "Uninhabited",
        largeCannonballs: "Uninhabited",
        rumSpice: "Uninhabited",
        rumAge: null,
        grogAge: null,
        swillAge: null,
        smallCannonballsAge: null,
        mediumCannonballsAge: null,
        largeCannonballsAge: null,
        rumSpiceAge: null
      });
      setIsPotentiallyStaleData(true);
      setLastUpdatedTime(null);
    }
  };

  // Fetch archipelago prices for comparison
  const fetchArchipelagoPrices = async (island: string) => {
    if (!island || !autoFetchPrices || !selectedOcean) return;

    // Get the archipelago info for the current island
    const info = getIslandInfo(island);
    if (!info?.archipelago) return;

    try {
      console.log(`Fetching archipelago prices for ${info.archipelago}...`);
      const response = await fetch(`/api/archipelago-prices?ocean=${selectedOcean}&archipelago=${encodeURIComponent(info.archipelago)}`);

      if (response.ok) {
        const data = await response.json();
        console.log('Received archipelago price data:', data);
        setArchipelagoPrices(data);
      } else {
        console.error('Failed to fetch archipelago prices:', response.status);
        setArchipelagoPrices(null);
      }
    } catch (error) {
      console.error('Error fetching archipelago prices:', error);
      setArchipelagoPrices(null);
    }
  };



  React.useEffect(() => {
    if (selectedIslandForPrices) {
      fetchPricesForIsland(selectedIslandForPrices);
      fetchArchipelagoPrices(selectedIslandForPrices);
    } else {
      // Clear prices and archipelago prices if no island is selected
      setPrices({});
      setArchipelagoPrices(null);
      setIsPotentiallyStaleData(false); // Also reset the flag
      setLastUpdatedTime(null);
    }
  }, [selectedIslandForPrices, autoFetchPrices]);

  // Auto-select cheapest rum type when prices are loaded, but only if user hasn't manually selected
  React.useEffect(() => {
    if (!userSelectedRumType && drinkAnalysis.winner && prices.rum && prices.grog && prices.swill) {
      if (drinkAnalysis.winner === 'rum') {
        setRumDisplayType("Fine Rum");
      } else if (drinkAnalysis.winner === 'grog') {
        setRumDisplayType("Grog");
      } else if (drinkAnalysis.winner === 'swill') {
        setRumDisplayType("Swill");
      }
    }
  }, [drinkAnalysis.winner, prices.rum, prices.grog, prices.swill, userSelectedRumType]);

  // Get current ship capacities
  const maxSwabbies = cfg.maxSwabbiesByShip[ship];
  const maxMercenaries = cfg.maxMercenariesByShip[ship];
  const maxCrew = cfg.maxCrewByShip[ship];

  // Calculate desired bot numbers based on percentages
  const desiredSwabbies = Math.floor((swabbiePercent / 100) * maxSwabbies) || 0;
  const desiredMercenaries = Math.floor((mercenaryPercent / 100) * maxMercenaries) || 0;

  let currentPirates = 0;
  let currentSwabbies = 0;
  let currentMercenaries = 0;
  let totalCrew = 0;
  let totalDesiredBots = (desiredSwabbies || 0) + (desiredMercenaries || 0);

  // New crew calculation logic
  if (totalDesiredBots >= 1) {
    // Assume 1 pirate and fill the rest with bots up to ship capacity
    currentPirates = 1;
    const botSlots = Math.max(0, maxCrew - currentPirates);

    // Prioritize mercenaries if both are selected
    if (desiredMercenaries > 0 && desiredSwabbies > 0) {
      currentMercenaries = Math.min(desiredMercenaries, botSlots);
      const remainingBotSlots = Math.max(0, botSlots - currentMercenaries);
      currentSwabbies = Math.min(desiredSwabbies, remainingBotSlots);
    } else if (desiredMercenaries > 0) {
      currentMercenaries = Math.min(desiredMercenaries, botSlots);
    } else { // Only swabbies desired
      currentSwabbies = Math.min(desiredSwabbies, botSlots);
    }
  } else {
    // Assume all remaining spots will be filled with pirates
    currentPirates = maxCrew || 0;
    currentSwabbies = 0;
    currentMercenaries = 0;
  }

  totalCrew = (currentPirates || 0) + (currentSwabbies || 0) + (currentMercenaries || 0);

  // Helper function to convert fine rum to other drink types
  const convertRumAmount = (fineRumAmount: number, toType: "Fine Rum" | "Grog" | "Swill"): number => {
    // YPPedia equivalencies: 15 swill = 10 grog = 6 fine rum
    switch (toType) {
      case "Fine Rum":
        return fineRumAmount;
      case "Grog":
        return Math.ceil((fineRumAmount * 10) / 6); // 6 fine rum = 10 grog
      case "Swill":
        return Math.ceil((fineRumAmount * 15) / 6); // 6 fine rum = 15 swill
      default:
        return fineRumAmount;
    }
  };

  // Helper function to get distance (LP) between two islands
  const distance = (from: string, to: string): number => {
    // Convert display names to underscore format to match JSON data
    const formatForLookup = (name: string) => {
      return name
        .toLowerCase()
        .replace(/'/g, '') // Remove apostrophes
        .replace(/\s+/g, '_') // Replace spaces with underscores
        .replace(/[^\w_]/g, '') // Remove special characters except underscores
        .replace(/__+/g, '_'); // Replace multiple underscores with single
    };

    const fromKey = formatForLookup(from);
    const toKey = formatForLookup(to);

    const key = `${fromKey}→${toKey}`;
    const reverseKey = `${toKey}→${fromKey}`;

    const result = pairs.get(key) || pairs.get(reverseKey) || 0;
    console.log(`Distance lookup: "${from}" -> "${to}" (${fromKey} -> ${toKey}) = ${result} LP`);

    return result;
  };

  // Load archipelago data
  const [archipelagoData, setArchipelagoData] = React.useState<Record<string, Array<{name: string, colonized: boolean}>>>({});

  React.useEffect(() => {
    const loadArchipelagoData = async () => {
      try {
        const response = await fetch('/attached_assets/emerald_archipelagos_colonized_1755389589034.json');
        if (response.ok) {
          const data = await response.json();
          setArchipelagoData(data);
        }
      } catch (error) {
        console.error('Failed to load archipelago data:', error);
      }
    };
    loadArchipelagoData();
  }, []);

  // Helper function to get island info
  const getIslandInfo = (islandName: string) => {
    for (const [archipelago, islands] of Object.entries(archipelagoData)) {
      const island = islands.find(i => i.name === islandName);
      if (island) {
        return { archipelago, colonized: island.colonized };
      }
    }
    return null;
  };

  // Helper function to format island names (just the name for dropdowns)
  const formatIslandDisplay = (islandName: string) => {
    return islandName;
  };

  return (
    <div className="space-y-6">
      {/* Combined Voyage Configuration */}
      <div>
        <FullWidthHeader title="Voyage Configuration" />
        <Card className="bg-transparent doodle-border">
          <CardContent className="pt-6">
            <div className="space-y-6">

            {/* Ship Type and Crew Configuration in one row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Ship & Crew Section */}
              <div className="space-y-4">
                <h4 className="text-lg font-semibold" style={{ color: '#76360C' }}>
                  Ship Type
                </h4>

                {/* Ship Grid */}
                <div className="flex flex-wrap gap-2 mb-3 justify-center">
                  {[
                    { value: 'sloop', image: sloopImage, name: 'Sloop' },
                    { value: 'cutter', image: cutterImage, name: 'Cutter' },
                    { value: 'dhow', image: dhowImage, name: 'Dhow' },
                    { value: 'fanchuan', image: fanchuanImage, name: 'Fanchuan' },
                    { value: 'longship', image: longshipImage, name: 'Longship' },
                    { value: 'baghlah', image: baghlaImage, name: 'Baghlah' },
                    { value: 'junk', image: junkImage, name: 'Junk' },
                    { value: 'merchantbrig', image: merchantBrigImage, name: 'Merchant Brig' },
                    { value: 'warbrig', image: warBrigImage, name: 'War Brig' },
                    { value: 'merchantgalleon', image: merchantGalleonImage, name: 'Merchant Galleon' },
                    { value: 'wargalleon', image: warGalleonImage, name: 'War Galleon' },
                    { value: 'xebec', image: xebecImage, name: 'Xebec' },
                    { value: 'warfrigate', image: warFrigateImage, name: 'War Frigate' },
                    { value: 'grandfrigate', image: grandFrigateImage, name: 'Grand Frigate' },
                  ].map(({ value, image, name }) => (
                    <div 
                      key={value}
                      className={`cursor-pointer p-2 rounded-lg transition-all duration-200 flex items-end ${
                        ship === value 
                          ? 'bg-amber-100/20 shadow-lg' 
                          : 'hover:bg-amber-50/10'
                      }`}
                      onClick={() => setShip(value as Ship)}
                      data-testid={`ship-select-${value}`}
                    >
                      <img 
                        src={image} 
                        alt={name}
                        style={{ imageRendering: 'pixelated' }}
                      />
                    </div>
                  ))}
                </div>

                {/* Selected Ship Name */}
                <div className="text-center">
                  <span className="text-xl font-semibold" style={{ color: '#76360C' }}>
                    {SHIP_OPTIONS.find(option => option.value === ship)?.label || 'No ship selected'}
                  </span>
                </div>
              </div>

              {/* Crew Configuration */}
              <div className="space-y-4">
                {/* Swabbies Slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <Label className="text-sm font-medium" style={{ color: '#76360C' }}>
                      Swabbies: {swabbiePercent}%
                    </Label>
                    <span className="text-xs opacity-75" style={{ color: '#76360C' }}>
                      {desiredSwabbies || 0}/{maxSwabbies || 0}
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
                </div>

                {/* Mercenaries Slider */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <Label className="text-sm font-medium" style={{ color: '#76360C' }}>
                      Mercenaries: {mercenaryPercent}%
                    </Label>
                    <span className="text-xs opacity-75" style={{ color: '#76360C' }}>
                      {desiredMercenaries || 0}/{maxMercenaries || 0}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step={1}
                    value={mercenaryPercent}
                    onChange={(e) => {
                      const rawValue = parseInt(e.target.value);
                      const mercenaryCount = Math.round((rawValue / 100) * maxMercenaries);
                      const snappedValue = Math.round((mercenaryCount / maxMercenaries) * 100);
                      setMercenaryPercent(snappedValue);
                    }}
                    className="w-full h-2 bg-red-200 rounded-lg appearance-none cursor-pointer"
                    style={{
                      background: `linear-gradient(to right, #DC143C 0%, #DC143C ${mercenaryPercent}%, #F5DEB3 ${mercenaryPercent}%, #F5DEB3 100%)`
                    }}
                  />
                </div>

                {/* Crew Summary */}
                <div className="p-3 bg-white/10 rounded-lg">
                  <div className="text-sm font-medium mb-1" style={{ color: '#76360C' }}>
                    Total Crew: {totalCrew || 0}/{maxCrew || 0}
                  </div>
                  <div className="text-xs opacity-75" style={{ color: '#76360C' }}>
                    {currentPirates || 0} pirates + {currentSwabbies || 0} swabbies + {currentMercenaries || 0} mercenaries
                  </div>
                </div>
              </div>
            </div>

            {/* Route Planning Section */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold" style={{ color: '#76360C' }}>
                Route Planning
              </h4>

              {legs.map((l, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white/20 rounded-lg">
                  <div className="flex-1">
                    <Select value={l.from} onValueChange={(value) => updateLeg(i, { from: value, to: "" })}>
                      <SelectTrigger>
                        <SelectValue placeholder="From island" />
                      </SelectTrigger>
                      <SelectContent>
                        {islands.map(island => (
                          <SelectItem key={island} value={island}>{formatIslandDisplay(island)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {l.from && (
                      <div className="mt-1 text-xs text-gray-600">
                        {(() => {
                          const info = getIslandInfo(l.from);
                          if (info) {
                            return (
                              <span className="flex items-center gap-1">
                                {info.archipelago} 
                                {info.colonized ? <i className="fa-duotone fa-house w-3 h-3"></i> : <i className="fa-duotone fa-tree w-3 h-3"></i>}
                              </span>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    )}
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
                          <SelectItem key={island} value={island}>{formatIslandDisplay(island)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {l.to && (
                      <div className="mt-1 text-xs text-gray-600">
                        {(() => {
                          const info = getIslandInfo(l.to);
                          if (info) {
                            return (
                              <span className="flex items-center gap-1">
                                {info.archipelago} 
                                {info.colonized ? <i className="fa-duotone fa-house w-3 h-3"></i> : <i className="fa-duotone fa-tree w-3 h-3"></i>}
                              </span>
                            );
                          }
                          return null;
                        })()}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeLeg(i)}
                      disabled={legs.length <= 1}
                      className="h-8 w-8 p-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    {l.from && l.to && (
                      <Badge variant="outline" className="text-xs">
                        {distance(l.from, l.to)} LP
                      </Badge>
                    )}
                  </div>
                </div>
              ))}

              <Button onClick={addLeg} variant="outline" className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                Add Leg
              </Button>
            </div>
          </div>
          </CardContent>
        </Card>
      </div>

      {/* Results */}
      <div>
        <SubHeaderBanner title="Voyage Calculations" />
        <Card className="bg-transparent doodle-border">
          <CardContent className="pt-6">

          {!lpPairs || lpPairs.length === 0 ? (
            <div className="mb-4 p-3 bg-yellow-100 border border-yellow-300 rounded-lg">
              <div className="text-sm text-yellow-800">
                Real LP data not loaded, using 5 LP per hop for calculations
              </div>
            </div>
          ) : null}

          {result ? (
            <div className="grid gap-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg text-center flex flex-col min-h-28" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                  <div className="text-sm opacity-80 min-h-8 flex items-center justify-center" style={{ color: '#76360C' }}>Total League Points</div>
                  <div className="text-xl font-bold flex-1 flex items-center justify-center voyage-calcs mt-4" style={{ color: '#76360C' }}>{result.totalLP}</div>
                </div>

                <div className="p-4 rounded-lg text-center flex flex-col min-h-28" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                  <div className="text-sm opacity-80 min-h-8 flex items-center justify-center" style={{ color: '#76360C' }}>Total Time</div>
                  <div className="text-xl font-bold flex-1 flex items-center justify-center voyage-calcs mt-4" style={{ color: '#76360C' }}>
                    {result.time.hours >= 1 ? `${result.time.hours}h` : `${result.time.total}m`}
                  </div>
                  <div className="text-xs opacity-60 mt-4" style={{ color: '#76360C' }}>
                    Base: {result.time.base}m + Battles: {result.time.battles}m
                  </div>
                </div>

                <div className="p-4 rounded-lg text-center flex flex-col min-h-28" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                  <div className="text-sm opacity-80 min-h-8 flex items-center justify-center" style={{ color: '#76360C' }}>Expected Battles</div>
                  <div className="text-xl font-bold flex-1 flex items-center justify-center voyage-calcs mt-4" style={{ color: '#76360C' }}>{result.battles.rounded}</div>
                  <div className="text-xs opacity-60 mt-4" style={{ color: '#76360C' }}>
                    Expected: {result.battles.expected}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg text-center flex flex-col min-h-28" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                  <div className="text-sm opacity-80 min-h-8 flex items-center justify-center" style={{ color: '#76360C' }}>
                    {(() => {
                      const shipType = SHIP_TYPES.find(s => s.name.toLowerCase().replace(/ /g, '') === ship);
                      const cannonballSize = shipType?.gunSize || 'small';
                      return `${cannonballSize.charAt(0).toUpperCase() + cannonballSize.slice(1)} Cannonballs`;
                    })()}
                  </div>
                  <div className="text-xl font-bold flex-1 flex items-center justify-center voyage-calcs mt-4" style={{ color: '#76360C' }}>{result.ammo.cannonballs}</div>
                </div>

                <div className="p-4 rounded-lg text-center flex flex-col min-h-28" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                  <div className="min-h-8 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm opacity-80" style={{ color: '#76360C' }}>Total</span>
                        <Select value={rumDisplayType} onValueChange={(value) => {
                          setRumDisplayType(value as "Fine Rum" | "Grog" | "Swill");
                          setUserSelectedRumType(true);
                        }}>
                          <SelectTrigger className="w-24 h-6 text-xs custom-dd-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Fine Rum">Fine Rum</SelectItem>
                            <SelectItem value="Grog">Grog</SelectItem>
                            <SelectItem value="Swill">Swill</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <span className="text-sm opacity-80" style={{ color: '#76360C' }}>Needed</span>
                    </div>
                  </div>
                  <div className="text-xl font-bold flex-1 flex items-center justify-center voyage-calcs mt-4" style={{ color: '#76360C' }}>
                    {convertRumAmount(result.supplies.rumUnits, rumDisplayType)}
                  </div>
                  <div className="text-xs opacity-60 mt-4" style={{ color: '#76360C' }}>
                    Players: {convertRumAmount(result.crew.playerRumConsumption, rumDisplayType)} + Swabbies: {convertRumAmount(result.crew.swabbieRumConsumption, rumDisplayType)} + Mercs: {convertRumAmount(result.crew.mercenaryRumConsumption, rumDisplayType)}
                  </div>
                </div>

                <div className="p-4 rounded-lg text-center flex flex-col min-h-28" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                  <div className="text-sm opacity-80 min-h-8 flex items-center justify-center" style={{ color: '#76360C' }}>Rum Spice Needed</div>
                  <div className="text-xl font-bold flex-1 flex items-center justify-center voyage-calcs mt-4" style={{ color: '#76360C' }}>{result.supplies.rumSpiceUnits}</div>
                  <div className="text-xs opacity-60 mt-4" style={{ color: '#76360C' }}>
                    Hiring: {result.supplies.mercenaryRumSpiceMinimum} + Consumption: {result.supplies.rumSpiceUnits - result.supplies.mercenaryRumSpiceMinimum}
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
      <div className="mt-6">
        <SubHeaderBanner title="Commodities" />
        <Card className="bg-transparent doodle-border">
          <CardContent className="pt-6">

          {/* Island Selection for Pricing */}
          <div className="mb-6">
            <div className="flex items-center gap-4 mb-3">
              <div className="flex-1">
                <Label htmlFor="price-island-select" className="text-base font-medium" style={{ color: '#76360C' }}>
                  Island for Price Lookup
                </Label>
                <Select 
                  value={selectedIslandForPrices} 
                  onValueChange={setSelectedIslandForPrices}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select an island" />
                  </SelectTrigger>
                  <SelectContent>
                    {islands.map(island => (
                      <SelectItem key={island} value={island}>{formatIslandDisplay(island)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="auto-fetch-prices"
                  checked={autoFetchPrices}
                  onChange={(e) => setAutoFetchPrices(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="auto-fetch-prices" className="text-sm" style={{ color: '#76360C' }}>
                  Auto-fetch prices
                </Label>
              </div>
            </div>

            {selectedIslandForPrices && (
              <div className="p-3 bg-white/20 border border-amber-700/30 rounded-lg" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                <div className="text-sm font-fell" style={{ color: '#76360C' }}>
                  {formatIslandDisplay(selectedIslandForPrices)}
                  {(() => {
                    const info = getIslandInfo(selectedIslandForPrices);
                    if (info) {
                      return (
                        <span className="ml-2 flex items-center gap-1">
                          <span className="opacity-75">({info.archipelago})</span>
                          {info.colonized ? <i className="fa-duotone fa-house w-3 h-3"></i> : <i className="fa-duotone fa-tree w-3 h-3"></i>}
                        </span>
                      );
                    }
                    return null;
                  })()}
                </div>
                <div className="text-xs opacity-75 mt-1 font-fell" style={{ color: '#76360C' }}>
                  {autoFetchPrices ? (
                    lastUpdatedTime ? (
                      <div className={`p-2 border rounded ${(() => {
                        const updatedDate = new Date(lastUpdatedTime);
                        const daysAgo = Math.floor((new Date().getTime() - updatedDate.getTime()) / (1000 * 60 * 60 * 24));
                        if (daysAgo >= 14) return "bg-red-900/20 border-red-900/40"; // 2+ weeks - very stale (pirate red)
                        if (daysAgo >= 1) return "bg-yellow-100/20 border-yellow-700/30"; // 1+ days
                        return "bg-white/10 border-amber-700/20"; // Recent
                      })()}`}>
                        <div>Yarrg updates periodically, not in real-time.</div>
                        <div className="mt-1">
                          Prices Updated {(() => {
                            try {
                              const uploadDate = new Date(lastUpdatedTime);
                              const now = new Date();
                              const diffMs = now.getTime() - uploadDate.getTime();
                              const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

                              if (diffDays === 0) {
                                return "Today";
                              } else if (diffDays === 1) {
                                return "1 Day Ago";
                              } else if (diffDays > 1) {
                                return `${diffDays} Days Ago`;
                              }
                              return "Today";
                            } catch {
                              return "Unknown Time Ago";
                            }
                          })()}.
                        </div>
                        {(() => {
                          try {
                            const updatedDate = new Date(lastUpdatedTime);
                            const daysAgo = Math.floor((new Date().getTime() - updatedDate.getTime()) / (1000 * 60 * 60 * 24));
                            if (daysAgo >= 14) {
                              return <div className="mt-1 font-bold" style={{ color: '#8B1538' }}>Warning! This data is very stale and may be inaccurate!</div>;
                            }
                            return null;
                          } catch {
                            return null;
                          }
                        })()}
                      </div>
                    ) : (
                      "Yarrg database prices - updates periodically, not in real-time"
                    )
                  ) : (
                    "Manual price entry mode"
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Show current prices fetched from Yarrg in single horizontal container */}
          <div className="p-4 bg-white/20 border border-amber-700/30 rounded-lg mb-4" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
            <h4 className="text-base font-fell font-semibold mb-3" style={{ color: '#76360C' }}>
              Rum Prices at {formatIslandDisplay(selectedIslandForPrices)}
            </h4>
            <div className="flex flex-wrap gap-6 justify-around">
              <div className={`text-center flex-1 min-w-0 p-3 rounded-lg ${drinkAnalysis.winner === 'rum' ? 'bg-white/30' : ''}`}>
                <div className="text-sm font-fell font-medium" style={{ color: '#76360C' }}>
                  Fine Rum
                </div>
                <div className="text-lg font-fell font-bold" style={{ color: '#76360C' }}>
                  {prices.rum ? `${prices.rum} PoE` : "No data"}
                </div>
                {drinkAnalysis.analysis.rum && !isNaN(drinkAnalysis.analysis.rum.costPerUnit) && (
                  <div className="text-sm font-fell opacity-75 mt-1 flex items-center justify-center gap-1" style={{ color: '#76360C' }}>
                    {drinkAnalysis.analysis.rum.costPerUnit.toFixed(1)} 
                    <img src="/attached_assets/Piecesofeight_1755982797615.png" alt="PoE" className="w-5 h-5" style={{ imageRendering: 'pixelated' }} />
                    /
                    <img src="/attached_assets/Fine-rum_1755982797616.png" alt="Fine Rum" className="h-5 w-auto" style={{ imageRendering: 'pixelated' }} />
                  </div>
                )}
              </div>
              <div className={`text-center flex-1 min-w-0 p-3 rounded-lg ${drinkAnalysis.winner === 'grog' ? 'bg-white/30' : ''}`}>
                <div className="text-sm font-fell font-medium" style={{ color: '#76360C' }}>
                  Grog
                </div>
                <div className="text-lg font-fell font-bold" style={{ color: '#76360C' }}>
                  {prices.grog ? `${prices.grog} PoE` : "No data"}
                </div>
                {drinkAnalysis.analysis.grog && !isNaN(drinkAnalysis.analysis.grog.costPerUnit) && (
                  <div className="text-sm font-fell opacity-75 mt-1 flex items-center justify-center gap-1" style={{ color: '#76360C' }}>
                    {drinkAnalysis.analysis.grog.costPerUnit.toFixed(1)} 
                    <img src="/attached_assets/Piecesofeight_1755982797615.png" alt="PoE" className="w-5 h-5" style={{ imageRendering: 'pixelated' }} />
                    /
                    <img src="/attached_assets/Fine-rum_1755982797616.png" alt="Fine Rum" className="h-5 w-auto" style={{ imageRendering: 'pixelated' }} />
                  </div>
                )}
              </div>
              <div className={`text-center flex-1 min-w-0 p-3 rounded-lg ${drinkAnalysis.winner === 'swill' ? 'bg-white/30' : ''}`}>
                <div className="text-sm font-fell font-medium" style={{ color: '#76360C' }}>
                  Swill
                </div>
                <div className="text-lg font-fell font-bold" style={{ color: '#76360C' }}>
                  {prices.swill ? `${prices.swill} PoE` : "No data"}
                </div>
                {drinkAnalysis.analysis.swill && !isNaN(drinkAnalysis.analysis.swill.costPerUnit) && (
                  <div className="text-sm font-fell opacity-75 mt-1 flex items-center justify-center gap-1" style={{ color: '#76360C' }}>
                    {drinkAnalysis.analysis.swill.costPerUnit.toFixed(1)} 
                    <img src="/attached_assets/Piecesofeight_1755982797615.png" alt="PoE" className="w-5 h-5" style={{ imageRendering: 'pixelated' }} />
                    /
                    <img src="/attached_assets/Fine-rum_1755982797616.png" alt="Fine Rum" className="h-5 w-auto" style={{ imageRendering: 'pixelated' }} />
                  </div>
                )}
              </div>
            </div>

            {/* Fine Rum Equivalency Price Display */}
            {(drinkAnalysis.analysis.rum?.costPerUnit || drinkAnalysis.analysis.grog?.costPerUnit || drinkAnalysis.analysis.swill?.costPerUnit) && (
              <div className="mt-3 p-2 bg-white/10 rounded-lg">
                <div className="flex items-center justify-center gap-3 text-xs font-fell" style={{ color: '#76360C' }}>
                  <div className="flex items-center gap-1">
                    <img src="/attached_assets/Piecesofeight_1755982797615.png" alt="PoE" className="w-4 h-4" style={{ imageRendering: 'pixelated' }} />
                    /
                    <img src="/attached_assets/Fine-rum_1755982797616.png" alt="Fine Rum" className="h-4 w-auto" style={{ imageRendering: 'pixelated' }} />
                  </div>
                  <span className="opacity-75">-</span>
                  <span>Fine Rum Equivalency Prices</span>
                </div>
              </div>
            )}
          </div>

          {/* Additional box for cannonballs and rum spice */}
          <div className="p-4 bg-white/20 border border-amber-700/30 rounded-lg" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
            <h4 className="text-base font-fell font-semibold mb-3" style={{ color: '#76360C' }}>
              Cannonballs & Rum Spice
            </h4>
            <div className="flex flex-wrap gap-6 justify-around">
              {/* Get current ship's cannonball size */}
              {(() => {
                const currentShipData = SHIP_OPTIONS.find(s => s.value === ship);
                const shipType = SHIP_TYPES.find(s => s.name.toLowerCase().replace(/ /g, '') === ship);
                const cannonballSize = shipType?.gunSize || 'small';
                const displaySize = cannonballSize.charAt(0).toUpperCase() + cannonballSize.slice(1) + ' Balls';

                // Map the cannonball size to the correct price key and get actual price from API response
                const sizeKey = cannonballSize === 'small' ? 'smallCannonballs' : 
                               cannonballSize === 'medium' ? 'mediumCannonballs' : 
                               'largeCannonballs';

                // Get the price directly from the API response structure
                const rawPrice = prices[sizeKey];
                const ageKey = `${sizeKey}Age`;
                const dataAge = prices[ageKey];

                let displayPrice;
                if (rawPrice && rawPrice !== "Uninhabited") {
                  displayPrice = `${rawPrice} PoE`;
                } else if (rawPrice === "Uninhabited" || prices.rum === "Uninhabited") {
                  displayPrice = "Uninhabited";
                } else {
                  displayPrice = "No data";
                }

                return (
                  <div className="text-center flex-1 min-w-0 p-3 rounded-lg">
                    <div className="text-sm font-fell font-medium mb-1" style={{ color: '#76360C' }}>
                      {displaySize}
                    </div>
                    <div className="text-lg font-fell font-bold mb-1" style={{ color: '#76360C' }}>
                      {displayPrice}
                    </div>
                    <div className="text-xs font-fell opacity-60 mb-1" style={{ color: '#76360C' }}>
                      for {currentShipData?.label || ship}
                    </div>

                    {result?.ammo?.cannonballs && (
                      <div className="text-xs font-fell opacity-75" style={{ color: '#76360C' }}>
                        Need: {result.ammo.cannonballs} balls
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="text-center flex-1 min-w-0 p-3 rounded-lg">
                <div className="text-sm font-fell font-medium" style={{ color: '#76360C' }}>
                  Rum Spice
                </div>
                <div className="text-lg font-fell font-bold" style={{ color: '#76360C' }}>
                  {(() => {
                    // Get rum spice price from API response
                    const rawPrice = prices.rumSpice;
                    if (rawPrice && rawPrice !== "Uninhabited") {
                      return `${rawPrice} PoE`;
                    } else if (rawPrice === "Uninhabited" || prices.rum === "Uninhabited") {
                      return "Uninhabited";
                    } else {
                      return "No data";
                    }
                  })()}
                </div>
                {prices.rumSpiceAge && (
                  <div className="text-xs font-fell opacity-50 mt-1" style={{ color: '#8B4513' }}>
                    {formatDataAge(prices.rumSpiceAge)} ago
                  </div>
                )}
                {result?.supplies?.rumSpiceUnits && (
                  <div className="text-xs font-fell opacity-75 mt-1" style={{ color: '#76360C' }}>
                    Need: {result.supplies.rumSpiceUnits} units
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Archipelago price comparison table */}
          {archipelagoPrices && selectedIslandForPrices && (
            <div className="mt-4 p-4 bg-white/20 border border-amber-700/30 rounded-lg" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
              <h4 className="text-base font-fell font-semibold mb-3" style={{ color: '#76360C' }}>
                {archipelagoPrices.archipelago} Archipelago Price Comparison
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-amber-700/20">
                      <th className="text-left p-2 font-fell font-medium" style={{ color: '#76360C' }}>Island</th>
                      <th className="text-center p-2 font-fell font-medium" style={{ color: '#76360C' }}>Data Age</th>
                      <th className="text-center p-2 font-fell font-medium" style={{ color: '#76360C' }}>Rum</th>
                      <th className="text-center p-2 font-fell font-medium" style={{ color: '#76360C' }}>Grog</th>
                      <th className="text-center p-2 font-fell font-medium" style={{ color: '#76360C' }}>Swill</th>
                      {(() => {
                        const currentShipData = SHIP_OPTIONS.find(s => s.value === ship);
                        const shipType = SHIP_TYPES.find(s => s.name.toLowerCase().replace(/ /g, '') === ship);
                        const cannonballSize = shipType?.gunSize || 'small';
                        const displaySize = cannonballSize.charAt(0).toUpperCase() + cannonballSize.slice(1) + ' Balls';
                        return <th className="text-center p-2 font-fell font-medium" style={{ color: '#76360C' }}>{displaySize}</th>;
                      })()}
                      <th className="text-center p-2 font-fell font-medium" style={{ color: '#76360C' }}>Rum Spice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(archipelagoPrices.islands).map(([island, islandPrices]: [string, any]) => {
                      const isCurrentIsland = island === selectedIslandForPrices;
                      const currentShipData = SHIP_OPTIONS.find(s => s.value === ship);
                      const shipType = SHIP_TYPES.find(s => s.name.toLowerCase().replace(/ /g, '') === ship);
                      const cannonballSize = shipType?.gunSize || 'small';
                      const cannonballKey = cannonballSize === 'small' ? 'smallCannonballs' : 
                                           cannonballSize === 'medium' ? 'mediumCannonballs' : 
                                           'largeCannonballs';

                      // Current island prices for comparison
                      const currentRum = parseFloat(prices.rum) || null;
                      const currentGrog = parseFloat(prices.grog) || null;
                      const currentSwill = parseFloat(prices.swill) || null;
                      const currentCannonballs = parseFloat(prices[cannonballKey]) || null;
                      const currentRumSpice = parseFloat(prices.rumSpice) || null;

                      // Check if this island's data is more than 2 weeks old using individual island data ages
                      let isDataOld = false;
                      let dataAgeText = "Unknown";

                      try {
                        // Use the individual island's data age from the archipelago response
                        const dataAge = islandPrices.dataAge || (island === selectedIslandForPrices ? (prices.rumAge || prices.grogAge || prices.swillAge) : null);

                        if (dataAge) {
                          const dataDate = new Date(dataAge);
                          const now = new Date();
                          const diffMs = now.getTime() - dataDate.getTime();
                          const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                          isDataOld = diffDays >= 14;

                          // Format the data age display
                          if (diffDays === 0) {
                            dataAgeText = "Today";
                          } else if (diffDays === 1) {
                            dataAgeText = "1 day";
                          } else if (diffDays < 7) {
                            dataAgeText = `${diffDays} days`;
                          } else if (diffDays < 30) {
                            const weeks = Math.floor(diffDays / 7);
                            dataAgeText = weeks === 1 ? "1 week" : `${weeks} weeks`;
                          } else {
                            const months = Math.floor(diffDays / 30);
                            dataAgeText = months === 1 ? "1 month" : `${months} months`;
                          }
                        } else {
                          // Fallback to general archipelago dataAge if individual age not available
                          if (archipelagoPrices.dataAge) {
                            const dataDate = new Date(archipelagoPrices.dataAge);
                            const now = new Date();
                            const diffMs = now.getTime() - dataDate.getTime();
                            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                            isDataOld = diffDays >= 14;

                            if (diffDays === 0) {
                              dataAgeText = "Today";
                            } else if (diffDays === 1) {
                              dataAgeText = "1 day";
                            } else if (diffDays < 7) {
                              dataAgeText = `${diffDays} days`;
                            } else if (diffDays < 30) {
                              const weeks = Math.floor(diffDays / 7);
                              dataAgeText = weeks === 1 ? "1 week" : `${weeks} weeks`;
                            } else {
                              const months = Math.floor(diffDays / 30);
                              dataAgeText = months === 1 ? "1 month" : `${months} months`;
                            }
                          }
                        }
                      } catch {
                        isDataOld = false;
                        dataAgeText = "Unknown";
                      }

                      const rowStyle = {
                        ...(isCurrentIsland ? { backgroundColor: 'rgba(118, 54, 12, 0.15)' } : {}),
                        ...(isDataOld ? { opacity: 0.6 } : {})
                      };

                      return (
                        <tr key={island} style={rowStyle}>
                          <td className={`p-2 font-fell ${isCurrentIsland ? 'font-bold' : ''}`} style={{ color: '#76360C' }}>
                            {island}
                            {isCurrentIsland && <span className="ml-1 text-xs opacity-75">(current)</span>}
                          </td>
                          <td className={`text-center p-2 font-fell text-xs ${isCurrentIsland ? 'font-bold' : ''}`} style={{ color: isDataOld ? '#8B1538' : '#76360C' }}>
                            {dataAgeText}
                          </td>
                          <td className={`text-center p-2 font-fell ${isCurrentIsland ? 'font-bold' : ''} ${islandPrices.rum && currentRum && islandPrices.rum < currentRum ? 'font-bold' : ''}`} style={{ color: islandPrices.rum && currentRum && islandPrices.rum < currentRum ? '#3E2723' : '#76360C' }}>
                            {islandPrices.rum ? `${islandPrices.rum}` : '—'}
                          </td>
                          <td className={`text-center p-2 font-fell ${isCurrentIsland ? 'font-bold' : ''} ${islandPrices.grog && currentGrog && islandPrices.grog < currentGrog ? 'font-bold' : ''}`} style={{ color: islandPrices.grog && currentGrog && islandPrices.grog < currentGrog ? '#3E2723' : '#76360C' }}>
                            {islandPrices.grog ? `${islandPrices.grog}` : '—'}
                          </td>
                          <td className={`text-center p-2 font-fell ${isCurrentIsland ? 'font-bold' : ''} ${islandPrices.swill && currentSwill && islandPrices.swill < currentSwill ? 'font-bold' : ''}`} style={{ color: islandPrices.swill && currentSwill && islandPrices.swill < currentSwill ? '#3E2723' : '#76360C' }}>
                            {islandPrices.swill ? `${islandPrices.swill}` : '—'}
                          </td>
                          <td className={`text-center p-2 font-fell ${isCurrentIsland ? 'font-bold' : ''} ${islandPrices[cannonballKey] && currentCannonballs && islandPrices[cannonballKey] < currentCannonballs ? 'font-bold' : ''}`} style={{ color: islandPrices[cannonballKey] && currentCannonballs && islandPrices[cannonballKey] < currentCannonballs ? '#3E2723' : '#76360C' }}>
                            {islandPrices[cannonballKey] ? `${islandPrices[cannonballKey]}` : '—'}
                          </td>
                          <td className={`text-center p-2 font-fell ${isCurrentIsland ? 'font-bold' : ''} ${islandPrices.rumSpice && currentRumSpice && islandPrices.rumSpice < currentRumSpice ? 'font-bold' : ''}`} style={{ color: islandPrices.rumSpice && currentRumSpice && islandPrices.rumSpice < currentRumSpice ? '#3E2723' : '#76360C' }}>
                            {islandPrices.rumSpice ? `${islandPrices.rumSpice}` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="text-xs font-fell opacity-75 mt-2" style={{ color: '#76360C' }}>
                <span style={{ color: '#3E2723', fontWeight: 'bold' }}>Dark brown prices</span> are better than the current island
              </div>
            </div>
          )}
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
}