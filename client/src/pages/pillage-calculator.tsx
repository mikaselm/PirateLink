import SubHeaderBanner from "@/components/subheader-banner";
import RouteCalculatorSection from "@/components/RouteCalculatorSection";
import { emeraldIslands, graph } from "@/data/islands";

export default function PillageCalculatorPage() {
  console.log('Pillage Calculator using emerald islands:', emeraldIslands.length, 'islands');
  console.log('Graph connections available for:', Object.keys(graph).length, 'islands');
  
  return (
    <div className="main-content">
      <SubHeaderBanner title="Pillage Calculator" />
      <RouteCalculatorSection 
        islands={emeraldIslands}
        graph={graph}
        selectedOcean="emerald"
        // lpPairs will be added later when we load real data
      />
    </div>
  );
}