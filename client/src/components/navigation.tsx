import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
// Removed lucide-react imports, using Font Awesome duotone icons instead

export default function Navigation() {
  const [location] = useLocation();

  const isActive = (path: string) => {
    return location === path;
  };

  return (
    <header className="bg-ocean-deep text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <i className="fa-duotone fa-anchor text-2xl"></i>
            <h1 className="text-xl font-bold">Puzzle Pirates Companion</h1>
          </div>
          
          <nav className="flex items-center space-x-2">
            <Link href="/">
              <Button
                variant={isActive("/") ? "secondary" : "ghost"}
                size="sm"
                className={isActive("/") ? "bg-white text-ocean-deep" : "text-white hover:bg-ocean-teal"}
              >
                <i className="fa-duotone fa-house mr-2" style={{ fontSize: '16px' }}></i>
                Home
              </Button>
            </Link>
            
            <Link href="/trophies">
              <Button
                variant={isActive("/trophies") ? "secondary" : "ghost"}
                size="sm"
                className={isActive("/trophies") ? "bg-white text-ocean-deep" : "text-white hover:bg-ocean-teal"}
              >
                <i className="fa-duotone fa-trophy mr-2" style={{ fontSize: '16px' }}></i>
                Trophies
              </Button>
            </Link>
            
            <Link href="/settings">
              <Button
                variant={isActive("/settings") ? "secondary" : "ghost"}
                size="sm"
                className={isActive("/settings") ? "bg-white text-ocean-deep" : "text-white hover:bg-ocean-teal"}
              >
                <i className="fa-duotone fa-gear mr-2" style={{ fontSize: '16px' }}></i>
                Settings
              </Button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}