import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Settings, User, Anchor, Save, Clock, Bomb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PUZZLE_PIRATES_OCEANS } from "@shared/schema";

const settingsSchema = z.object({
  defaultPirateName: z.string().min(1, "Pirate name is required"),
  defaultOcean: z.string().min(1, "Ocean selection is required"),
  minutesPerBattle: z.string().min(1, "Minutes per battle is required").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Must be a positive number"),
  cannonballsPerBattle: z.string().min(1, "Cannonballs per battle is required").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Must be a positive number"),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export default function SettingsPage() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      defaultPirateName: localStorage.getItem("defaultPirateName") || "",
      defaultOcean: localStorage.getItem("defaultOcean") || "emerald",
      minutesPerBattle: localStorage.getItem("minutesPerBattle") || "8",
      cannonballsPerBattle: localStorage.getItem("cannonballsPerBattle") || "30",
    },
  });

  const onSubmit = async (data: SettingsForm) => {
    setIsLoading(true);
    try {
      // Save to localStorage
      localStorage.setItem("defaultPirateName", data.defaultPirateName);
      localStorage.setItem("defaultOcean", data.defaultOcean);
      localStorage.setItem("minutesPerBattle", data.minutesPerBattle);
      localStorage.setItem("cannonballsPerBattle", data.cannonballsPerBattle);
      
      toast({
        title: "Settings Saved",
        description: "Your default pirate name and ocean have been saved successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-6 max-w-2xl mx-auto">
      <div className="flex items-center space-x-2 mb-6">
        <Settings className="text-ocean-teal text-xl" />
        <h1 className="text-2xl font-bold text-slate-dark">Settings</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="text-ocean-teal" size={20} />
            <span>Default Pirate Profile</span>
          </CardTitle>
          <CardDescription>
            Set your default pirate name and ocean to speed up searches
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Default Pirate Name */}
              <FormField
                control={form.control}
                name="defaultPirateName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center text-slate-dark">
                      <User className="text-ocean-teal mr-1" size={16} />
                      Default Pirate Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your main pirate name"
                        className="focus:ring-ocean-teal focus:border-ocean-teal"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Default Ocean */}
              <FormField
                control={form.control}
                name="defaultOcean"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center text-slate-dark">
                      <Anchor className="text-ocean-teal mr-1" size={16} />
                      Default Ocean
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="focus:ring-ocean-teal focus:border-ocean-teal">
                          <SelectValue placeholder="Select your main ocean" />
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

              {/* Minutes per Battle */}
              <FormField
                control={form.control}
                name="minutesPerBattle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center text-slate-dark">
                      <Clock className="text-ocean-teal mr-1" size={16} />
                      Minutes per Battle
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="8"
                        className="focus:ring-ocean-teal focus:border-ocean-teal"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Cannonballs per Battle */}
              <FormField
                control={form.control}
                name="cannonballsPerBattle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center text-slate-dark">
                      <Bomb className="text-ocean-teal mr-1" size={16} />
                      Cannonballs per Battle
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="30"
                        className="focus:ring-ocean-teal focus:border-ocean-teal"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full bg-ocean-teal hover:bg-ocean-deep text-white"
                disabled={isLoading}
              >
                <Save className="mr-2" size={16} />
                {isLoading ? "Saving..." : "Save Settings"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}