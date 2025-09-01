import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
// Removed lucide-react imports, using Font Awesome duotone icons instead
import { useToast } from "@/hooks/use-toast";
import { PUZZLE_PIRATES_OCEANS } from "@shared/schema";
import { usePirate } from "@/context/pirate-context";

const settingsSchema = z.object({
  defaultPirateName: z.string().min(1, "Pirate name is required"),
  defaultOcean: z.string().min(1, "Ocean selection is required"),
  minutesPerBattle: z.string().min(1, "Minutes per battle is required").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Must be a positive number"),
  cannonballsPerBattle: z.string().min(1, "Cannonballs per battle is required").refine(val => !isNaN(Number(val)) && Number(val) > 0, "Must be a positive number"),
});

type SettingsForm = z.infer<typeof settingsSchema>;

interface SettingsContentProps {
  onClose?: () => void;
}

export default function SettingsContent({ onClose }: SettingsContentProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const { defaultPirateName, defaultOcean, setDefaults, setCurrentPirate, refreshAppForNewPirate } = usePirate();

  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      defaultPirateName,
      defaultOcean,
      minutesPerBattle: localStorage.getItem("minutesPerBattle") || "8",
      cannonballsPerBattle: localStorage.getItem("cannonballsPerBattle") || "30",
    },
  });

  const onSubmit = async (data: SettingsForm) => {
    setIsLoading(true);
    try {
      // Check if pirate name or ocean changed
      const pirateChanged = data.defaultPirateName !== defaultPirateName || data.defaultOcean !== defaultOcean;
      
      setDefaults(data.defaultPirateName, data.defaultOcean);
      
      // Save battle settings to localStorage
      localStorage.setItem("minutesPerBattle", data.minutesPerBattle);
      localStorage.setItem("cannonballsPerBattle", data.cannonballsPerBattle);

      // If pirate changed, also refresh the entire app
      if (pirateChanged) {
        refreshAppForNewPirate();
      }

      toast({
        title: "Settings Saved",
        description: "Your default pirate settings have been updated successfully!",
      });

      if (onClose) {
        onClose();
      }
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

  const searchAndLoad = async () => {
    const formData = form.getValues();
    if (!formData.defaultPirateName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a pirate name first",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);
    try {
      // First refresh the app to clear all cached data
      refreshAppForNewPirate();
      
      // Save the new settings (this will also trigger cache invalidation)
      setDefaults(formData.defaultPirateName, formData.defaultOcean);
      
      // Save battle settings to localStorage
      localStorage.setItem("minutesPerBattle", formData.minutesPerBattle);
      localStorage.setItem("cannonballsPerBattle", formData.cannonballsPerBattle);

      // Then search for and load the pirate
      const response = await fetch(`/api/pirate-profile?pirateName=${encodeURIComponent(formData.defaultPirateName)}&ocean=${formData.defaultOcean}`);
      const data = await response.json();

      setCurrentPirate({
        html: data.html,
        profileUrl: data.profileUrl,
        pirateName: formData.defaultPirateName,
        ocean: formData.defaultOcean,
        reputations: data.reputations,
        skills: data.skills
      });

      toast({
        title: "Success",
        description: `Loaded ${formData.defaultPirateName} from ${formData.defaultOcean}! App refreshed with new pirate data.`,
      });

      if (onClose) {
        onClose();
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load pirate profile",
        variant: "destructive",
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Default Pirate Name */}
        <FormField
          control={form.control}
          name="defaultPirateName"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center text-slate-dark">
                <i className="fa-duotone fa-user mr-1"></i>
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
                <i className="fa-duotone fa-anchor mr-1"></i>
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
                <i className="fa-duotone fa-clock mr-1"></i>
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
                <i className="fa-duotone fa-bomb mr-1"></i>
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

        <div className="flex gap-2">
            <Button 
              type="button"
              onClick={searchAndLoad}
              disabled={isSearching || isLoading}
              className="flex-1 bg-ocean-deep hover:bg-ocean-teal text-white"
            >
              <i className="fa-duotone fa-search mr-2"></i>
              {isSearching ? "Loading Pirate..." : "Save & Load Pirate"}
            </Button>

            <Button 
              type="submit" 
              variant="outline"
              className="flex-1"
              disabled={isLoading || isSearching}
            >
              <i className="fa-duotone fa-save mr-2"></i>
              {isLoading ? "Saving..." : "Save Settings Only"}
            </Button>
          </div>
      </form>
    </Form>
  );
}