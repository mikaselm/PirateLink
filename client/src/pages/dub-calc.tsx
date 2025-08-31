import { useState } from "react";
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

export default function SinkCalc() {
  const [calculation, setCalculation] = useState<any>(null);
  const [unpaidSinkers, setUnpaidSinkers] = useState<number[]>([0]);
  const [poePrices, setPoePrices] = useState<{ [key: string]: number }>({});

  const form = useForm<DubCalcForm>({
    resolver: zodResolver(dubCalcSchema),
    defaultValues: {
      dubType: "",
      quantity: 1,
      targetPrice: 0
    }
  });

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

      {/* Unpaid Sinkers Slider */}
      <Card className="bg-transparent">
        <CardContent className="pt-6 p-6 pb-6">
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-fell font-bold mb-2" style={{ color: '#76360C' }}>
                Unpaid Sinkers
              </h3>
              <div className="text-2xl font-fell font-bold mb-4" style={{ color: '#76360C' }}>
                {unpaidSinkers[0]}
              </div>
            </div>
            <div className="px-4">
              <Slider
                value={unpaidSinkers}
                onValueChange={setUnpaidSinkers}
                max={100}
                min={0}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs mt-2 opacity-75" style={{ color: '#76360C' }}>
                <span>0</span>
                <span>50</span>
                <span>100</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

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
                      Construction Cost (Dubloons)
                    </th>
                    <th className="text-center py-3 px-2 font-fell-sc font-bold text-base" style={{ color: '#76360C' }}>
                      PoE Cost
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

                    // Dubloon construction prices from YPPedia construction section (cheapest available for each class)
                    const dubConstructionPrices: Record<string, number> = {
                      'Sloop': 20,
                      'Cutter': 45,
                      'Dhow': 45,   // Dhow and Fanchuan are both 45, using cheapest
                      'Fanchuan': 45,
                      'Longship': 75,
                      'Baghlah': 135, // Baghlah and Junk are both 135, using cheapest
                      'Junk': 135,
                      'Merchant brig': 225, // Both brigs are 225, using cheapest
                      'War brig': 225,
                      'Merchant galleon': 360, // Both galleons are 360, using cheapest
                      'War galleon': 360,
                      'Xebec': 570,
                      'War frigate': 900,
                      'Grand frigate': 1500
                    };

                    const dubCost = dubConstructionPrices[ship.name] || 0;
                    const shipPoeCost = poePrices[ship.name] || 0;
                    const totalPoeCost = shipPoeCost > 0 ? shipPoeCost : dubCost * 80; // Use ship-specific input or default 80 PoE/dub rate
                    const costPerJobber = ship.pirates > 0 ? Math.round(totalPoeCost / ship.pirates) : 0;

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
                          <span className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                            {dubCost} Dubloons
                          </span>
                        </td>
                        <td className="py-4 px-2 text-center">
                          <Input
                            type="number"
                            value={shipPoeCost || ''}
                            onChange={(e) => handlePoeChange(ship.name, Number(e.target.value))}
                            placeholder={`${(dubCost * 80).toLocaleString()}`}
                            className="w-24 doodle-input text-center text-xs"
                            min="0"
                          />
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
                <div className="text-sm pirate-body-text">
                  Enter custom PoE prices or use default rate: 80 PoE = 1 Dubloon (approximate market rate)
                </div>
                <div className="text-xs pirate-body-text opacity-75">
                  Construction costs from YPPedia • Cost per jobber = Total PoE cost ÷ Max pirates
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ships Table Section */}
      <div className="space-y-2">
        <SubHeaderBanner title="Ships" />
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
                      Ship Price (PoE)
                    </th>
                    <th className="text-center py-3 px-2 font-fell-sc font-bold text-base" style={{ color: '#76360C' }}>
                      Dubloon Price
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

                    // Dubloon construction prices from YPPedia (cheapest available for each class)
                    const dubPrices: Record<string, number> = {
                      'Sloop': 20,
                      'Cutter': 45,
                      'Dhow': 45,   // Dhow and Fanchuan are both 45, using cheapest
                      'Fanchuan': 45,
                      'Longship': 75,
                      'Baghlah': 135, // Baghlah and Junk are both 135, using cheapest
                      'Junk': 135,
                      'Merchant brig': 225, // Both brigs are 225, using cheapest
                      'War brig': 225,
                      'Merchant galleon': 360, // Both galleons are 360, using cheapest
                      'War galleon': 360,
                      'Xebec': 570,
                      'War frigate': 900,
                      'Grand frigate': 1500
                    };

                    // PoE construction prices from YPPedia
                    const poePrices: Record<string, number> = {
                      'Sloop': 7500,
                      'Cutter': 22500,
                      'Dhow': 22500,
                      'Fanchuan': 22500,
                      'Longship': 37500,
                      'Baghlah': 67500,
                      'Junk': 67500,
                      'Merchant brig': 112500,
                      'War brig': 112500,
                      'Merchant galleon': 180000,
                      'War galleon': 180000,
                      'Xebec': 285000,
                      'War frigate': 450000,
                      'Grand frigate': 750000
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
                          <span className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                            {poePrices[ship.name]?.toLocaleString() || 'TBD'} PoE
                          </span>
                        </td>
                        <td className="py-4 px-2 text-center">
                          <span className="font-fell font-bold text-sm" style={{ color: '#76360C' }}>
                            {dubPrices[ship.name] || 'TBD'} Dubloons
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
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