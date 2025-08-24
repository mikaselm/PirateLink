
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SubHeaderBanner from "@/components/subheader-banner";

interface PuzzleGame {
  name: string;
  icon: string;
  isFreeToday: boolean;
  category: 'piracy' | 'carousing' | 'crafting';
}

const puzzleGames: PuzzleGame[] = [
  // Piracy Games
  { name: 'Sailing', icon: '⛵', isFreeToday: true, category: 'piracy' },
  { name: 'Rigging', icon: '🪢', isFreeToday: false, category: 'piracy' },
  { name: 'Carpentry', icon: '🔨', isFreeToday: true, category: 'piracy' },
  { name: 'Patching', icon: '🧵', isFreeToday: false, category: 'piracy' },
  { name: 'Bilging', icon: '🚰', isFreeToday: true, category: 'piracy' },
  { name: 'Gunning', icon: '💣', isFreeToday: false, category: 'piracy' },
  { name: 'Navigation', icon: '🧭', isFreeToday: true, category: 'piracy' },
  { name: 'Battle Navigation', icon: '⚔️', isFreeToday: false, category: 'piracy' },
  { name: 'Sword Fighting', icon: '⚔️', isFreeToday: true, category: 'piracy' },
  { name: 'Rumble', icon: '👊', isFreeToday: false, category: 'piracy' },
  { name: 'Treasure Haul', icon: '💰', isFreeToday: true, category: 'piracy' },
  
  // Carousing Games
  { name: 'Drinking', icon: '🍺', isFreeToday: false, category: 'carousing' },
  { name: 'Hearts', icon: '♥️', isFreeToday: true, category: 'carousing' },
  { name: 'Spades', icon: '♠️', isFreeToday: false, category: 'carousing' },
  { name: 'Poker', icon: '🃏', isFreeToday: true, category: 'carousing' },
  { name: 'Treasure Drop', icon: '💎', isFreeToday: false, category: 'carousing' },
  
  // Crafting Games
  { name: 'Distilling', icon: '🧪', isFreeToday: true, category: 'crafting' },
  { name: 'Alchemistry', icon: '⚗️', isFreeToday: false, category: 'crafting' },
  { name: 'Shipwrightery', icon: '🚢', isFreeToday: true, category: 'crafting' },
  { name: 'Blacksmithing', icon: '⚒️', isFreeToday: false, category: 'crafting' },
  { name: 'Foraging', icon: '🌿', isFreeToday: true, category: 'crafting' },
  { name: 'Weaving', icon: '🧶', isFreeToday: false, category: 'crafting' }
];

export default function NewPage() {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'piracy': return '#8B4513';
      case 'carousing': return '#FF6347';
      case 'crafting': return '#32CD32';
      default: return '#76360C';
    }
  };

  const groupedGames = puzzleGames.reduce((acc, game) => {
    if (!acc[game.category]) acc[game.category] = [];
    acc[game.category].push(game);
    return acc;
  }, {} as Record<string, PuzzleGame[]>);

  return (
    <div className="space-y-6">
      <SubHeaderBanner title="New" className="section-title" />
      
      <Card className="bg-transparent doodle-border doodle-shadow">
        <CardHeader>
          <CardTitle className="pirate-title-text doodle-text" data-text="DAILY PUZZLE STATUS">
            DAILY PUZZLE STATUS
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(groupedGames).map(([category, games]) => (
            <div key={category} className="space-y-3">
              <h3 
                className="pirate-subtitle-text text-center uppercase tracking-wider border-b-2 pb-2"
                style={{ 
                  borderColor: getCategoryColor(category),
                  color: getCategoryColor(category)
                }}
              >
                {category}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {games.map((game) => (
                  <div
                    key={game.name}
                    className={`
                      flex flex-col items-center p-3 rounded-lg border-2 transition-all duration-200
                      ${game.isFreeToday 
                        ? 'border-green-500 bg-green-50 shadow-lg transform scale-105' 
                        : 'border-red-400 bg-red-50 opacity-75'
                      }
                    `}
                  >
                    <div className="text-2xl mb-2">{game.icon}</div>
                    <div className="text-center">
                      <div className="pirate-small-text text-xs font-bold mb-1">
                        {game.name}
                      </div>
                      <div className={`
                        text-xs font-bold px-2 py-1 rounded-full
                        ${game.isFreeToday 
                          ? 'bg-green-200 text-green-800' 
                          : 'bg-red-200 text-red-800'
                        }
                      `}>
                        {game.isFreeToday ? 'FREE' : 'COSTS PoE'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg">
            <h4 className="pirate-subtitle-text text-center mb-2" style={{ color: '#1e40af' }}>
              Legend
            </h4>
            <div className="flex justify-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-200 border border-green-500 rounded"></div>
                <span className="pirate-body-text">Free to play today</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-red-200 border border-red-400 rounded"></div>
                <span className="pirate-body-text">Costs Pieces of Eight</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
