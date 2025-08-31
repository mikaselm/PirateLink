import { useState } from "react";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import SubHeaderBanner from "@/components/subheader-banner";
import { SHIP_TYPES } from "@shared/schema";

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

const dubCalcSchema = z.object({
  dubType: z.string().min(1, "Dub type is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  targetPrice: z.number().min(0, "Price cannot be negative")
});

type DubCalcForm = z.infer<typeof dubCalcSchema>;

const DUB_TYPES = [
  { name: "Fine Rum", basePrice: 80 },
  { name: "Grog", basePrice: 45 },
  { name: "Swill", basePrice: 25 },
  { name: "Rum Spice", basePrice: 120 },
  { name: "Sugar Cane", basePrice: 35 },
  { name: "Molasses", basePrice: 55 }
];

// Function to fetch current exchange rate from ypp.mantid.org
const fetchExchangeRate = async (): Promise<number> => {
  try {
    // Try with CORS proxy first
    let response;
    let html;

    try {
      // Try direct fetch first
      response = await fetch('https://ypp.mantid.org/doubloons/', {
        mode: 'cors',
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'User-Agent': 'Mozilla/5.0 (compatible)'
        }
      });

      if (response.ok) {
        html = await response.text();
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (corsError) {
      console.log('Direct fetch failed, trying CORS proxy:', corsError);

      // Try with a public CORS proxy
      response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent('https://ypp.mantid.org/doubloons/')}`);

      if (!response.ok) {
        throw new Error(`CORS proxy failed: ${response.status}`);
      }

      html = await response.text();
    }

    if (!html) {
      throw new Error('No HTML content received');
    }

    console.log('Received HTML, length:', html.length);

    // Look for price patterns in the raw HTML text
    const pricePatterns = [
      /(\d+(?:\.\d+)?)\s*(?:poe|pieces?\s*of\s*eight)/i,
      /price[:\s]*(\d+(?:\.\d+)?)/i,
      /selling[:\s]*(\d+(?:\.\d+)?)/i,
      /current[:\s]*(\d+(?:\.\d+)?)/i,
      /doubloon[s]?[:\s]*(\d+(?:\.\d+)?)/i,
      /(\d+(?:\.\d+)?)[:\s]*(?:per|\/)\s*doubloon/i
    ];

    for (const pattern of pricePatterns) {
      const match = html.match(pattern);
      if (match) {
        const rate = parseFloat(match[1]);
        if (rate && rate > 0 && rate <= 200) { // Reasonable range check
          console.log(`Found exchange rate: ${rate} PoE per Doubloon using pattern: ${pattern}`);
          return rate;
        }
      }
    }

    // Create a temporary div to parse the HTML for better text extraction
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';

    console.log('Extracted text content, length:', textContent.length);

    // Try patterns on the extracted text
    for (const pattern of pricePatterns) {
      const match = textContent.match(pattern);
      if (match) {
        const rate = parseFloat(match[1]);
        if (rate && rate > 0 && rate <= 200) {
          console.log(`Found exchange rate in text: ${rate} PoE per Doubloon`);
          return rate;
        }
      }
    }

    // Look for any reasonable number in the 50-150 range as fallback
    const numbers = textContent.match(/\b(\d+(?:\.\d+)?)\b/g);
    if (numbers) {
      const reasonableRates = numbers
        .map(n => parseFloat(n))
        .filter(n => n >= 50 && n <= 150);

      if (reasonableRates.length > 0) {
        const rate = reasonableRates[0]; // Take the first reasonable rate found
        console.log(`Found fallback exchange rate: ${rate} PoE per Doubloon`);
        return rate;
      }
    }

    console.log('No exchange rate found in content, using default: 80');
    return 80;
  } catch (error) {
    console.error('Failed to fetch exchange rate from ypp.mantid.org:', error);
    return 80; // Fallback to default
  }
};

export default function SinkCalc() {
  const [calculation, setCalculation] = useState<any>(null);
  const [unpaidSinkers, setUnpaidSinkers] = useState<number>(1);
  const [poePrices, setPoePrices] = useState<{ [key: string]: number }>(() => {
    // Load saved prices from localStorage
    const savedPrices = localStorage.getItem('sinkCalc_poePrices');
    return savedPrices ? JSON.parse(savedPrices) : {};
  });
  const [exchangeRate, setExchangeRate] = useState(80);
  const [isLoadingExchangeRate, setIsLoadingExchangeRate] = useState(true);

  const form = useForm<DubCalcForm>({
    resolver: zodResolver(dubCalcSchema),
    defaultValues: {
      dubType: "",
      quantity: 1,
      targetPrice: 0
    }
  });

  // Fetch current exchange rate on component mount
  React.useEffect(() => {
    const loadExchangeRate = async () => {
      setIsLoadingExchangeRate(true);

      try {
        // First try to get saved rate from localStorage
        const savedRate = localStorage.getItem('sinkCalc_exchangeRate');
        if (savedRate && !isNaN(Number(savedRate))) {
          setExchangeRate(Number(savedRate));
        }

        // Then fetch the latest rate
        const currentRate = await fetchExchangeRate();
        if (currentRate && !isNaN(currentRate)) {
          setExchangeRate(currentRate);
          localStorage.setItem('sinkCalc_exchangeRate', currentRate.toString());
        }
      } catch (error) {
        console.error('Failed to load exchange rate:', error);
        // Keep using default rate if everything fails
        if (!exchangeRate || exchangeRate === 0) {
          setExchangeRate(80);
        }
      } finally {
        setIsLoadingExchangeRate(false);
      }
    };

    loadExchangeRate();
  }, []);

  // Save data to localStorage whenever poePrices or exchangeRate changes
  React.useEffect(() => {
    localStorage.setItem('sinkCalc_poePrices', JSON.stringify(poePrices));
  }, [poePrices]);

  React.useEffect(() => {
    if (!isLoadingExchangeRate) {
      localStorage.setItem('sinkCalc_exchangeRate', exchangeRate.toString());
    }
  }, [exchangeRate, isLoadingExchangeRate]);

  const watchedDubType = form.watch("dubType");
  const selectedDub = DUB_TYPES.find(dub => dub.name === watchedDubType);

  const calculateDub = (data: DubCalcForm) => {
    const dub = DUB_TYPES.find(d => d.name === data.dubType);
    if (!dub) return;

    const totalCost = data.quantity * data.targetPrice;
    const marketValue = data.quantity * dub.basePrice;
    const profit = marketValue - totalCost;
    const profitMargin = totalCost > 0 ? ((profit / totalCost) * 100) : 0;

    setCalculation({
      dubType: data.dubType,
      quantity: data.quantity,
      targetPrice: data.targetPrice,
      totalCost,
      marketValue,
      profit,
      profitMargin: Math.round(profitMargin * 100) / 100
    });
  };

  return (
    <div className="container mx-auto px-4 py-6 space-y-6">
      <SubHeaderBanner title="Sink Calc" />

      {/* Unpaid Sinkers Input */}
      <Card className="bg-transparent">
        <CardContent className="pt-6 p-6 pb-6">
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-fell font-bold mb-4" style={{ color: '#76360C' }}>
                Unpaid Sinkers
              </h3>
              <Input
                type="number"
                value={unpaidSinkers}
                onChange={(e) => setUnpaidSinkers(Number(e.target.value) || 0)}
                className="w-24 text-2xl font-fell font-bold text-center mx-auto doodle-input"
                style={{ color: '#76360C' }}
                min="0"
                max="100"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Doubloon Exchange Rate Section */}
      <div className="space-y-2">
        <SubHeaderBanner title="Doubloon Exchange Rate" />
        <Card className="bg-transparent">
          <CardContent className="pt-8 p-6 pb-8">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-4">
                <div className="text-3xl font-fell font-bold" style={{ color: '#76360C' }}>
                  1 Doubloon
                </div>
                <div className="text-2xl font-fell" style={{ color: '#76360C' }}>
                  =
                </div>
                <Input
                  type="number"
                  value={isLoadingExchangeRate ? '' : exchangeRate}
                  onChange={(e) => setExchangeRate(Number(e.target.value))}
                  className="w-24 text-3xl font-fell font-bold text-center"
                  style={{ color: '#76360C', backgroundColor: 'transparent', border: 'none' }}
                  min="0"
                  placeholder={isLoadingExchangeRate ? '...' : ''}
                  disabled={isLoadingExchangeRate}
                />
                <div className="text-3xl font-fell font-bold" style={{ color: '#76360C' }}>
                  PoE
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    setIsLoadingExchangeRate(true);
                    try {
                      const currentRate = await fetchExchangeRate();
                      if (currentRate && !isNaN(currentRate)) {
                        setExchangeRate(currentRate);
                        localStorage.setItem('sinkCalc_exchangeRate', currentRate.toString());
                      }
                    } catch (error) {
                      console.error('Failed to refresh exchange rate:', error);
                      // Keep current rate, don't crash
                    } finally {
                      setIsLoadingExchangeRate(false);
                    }
                  }}
                  disabled={isLoadingExchangeRate}
                  className="ml-2"
                >
                  {isLoadingExchangeRate ? '...' : '↻'}
                </Button>
              </div>
              <div className="text-sm font-fell opacity-75" style={{ color: '#76360C' }}>
                {isLoadingExchangeRate ? 'Loading current market rate...' : 'Current market exchange rate (auto-updated)'}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Dub Prices Section */}
      <div className="space-y-2">
        <SubHeaderBanner title="Dub Prices" />
        <Card className="bg-transparent">
          <CardContent className="pt-8 p-6 pb-8">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-pirate-brown/30">
                    <th className="text-left py-3 px-2 font-fell-sc font-bold text-base" style={{ color: '#76360C' }}>
                      Ship
                    </th>
                    <th className="text-center py-3 px-2 font-fell-sc font-bold text-base" style={{ color: '#76360C' }}>
                      Pirates
                    </th>
                    <th className="text-center py-3 px-2 font-fell-sc font-bold text-base" style={{ color: '#76360C' }}>
                      Doubs
                    </th>
                    <th className="text-center py-3 px-2 font-fell-sc font-bold text-base" style={{ color: '#76360C' }}>
                      Total Ship Cost
                    </th>
                    <th className="text-center py-3 px-2 font-fell-sc font-bold text-base" style={{ color: '#76360C' }}>
                      Cost per Jobber
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SHIP_TYPES.map((ship) => {
                    // Map ship names to their corresponding images
                    const getShipImage = (shipName: string) => {
                      const shipImageMap: { [key: string]: string } = {
                        'Sloop': sloopImage,
                        'Cutter': cutterImage,
                        'Dhow': dhowImage,
                        'Fanchuan': fanchuanImage,
                        'Longship': longshipImage,
                        'Baghlah': baghlaImage,
                        'Junk': junkImage,
                        'Merchant brig': merchantBrigImage,
                        'War brig': warBrigImage,
                        'Merchant galleon': merchantGalleonImage,
                        'War galleon': warGalleonImage,
                        'Xebec': xebecImage,
                        'War frigate': warFrigateImage,
                        'Grand frigate': grandFrigateImage,
                      };
                      return shipImageMap[shipName] || sloopImage;
                    };

                    // Doubloon construction prices (corrected values)
                    const doubloonConstructionPrices: Record<string, number> = {
                      'Sloop': 20,
                      'Cutter': 30,
                      'Dhow': 32,
                      'Fanchuan': 32,
                      'Longship': 36,
                      'Baghlah': 38,
                      'Junk': 38,
                      'Merchant Brig': 40,
                      'War Brig': 50,
                      'Merchant Galleon': 60,
                      'War Galleon': 60,
                      'Xebec': 55,
                      'War Frigate': 75,
                      'Grand Frigate': 100
                    };

                    const doubloonCost = doubloonConstructionPrices[ship.name] || 0;
                    const shipPoeCost = poePrices[ship.name] || 0;
                    const doubloonPoeEquivalent = doubloonCost * exchangeRate;

                    // Total ship cost = PoE cost + PoE equivalent of doubloon cost
                    const totalShipCost = shipPoeCost + doubloonPoeEquivalent;

                    // Calculate jobbers = total pirates - unpaid sinkers
                    const jobbers = Math.max(0, ship.pirates - unpaidSinkers);
                    const costPerJobber = jobbers > 0 ? Math.round(totalShipCost / jobbers) : 0;

                    const handlePoeChange = (shipName: string, value: number) => {
                      setPoePrices(prev => ({
                        ...prev,
                        [shipName]: value
                      }));
                    };

                    return (
                      <tr key={ship.name} className="border-b border-pirate-brown/20">
                        <td className="py-4 px-2">
                          <div className="flex items-center space-x-3">
                            <img 
                              src={getShipImage(ship.name)} 
                              alt={ship.name}
                              className="w-12 h-8 object-contain"
                            />
                            <span className="font-fell font-medium text-sm" style={{ color: '#76360C' }}>
                              {ship.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-2 text-center">
                          <span className="font-fell font-medium text-sm" style={{ color: '#76360C' }}>
                            {ship.pirates}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-center">
                          <span className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                            {doubloonCost}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-center">
                          <div className="flex flex-col items-center space-y-1">
                            <Input
                              type="number"
                              value={shipPoeCost || ''}
                              onChange={(e) => handlePoeChange(ship.name, Number(e.target.value))}
                              placeholder="0"
                              className="w-24 doodle-input text-center text-xs"
                              min="0"
                            />
                            <div className="text-xs font-fell font-bold" style={{ color: '#76360C' }}>
                              {totalShipCost.toLocaleString()} PoE
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-2 text-center">
                          <span className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                            {costPerJobber.toLocaleString()} PoE
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
              <h4 className="pirate-subtitle-text text-center mb-2" style={{ color: '#1e40af' }}>
                Calculation Information
              </h4>
              <div className="text-center space-y-2">
                <div className="text-sm font-fell">
                  Enter custom PoE prices or use current exchange rate: {exchangeRate} PoE = 1 Doubloon
                </div>
                <div className="text-xs font-fell opacity-75">
                  Total Ship Cost = Custom PoE + (Doubloons × Exchange Rate) • Cost per jobber = Total Ship Cost ÷ (Max pirates - Unpaid sinkers)
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>



      {calculation && (
        <div className="space-y-2">
          <SubHeaderBanner title="Calculation Results" />
          <Card className="bg-transparent">
            <CardContent className="pt-8 p-6 pb-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Dub Type</span>
                    <span className="font-bold text-pirate-brown">{calculation.dubType}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Quantity</span>
                    <span className="font-bold text-pirate-brown">{calculation.quantity}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Target Price</span>
                    <span className="font-bold text-pirate-brown">{calculation.targetPrice} PoE</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Total Cost</span>
                    <span className="font-bold text-pirate-brown">{calculation.totalCost.toLocaleString()} PoE</span>
                  </div>
                  <div className="flex justify-between items-center p-3 rounded" style={{ backgroundColor: 'rgba(118, 54, 12, 0.05)' }}>
                    <span className="font-medium text-pirate-brown">Market Value</span>
                    <span className="font-bold text-pirate-brown">{calculation.marketValue.toLocaleString()} PoE</span>
                  </div>
                  <div className={`flex justify-between items-center p-3 rounded ${calculation.profit >= 0 ? 'bg-green-100' : 'bg-red-100'}`}>
                    <span className="font-medium text-pirate-brown">
                      {calculation.profit >= 0 ? 'Profit' : 'Loss'}
                    </span>
                    <span className={`font-bold ${calculation.profit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {calculation.profit >= 0 ? '+' : ''}{calculation.profit.toLocaleString()} PoE ({calculation.profitMargin}%)
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}