import { useState, useEffect } from "react";
import { UserCircle, X, RefreshCw, Share, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { PUZZLE_PIRATES_OCEANS, type PirateReputations, type PirateSkills } from "@shared/schema";
import ReputationGauges from "@/components/reputation-gauge";
import SkillsGauge from "@/components/skills-gauge";

interface PirateProfileData {
  html: string;
  profileUrl: string;
  pirateName: string;
  ocean: string;
  reputations: PirateReputations | null;
  skills: PirateSkills | null;
}

interface PirateProfileDisplayProps {
  profileData: PirateProfileData;
  onClose: () => void;
}

export default function PirateProfileDisplay({ profileData, onClose }: PirateProfileDisplayProps) {
  const [iframeError, setIframeError] = useState(false);
  const { toast } = useToast();

  const oceanLabel = PUZZLE_PIRATES_OCEANS.find(o => o.value === profileData.ocean)?.label || profileData.ocean;

  useEffect(() => {
    // Scroll to profile when it opens
    const element = document.getElementById("pirateProfileDisplay");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleRefresh = () => {
    setIframeError(false);
    // Force iframe reload
    const iframe = document.getElementById("pirateProfileFrame") as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${profileData.pirateName} - Puzzle Pirates`,
          text: `Check out ${profileData.pirateName}'s pirate profile on ${oceanLabel}`,
          url: profileData.profileUrl,
        });
      } else {
        await navigator.clipboard.writeText(profileData.profileUrl);
        toast({
          title: "Link Copied",
          description: "Profile link copied to clipboard",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to share profile",
        variant: "destructive",
      });
    }
  };

  const handleIframeError = () => {
    setIframeError(true);
  };

  return (
    <div id="pirateProfileDisplay" className="pirate-card rounded-xl shadow-lg overflow-hidden mb-8 relative">
      <div className="pirate-card-header px-6 py-4" style={{ margin: '0', clipPath: 'none', background: 'linear-gradient(135deg, var(--ocean-blue) 0%, #1A2A47 100%)' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <i className="fas fa-skull-crossbones text-2xl" style={{ color: 'var(--compass-gold)' }}></i>
            <div>
              <h3 className="font-semibold text-lg text-white">{profileData.pirateName}</h3>
              <p className="text-blue-200 text-sm">{oceanLabel}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white hover:text-sand-gold hover:bg-transparent"
          >
            <X className="text-xl" />
          </Button>
        </div>
      </div>

      {/* Profile Content Area */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Reputation Gauges */}
          <div>
            {profileData.reputations && (
              <ReputationGauges reputations={profileData.reputations} />
            )}
          </div>
          
          {/* Skills Gauges */}
          <div>
            {profileData.skills && (
              <SkillsGauge skills={profileData.skills} />
            )}
          </div>
        </div>

        <div className="mb-4">
          <h4 className="font-medium text-slate-dark mb-2">Profile Information</h4>
          <p className="text-sm text-slate-medium">
            Displaying profile data from puzzlepirates.com
          </p>
        </div>

        {/* Profile Content */}
        <div className="bg-slate-light rounded-lg p-4 min-h-96">
          {!iframeError ? (
            <iframe
              id="pirateProfileFrame"
              src={profileData.profileUrl}
              className="w-full h-96 border-0 rounded"
              title="Pirate Profile"
              onError={handleIframeError}
              sandbox="allow-same-origin allow-scripts allow-forms"
            />
          ) : (
            /* Fallback content when iframe fails to load */
            <div className="text-center py-12">
              <div className="text-slate-medium text-4xl mb-4">⚓</div>
              <h4 className="text-slate-dark font-medium mb-2">Profile Unavailable</h4>
              <p className="text-slate-medium text-sm mb-4">
                Unable to load the pirate profile in an embedded view. The profile may not exist or the server may be blocking embedded content.
              </p>
              <a
                href={profileData.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 text-ocean-teal hover:text-ocean-deep transition duration-200"
              >
                <ExternalLink size={16} />
                <span>View on PuzzlePirates.com</span>
              </a>
            </div>
          )}
        </div>

        {/* Profile Actions */}
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200">
          <div className="flex space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="text-ocean-teal hover:text-ocean-deep"
            >
              <RefreshCw className="mr-1" size={16} />
              Refresh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="text-ocean-teal hover:text-ocean-deep"
            >
              <Share className="mr-1" size={16} />
              Share
            </Button>
          </div>

          <a
            href={profileData.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-sand-gold hover:bg-yellow-600 text-white text-sm font-medium py-2 px-4 rounded-lg transition duration-200 flex items-center space-x-1"
          >
            <ExternalLink size={16} />
            <span>View Original</span>
          </a>
        </div>
      </div>
    </div>
  );
}
