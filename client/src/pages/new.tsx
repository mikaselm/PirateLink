
import SubHeaderBanner from "@/components/subheader-banner";

interface PuzzleGame {
  name: string;
  icon: string;
  category: 'piracy' | 'carousing' | 'crafting';
  freeOnDays: number[]; // 0=Sunday, 1=Monday, etc.
}

const puzzleGames: PuzzleGame[] = [
  // Piracy Games - Always free except Rumble and Sword Fighting
  { name: 'Sailing', icon: '⛵', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Rigging', icon: '🪢', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Carpentry', icon: '🔨', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Patching', icon: '🧵', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Bilging', icon: '🚰', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Gunning', icon: '💣', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Navigation', icon: '🧭', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Battle Navigation', icon: '⚔️', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Treasure Haul', icon: '💰', category: 'piracy', freeOnDays: [0, 1, 2, 3, 4, 5, 6] },
  { name: 'Sword Fighting', icon: '⚔️', category: 'piracy', freeOnDays: [0, 2, 4, 6] },
  { name: 'Rumble', icon: '👊', category: 'piracy', freeOnDays: [1, 3, 5] },

  // Carousing Games - Require parlor badges when not free
  { name: 'Drinking', icon: '🍺', category: 'carousing', freeOnDays: [4, 5, 6] },
  { name: 'Hearts', icon: '♥️', category: 'carousing', freeOnDays: [0, 2, 4] },
  { name: 'Spades', icon: '♠️', category: 'carousing', freeOnDays: [1, 3, 5] },
  { name: 'Poker', icon: '🃏', category: 'carousing', freeOnDays: [2, 4, 6] },
  { name: 'Treasure Drop', icon: '💎', category: 'carousing', freeOnDays: [0, 1, 3] },

  // Crafting Games - Require labor badges when not free
  { name: 'Distilling', icon: '🧪', category: 'crafting', freeOnDays: [5, 6] },
  { name: 'Alchemistry', icon: '⚗️', category: 'crafting', freeOnDays: [0, 1] },
  { name: 'Shipwrightery', icon: '🚢', category: 'crafting', freeOnDays: [2, 3] },
  { name: 'Blacksmithing', icon: '⚒️', category: 'crafting', freeOnDays: [4, 5] },
  { name: 'Foraging', icon: '🌿', category: 'crafting', freeOnDays: [1, 3, 5] },
  { name: 'Weaving', icon: '🧶', category: 'crafting', freeOnDays: [0, 2, 4, 6] }
];

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'piracy': return 'bg-blue-100 text-blue-800';
    case 'carousing': return 'bg-green-100 text-green-800';
    case 'crafting': return 'bg-purple-100 text-purple-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default function NewPage() {
  const today = new Date().getDay();

  return (
    <div className="doodle-border doodle-shadow bg-transparent min-h-screen p-6">
      <SubHeaderBanner title="Puzzle Schedule" className="section-title mb-8" />
      
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <p className="pirate-body-text">
            Daily schedule of free puzzles. Piracy puzzles are always free except Rumble and Sword Fighting. 
            Other puzzles require labor badges (crafting) or parlor badges (carousing) when not free.
          </p>
        </div>

        {/* Weekly Schedule Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white/90 rounded-lg shadow-lg">
            <thead>
              <tr className="bg-parchment-dark text-aged-paper">
                <th className="border border-parchment-medium p-3 text-left font-bold">Puzzle</th>
                <th className="border border-parchment-medium p-3 text-center font-bold">Category</th>
                {daysOfWeek.map((day, index) => (
                  <th 
                    key={day} 
                    className={`border border-parchment-medium p-3 text-center font-bold ${
                      index === today ? 'bg-yellow-200 text-parchment-dark' : ''
                    }`}
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {puzzleGames.map((puzzle, puzzleIndex) => (
                <tr key={puzzle.name} className={puzzleIndex % 2 === 0 ? 'bg-white/50' : 'bg-gray-50/50'}>
                  <td className="border border-parchment-medium p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{puzzle.icon}</span>
                      <span className="pirate-body-text font-medium">{puzzle.name}</span>
                    </div>
                  </td>
                  <td className="border border-parchment-medium p-3 text-center">
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getCategoryColor(puzzle.category)}`}>
                      {puzzle.category}
                    </span>
                  </td>
                  {daysOfWeek.map((day, dayIndex) => {
                    const isFree = puzzle.freeOnDays.includes(dayIndex);
                    const isToday = dayIndex === today;
                    return (
                      <td 
                        key={day} 
                        className={`border border-parchment-medium p-3 text-center ${
                          isToday ? 'bg-yellow-100' : ''
                        }`}
                      >
                        {isFree ? (
                          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                            isToday ? 'bg-green-500 text-white' : 'bg-green-200 text-green-800'
                          }`}>
                            ✓
                          </div>
                        ) : (
                          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full ${
                            isToday ? 'bg-red-400 text-white' : 'bg-red-100 text-red-600'
                          }`}>
                            ✗
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-200 rounded border"></div>
            <span className="pirate-body-text">Free to play</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-100 rounded border"></div>
            <span className="pirate-body-text">Requires badges</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-200 rounded border"></div>
            <span className="pirate-body-text">Today</span>
          </div>
        </div>

        {/* Categories Legend */}
        <div className="mt-4 flex flex-wrap justify-center gap-4">
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor('piracy')}`}>
            Piracy
          </span>
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor('carousing')}`}>
            Carousing
          </span>
          <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor('crafting')}`}>
            Crafting
          </span>
        </div>
      </div>
    </div>
  );
}
