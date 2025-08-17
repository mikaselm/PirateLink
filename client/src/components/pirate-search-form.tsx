import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
// Removed lucide-react imports, using Font Awesome duotone icons instead
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { usePirate } from "@/context/pirate-context";
import { type PirateSearchForm, pirateSearchFormSchema, PUZZLE_PIRATES_OCEANS, type PirateReputations, type PirateSkills } from "@shared/schema";

interface PirateProfileData {
  html: string;
  profileUrl: string;
  pirateName: string;
  ocean: string;
  reputations: PirateReputations | null;
  skills: PirateSkills | null;
}

interface PirateSearchFormProps {
  onProfileFound: (data: PirateProfileData) => void;
}

export default function PirateSearchForm({ onProfileFound }: PirateSearchFormProps) {
  const [generatedUrl, setGeneratedUrl] = useState<string>("");
  const [showUrl, setShowUrl] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { defaultPirateName, defaultOcean } = usePirate();

  const form = useForm<PirateSearchForm>({
    resolver: zodResolver(pirateSearchFormSchema),
    defaultValues: {
      pirateName: defaultPirateName,
      ocean: defaultOcean,
    },
  });

  // Update form when defaults change
  useEffect(() => {
    form.reset({
      pirateName: defaultPirateName,
      ocean: defaultOcean,
    });
  }, [defaultPirateName, defaultOcean, form]);

  const generateUrlMutation = useMutation({
    mutationFn: async (data: PirateSearchForm) => {
      const response = await apiRequest("POST", "/api/generate-pirate-url", data);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedUrl(data.url);
      setShowUrl(true);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate pirate URL",
        variant: "destructive",
      });
    },
  });

  const searchMutation = useMutation({
    mutationFn: async (data: PirateSearchForm) => {
      // First save the search
      await apiRequest("POST", "/api/pirate-searches", data);

      // Then fetch the profile
      const response = await apiRequest(
        "GET",
        `/api/pirate-profile?pirateName=${encodeURIComponent(data.pirateName)}&ocean=${data.ocean}`
      );
      return response.json();
    },
    onSuccess: (data) => {
      onProfileFound(data);
      queryClient.invalidateQueries({ queryKey: ["/api/pirate-searches/recent"] });
      toast({
        title: "Success",
        description: "Pirate profile loaded successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch pirate profile. The pirate may not exist or the server may be unavailable.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PirateSearchForm) => {
    // Generate URL first
    generateUrlMutation.mutate(data);
    // Then search for the pirate
    searchMutation.mutate(data);
  };

  const handleCopyUrl = async () => {
    if (generatedUrl) {
      try {
        await navigator.clipboard.writeText(generatedUrl);
        toast({
          title: "Copied!",
          description: "URL copied to clipboard",
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to copy URL",
          variant: "destructive",
        });
      }
    }
  };

  const handleClear = () => {
    form.reset();
    setShowUrl(false);
    setGeneratedUrl("");
  };

  const isLoading = generateUrlMutation.isPending || searchMutation.isPending;

  return (
    <div className="content-overlay rounded-xl shadow-lg p-6 mb-8">
      <div className="flex items-center space-x-2 mb-6">
        <i className="fa-duotone fa-magnifying-glass text-ocean-teal text-xl"></i>
        <h2 className="text-xl font-semibold text-slate-dark">Search for a Pirate</h2>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Pirate Name Input */}
          <FormField
            control={form.control}
            name="pirateName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-slate-dark">
                  <i className="fa-duotone fa-user text-ocean-teal mr-1" size={16}></i>
                  Pirate Name
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter your pirate name"
                    className="focus:ring-ocean-teal focus:border-ocean-teal"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Ocean Selection */}
          <FormField
            control={form.control}
            name="ocean"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="flex items-center text-slate-dark">
                  <i className="fa-duotone fa-waves text-ocean-teal mr-1" size={16}></i>
                  Ocean
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="focus:ring-ocean-teal focus:border-ocean-teal">
                      <SelectValue placeholder="Select an ocean..." />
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

          {/* Generated URL Display */}
          {showUrl && (
            <div>
              <Label className="flex items-center text-slate-dark mb-2">
                <i className="fa-duotone fa-link text-ocean-teal mr-1" size={16}></i>
                Generated URL
              </Label>
              <div className="bg-slate-light p-3 rounded-lg border flex items-center justify-between">
                <code className="text-sm text-slate-dark break-all flex-1 mr-2">
                  {generatedUrl}
                </code>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyUrl}
                  className="text-ocean-teal hover:text-ocean-deep"
                >
                  <i className="fa-duotone fa-copy" size={16}></i>
                </Button>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-ocean-teal hover:bg-ocean-deep text-white"
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Searching...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <i className="fa-duotone fa-magnifying-glass h-4 w-4"></i>
                  <span>Search Pirate</span>
                </div>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="px-6"
            >
              <i className="fa-duotone fa-xmark mr-1" size={16}></i>
              Clear
            </Button>
          </div>
        </form>
      </Form>

      {/* Loading State */}
      {isLoading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-ocean-teal mb-4"></div>
          <p className="text-slate-medium">Fetching pirate data...</p>
        </div>
      )}
    </div>
  );
}