
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SubHeaderBanner from "@/components/subheader-banner";

export default function NewPage() {
  return (
    <div className="space-y-6">
      <SubHeaderBanner title="New" className="section-title" />
      
      <Card className="bg-transparent doodle-border doodle-shadow">
        <CardHeader>
          <CardTitle className="pirate-title-text doodle-text" data-text="NEW PAGE">
            NEW PAGE
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="pirate-body-text">
            This is the new page you requested. Add your content here!
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
