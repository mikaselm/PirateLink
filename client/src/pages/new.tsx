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
  return (
    <div className="doodle-border doodle-shadow bg-transparent min-h-screen p-6">
      <SubHeaderBanner title="New" className="section-title mb-8" />

      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-14 gap-4 justify-items-center max-w-6xl mx-auto">
        {puzzleGames.map((game) => (
          <div
            key={game.name}
            className={`
              w-12 h-12 flex items-center justify-center text-2xl rounded-lg cursor-pointer
              transition-all duration-200 hover:scale-110
              ${game.isFreeToday 
                ? 'bg-green-100 hover:bg-green-200 shadow-md' 
                : 'bg-red-100 hover:bg-red-200 opacity-60'
              }
            `}
            title={`${game.name} - ${game.isFreeToday ? 'FREE' : 'COSTS PoE'}`}
          >
            {game.icon}
          </div>
        ))}
      </div>
    </div>
  );
}