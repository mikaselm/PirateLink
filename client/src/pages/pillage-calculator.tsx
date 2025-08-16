import SubHeaderBanner from "@/components/subheader-banner";
import RouteCalculatorSection from "@/components/RouteCalculatorSection";
import { islands, graph } from "@/data/islands";

export default function PillageCalculatorPage() {
  return (
    <div className="space-y-2">
      <SubHeaderBanner title="Pillage Calculator" />
      <RouteCalculatorSection 
        islands={islands}
        graph={graph}
        // lpPairs will be added later when we load real data
      />
    </div>
  );
}