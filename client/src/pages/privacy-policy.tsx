
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="content-overlay rounded-xl shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-2 mb-6">
        <Shield className="text-ocean-teal text-xl" />
        <h1 className="text-2xl font-bold text-slate-dark">Privacy Policy</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Puzzle Pirates Companion Privacy Policy</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <div className="space-y-4 text-sm">
            <p><strong>Last updated:</strong> January 20, 2025</p>
            
            <h3 className="text-lg font-semibold mt-6 mb-3">Information We Collect</h3>
            <p>This application collects and stores pirate profile information that you voluntarily provide, including:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Pirate names and ocean selections</li>
              <li>Search history for pirate profiles</li>
              <li>Default settings preferences</li>
            </ul>

            <h3 className="text-lg font-semibold mt-6 mb-3">How We Use Your Information</h3>
            <p>We use the information you provide to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Display pirate profile information and statistics</li>
              <li>Provide calculation tools for game mechanics</li>
              <li>Remember your preferences and recent searches</li>
              <li>Improve the functionality of the application</li>
            </ul>

            <h3 className="text-lg font-semibold mt-6 mb-3">Data Storage</h3>
            <p>Your data is stored locally in your browser's storage and on our servers for the functionality of the application. We do not sell, trade, or otherwise transfer your personal information to third parties.</p>

            <h3 className="text-lg font-semibold mt-6 mb-3">Third-Party Services</h3>
            <p>This application retrieves publicly available pirate profile information from Puzzle Pirates game servers. We are not affiliated with or endorsed by Grey Havens, the creators of Puzzle Pirates.</p>

            <h3 className="text-lg font-semibold mt-6 mb-3">Data Security</h3>
            <p>We implement appropriate security measures to protect your information against unauthorized access, alteration, disclosure, or destruction.</p>

            <h3 className="text-lg font-semibold mt-6 mb-3">Your Rights</h3>
            <p>You have the right to:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of any incorrect information</li>
              <li>Request deletion of your information</li>
              <li>Clear your local data through your browser settings</li>
            </ul>

            <h3 className="text-lg font-semibold mt-6 mb-3">Changes to This Policy</h3>
            <p>We may update this privacy policy from time to time. We will notify you of any changes by posting the new privacy policy on this page.</p>

            <h3 className="text-lg font-semibold mt-6 mb-3">Contact Us</h3>
            <p>If you have any questions about this privacy policy, please contact us through the application's support channels.</p>

            <div className="mt-8 p-4 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground">
                <strong>Disclaimer:</strong> Yohoho Puzzle Pirates is a trademark of Grey Havens. This app is not endorsed or sponsored by Grey Havens.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
