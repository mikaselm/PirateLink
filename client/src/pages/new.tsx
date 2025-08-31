
import SubHeaderBanner from "@/components/subheader-banner";

interface PuzzleGame {
  name: string;
  icon: string;
  category: 'piracy' | 'carousing' | 'crafting';
  freeOnDays: number[]; // 0=Sunday, 1=Monday, etc.
}

const puzzleGames: PuzzleGame[] = [
  // Piracy Games - Only Rumble and Sword Fighting need to be tracked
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
      <SubHeaderBanner title="⚓ Daily Puzzle Schedule ⚓" className="section-title mb-8" />
      
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-3xl">🏴‍☠️</span>
            <p className="pirate-body-text text-lg font-bold">
              Chart yer course through the daily puzzles, matey!
            </p>
            <span className="text-3xl">🏴‍☠️</span>
          </div>
          <p className="pirate-body-text bg-parchment-light/20 p-4 rounded-lg border-2 border-parchment-medium doodle-border-subtle">
            🦜 Most piracy puzzles be always free - only Rumble and Sword Fighting have scheduled free days. <br/>
            ⚒️ Crafting puzzles require labor badges and 🍺 carousing puzzles require parlor badges when not free.
          </p>
        </div>

        {/* Weekly Schedule Table */}
        <div className="overflow-x-auto doodle-border-subtle bg-aged-paper/30 p-4 rounded-lg">
          <table className="w-full border-collapse bg-aged-paper/90 rounded-lg shadow-lg doodle-border-subtle">
            <thead>
              <tr className="bg-parchment-dark text-aged-paper">
                <th className="border-2 border-parchment-medium p-4 text-center font-bold pirate-header-text text-aged-paper">
                  ⚔️ Puzzle ⚔️
                </th>
                {daysOfWeek.map((day, index) => (
                  <th 
                    key={day} 
                    className={`border-2 border-parchment-medium p-4 text-center font-bold pirate-header-text ${
                      index === today ? 'bg-yellow-300 text-parchment-dark' : 'text-aged-paper'
                    }`}
                  >
                    {index === today && '🌟 '}
                    {day}
                    {index === today && ' 🌟'}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {puzzleGames.map((puzzle, puzzleIndex) => (
                <tr key={puzzle.name} className={`${puzzleIndex % 2 === 0 ? 'bg-aged-paper/70' : 'bg-parchment-light/40'} hover:bg-yellow-100/50 transition-colors`}>
                  <td className="border-2 border-parchment-medium p-4">
                    <div 
                      className="flex items-center justify-center cursor-pointer group"
                      title={puzzle.name}
                    >
                      <span className="text-3xl hover:scale-125 transition-transform group-hover:animate-bounce">{puzzle.icon}</span>
                    </div>
                  </td>
                  {daysOfWeek.map((day, dayIndex) => {
                    const isFree = puzzle.freeOnDays.includes(dayIndex);
                    const isToday = dayIndex === today;
                    return (
                      <td 
                        key={day} 
                        className={`border-2 border-parchment-medium p-4 text-center ${
                          isToday ? 'bg-yellow-200/70' : ''
                        }`}
                      >
                        {isFree ? (
                          <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg transition-all hover:scale-110 ${
                            isToday ? 'bg-green-600 text-white shadow-lg' : 'bg-green-400 text-green-900'
                          }`}>
                            ⚓
                          </div>
                        ) : (
                          <div className={`inline-flex items-center justify-center w-10 h-10 rounded-full font-bold text-lg transition-all hover:scale-110 ${
                            isToday ? 'bg-red-600 text-white shadow-lg' : 'bg-red-300 text-red-800'
                          }`}>
                            ☠️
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

        {/* Pirate Legend */}
        <div className="mt-8 bg-parchment-light/20 p-6 rounded-lg border-2 border-parchment-medium doodle-border-subtle">
          <div className="text-center mb-4">
            <h3 className="pirate-header-text text-xl mb-2">🗺️ Legend of the Seven Seas 🗺️</h3>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 text-sm mb-6">
            <div className="flex items-center gap-3 bg-aged-paper/50 p-3 rounded-lg border border-parchment-medium">
              <div className="w-6 h-6 bg-green-400 rounded-full flex items-center justify-center font-bold">⚓</div>
              <span className="pirate-body-text font-bold">Free to plunder, ye scurvy dog!</span>
            </div>
            <div className="flex items-center gap-3 bg-aged-paper/50 p-3 rounded-lg border border-parchment-medium">
              <div className="w-6 h-6 bg-red-300 rounded-full flex items-center justify-center font-bold">☠️</div>
              <span className="pirate-body-text font-bold">Costs badges, savvy?</span>
            </div>
            <div className="flex items-center gap-3 bg-yellow-200/70 p-3 rounded-lg border border-parchment-medium">
              <div className="w-6 h-6 bg-yellow-300 rounded-full flex items-center justify-center font-bold">🌟</div>
              <span className="pirate-body-text font-bold">Today's treasure!</span>
            </div>
          </div>

          {/* Pirate Categories */}
          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center gap-2 bg-blue-100/70 px-4 py-2 rounded-full border-2 border-blue-300">
              <span className="text-lg">🏴‍☠️</span>
              <span className="pirate-body-text font-bold text-blue-800">Piracy</span>
            </div>
            <div className="flex items-center gap-2 bg-green-100/70 px-4 py-2 rounded-full border-2 border-green-300">
              <span className="text-lg">🍺</span>
              <span className="pirate-body-text font-bold text-green-800">Carousing</span>
            </div>
            <div className="flex items-center gap-2 bg-purple-100/70 px-4 py-2 rounded-full border-2 border-purple-300">
              <span className="text-lg">⚒️</span>
              <span className="pirate-body-text font-bold text-purple-800">Crafting</span>
            </div>
          </div>
        </div>

        {/* Pirate Quote */}
        <div className="mt-6 text-center">
          <p className="pirate-body-text italic text-lg">
            "The sea be a harsh mistress, but her puzzles be fair game!" - Captain Redbeard
          </p>
          <div className="flex justify-center mt-2">
            <span className="text-2xl">🦜</span>
          </div>
        </div>
      </div>
    </div>
  );
}
