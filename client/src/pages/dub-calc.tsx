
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

      {/* Dub Configuration Section */}
      <div className="space-y-2">
        <SubHeaderBanner title="Dub Configuration" />
        <Card className="bg-transparent">
          <CardContent className="pt-8 p-6 pb-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(calculateDub)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="dubType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="section-title">Dub Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="doodle-input">
                              <SelectValue placeholder="Select dub type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {DUB_TYPES.map((dub) => (
                              <SelectItem key={dub.name} value={dub.name}>
                                {dub.name} ({dub.basePrice} PoE)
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
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="section-title">Quantity</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            className="doodle-input"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="targetPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="section-title">Target Price (PoE)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            className="doodle-input"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {selectedDub && (
                  <div className="p-4 bg-white/10 rounded-lg">
                    <div className="text-sm font-medium text-pirate-brown mb-2">Current Selection</div>
                    <div className="text-xs text-pirate-brown opacity-75">
                      Base Market Price: {selectedDub.basePrice} PoE per unit
                    </div>
                  </div>
                )}

                <Button type="submit" className="doodle-button w-full">
                  <i className="fas fa-calculator mr-2"></i>
                  Calculate Dub Value
                </Button>
              </form>
            </Form>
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
