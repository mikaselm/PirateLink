import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Home, Swords, Ship, Trophy, Settings } from "lucide-react";

export default function Navigation() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  const navigationItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/pillage-planner", label: "Pillage Planner", icon: Swords },
    { path: "/trade-routes", label: "Trade Routes", icon: Ship },
    { path: "/trophies", label: "Trophies", icon: Trophy },
    { path: "/settings", label: "Settings", icon: Settings },
  ];

  return (
    <header className="bg-ocean-deep text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">⚓</span>
            <h1 className="text-xl font-bold">Puzzle Pirates Companion</h1>
          </div>

          <nav className="flex items-center space-x-2">
            {navigationItems.map((item) => (
              <Link href={item.path} key={item.path}>
                <Button
                  variant={isActive(item.path) ? "secondary" : "ghost"}
                  size="sm"
                  className={isActive(item.path) ? "bg-white text-ocean-deep" : "text-white hover:bg-ocean-teal"}
                >
                  <item.icon className="mr-2" size={16} />
                  {item.label}
                </Button>
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}