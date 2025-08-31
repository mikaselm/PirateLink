
import SubHeaderBanner from "@/components/subheader-banner";

interface PuzzleGame {
  name: string;
  icon: string;
  category: 'piracy' | 'carousing' | 'crafting';
  freeOnDays: number[]; // 0=Sunday, 1=Monday, etc.
}

const puzzleGames: PuzzleGame[] = [
  // Piracy Games - Only Rumble and Sword Fighting need to be tracked
  { name: 'Sword Fighting', icon: '⚔️', category: 'piracy', freeOnDays: [1, 4, 6] }, // Monday, Thursday, Saturday
  { name: 'Rumble', icon: '👊', category: 'piracy', freeOnDays: [2, 4, 6] }, // Tuesday, Thursday, Saturday

  // Carousing Games - Require parlor badges when not free
  { name: 'Drinking', icon: '🍺', category: 'carousing', freeOnDays: [0, 3] }, // Sunday, Wednesday
  { name: 'Hearts', icon: '♥️', category: 'carousing', freeOnDays: [2, 3] }, // Tuesday, Wednesday
  { name: 'Spades', icon: '♠️', category: 'carousing', freeOnDays: [1, 4] }, // Monday, Thursday
  { name: 'Poker', icon: '🃏', category: 'carousing', freeOnDays: [1, 5] }, // Monday, Friday
  { name: 'Treasure Drop', icon: '💎', category: 'carousing', freeOnDays: [2, 4, 6] }, // Tuesday, Thursday, Saturday

  // Crafting Games - Require labor badges when not free
  { name: 'Distilling', icon: '🧪', category: 'crafting', freeOnDays: [5] }, // Friday
  { name: 'Alchemistry', icon: '⚗️', category: 'crafting', freeOnDays: [3] }, // Wednesday
  { name: 'Shipwrightery', icon: '🚢', category: 'crafting', freeOnDays: [6] }, // Saturday
  { name: 'Blacksmithing', icon: '⚒️', category: 'crafting', freeOnDays: [0] }, // Sunday
  { name: 'Foraging', icon: '🌿', category: 'crafting', freeOnDays: [2] }, // Tuesday
  { name: 'Weaving', icon: '🧶', category: 'crafting', freeOnDays: [1] } // Monday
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
      
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Introduction Section */}
        <div className="doodle-border bg-transparent">
          <div className="p-6">
            <div className="text-center">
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
          </div>
        </div>

        {/* Weekly Schedule Table */}
        <div className="doodle-border bg-transparent">
          <div className="p-6">
            <div className="overflow-x-auto bg-aged-paper/30 p-2 rounded-lg">
              <table className="w-full border-collapse bg-aged-paper/90 rounded-lg shadow-lg doodle-border-subtle text-xs sm:text-base">
            <thead>
              <tr className="bg-parchment-dark text-aged-paper">
                {daysOfWeek.map((day, index) => (
                  <th 
                    key={day} 
                    className={`border border-parchment-medium p-1 sm:p-2 text-center font-bold pirate-header-text text-xs sm:text-base ${
                      index === today ? 'bg-yellow-300 text-parchment-dark' : 'text-aged-paper'
                    }`}
                  >
                    {index === today && '🌟'}
                    <span className="block sm:hidden">{day.charAt(0)}</span>
                    <span className="hidden sm:block">{day}</span>
                    {index === today && '🌟'}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {puzzleGames.map((puzzle, puzzleIndex) => (
                <tr key={puzzle.name} className={`${puzzleIndex % 2 === 0 ? 'bg-aged-paper/70' : 'bg-parchment-light/40'} hover:bg-yellow-100/50 transition-colors`}>
                  {daysOfWeek.map((day, dayIndex) => {
                    const isFree = puzzle.freeOnDays.includes(dayIndex);
                    const isToday = dayIndex === today;
                    return (
                      <td 
                        key={day} 
                        className={`border border-parchment-medium p-1 sm:p-2 text-center ${
                          isToday ? 'bg-yellow-200/70' : ''
                        }`}
                      >
                        <div 
                          className="flex items-center justify-center cursor-pointer"
                          title={`${puzzle.name} - ${isFree ? 'Free' : 'Costs badges'} on ${day}`}
                        >
                          <span 
                            className={`text-lg sm:text-2xl transition-all hover:scale-110 ${
                              isFree 
                                ? (isToday ? 'filter brightness-125 drop-shadow-lg' : '') 
                                : 'filter grayscale opacity-40'
                            }`}
                          >
                            {puzzle.icon}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Pirate Legend */}
      <div className="doodle-border bg-transparent">
        <div className="p-6">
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
        </div>

        {/* Pirate Quote */}
        <div className="doodle-border bg-transparent">
          <div className="p-6">
            <div className="text-center">
              <p className="pirate-body-text italic text-lg">
                "The sea be a harsh mistress, but her puzzles be fair game!" - Captain Redbeard
              </p>
              <div className="flex justify-center mt-2">
                <span className="text-2xl">🦜</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
