import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { User, Anchor, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { PUZZLE_PIRATES_OCEANS } from "@shared/schema";
import { usePirate } from "@/context/pirate-context";

const settingsSchema = z.object({
  defaultPirateName: z.string().min(1, "Pirate name is required"),
  defaultOcean: z.string().min(1, "Ocean selection is required"),
});

type SettingsForm = z.infer<typeof settingsSchema>;

interface SettingsContentProps {
  onClose?: () => void;
}

export default function SettingsContent({ onClose }: SettingsContentProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const { defaultPirateName, defaultOcean, setDefaults } = usePirate();

  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      defaultPirateName,
      defaultOcean,
    },
  });

  const onSubmit = async (data: SettingsForm) => {
    setIsLoading(true);
    try {
      setDefaults(data.defaultPirateName, data.defaultOcean);
      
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
  );
}