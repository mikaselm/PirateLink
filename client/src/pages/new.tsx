import SubHeaderBanner from "@/components/subheader-banner";

interface PuzzleGame {
  name: string;
  icon: string;
  category: 'piracy' | 'carousing' | 'crafting';
  freeOnDays: number[]; // 0=Sunday, 1=Monday, etc.
}

const puzzleGames: PuzzleGame[] = [
  // Piracy Games - Only Rumble and Sword Fighting need to be tracked
  { name: 'Sword Fighting', icon: '/attached_assets/SwordFight_1756684249688.png', category: 'piracy', freeOnDays: [1, 4, 6] }, // Monday, Thursday, Saturday
  { name: 'Rumble', icon: '/attached_assets/Rumble_1756684249688.png', category: 'piracy', freeOnDays: [2, 4, 6] }, // Tuesday, Thursday, Saturday

  // Carousing Games - Require parlor badges when not free
  { name: 'Drinking', icon: '/attached_assets/Drinking_1756684198766.png', category: 'carousing', freeOnDays: [0, 3] }, // Sunday, Wednesday
  { name: 'Hearts', icon: '/attached_assets/Hearts_1756684198761.png', category: 'carousing', freeOnDays: [2, 3] }, // Tuesday, Wednesday
  { name: 'Spades', icon: '/attached_assets/Spades_1756684198766.png', category: 'carousing', freeOnDays: [1, 4] }, // Monday, Thursday
  { name: 'Poker', icon: '/attached_assets/Poker_1756684198761.png', category: 'carousing', freeOnDays: [1, 5] }, // Monday, Friday
  { name: 'Treasure Drop', icon: '/attached_assets/TreasureDrop_1756684198765.png', category: 'carousing', freeOnDays: [2, 4, 6] }, // Tuesday, Thursday, Saturday

  // Crafting Games - Require labor badges when not free
  { name: 'Distilling', icon: '/attached_assets/Distilling_1756684198765.png', category: 'crafting', freeOnDays: [5] }, // Friday
  { name: 'Alchemistry', icon: '/attached_assets/Alchemy_1756684198763.png', category: 'crafting', freeOnDays: [3] }, // Wednesday
  { name: 'Shipwrightery', icon: '/attached_assets/Shipwrightery_1756684198764.png', category: 'crafting', freeOnDays: [6] }, // Saturday
  { name: 'Blacksmithing', icon: '/attached_assets/Blacksmith_1756684198764.png', category: 'crafting', freeOnDays: [0] }, // Sunday
  { name: 'Foraging', icon: '/attached_assets/Foraging_1756684198762.png', category: 'crafting', freeOnDays: [2] }, // Tuesday
  { name: 'Weaving', icon: '/attached_assets/Weaving_1756684198762.png', category: 'crafting', freeOnDays: [1] } // Monday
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
    <div className="bg-transparent min-h-screen p-6">
      <SubHeaderBanner title="⚓ Daily Puzzle Schedule ⚓" className="section-title mb-8" />

      {/* First Additional Section with Header Image */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="doodle-border bg-transparent">
          <div className="p-6">
            <div 
              className="w-full h-16 flex items-center justify-center relative mb-6"
              style={{
                backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            >
              <h2 className="subheader-banner-text">
                Puzzle Game Information
              </h2>
            </div>

            <div className="space-y-4 text-center">
              <p className="pirate-body-text text-base">
                Track which puzzle games are free each day to maximize your gameplay efficiency!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-blue-100/50 p-3 rounded-lg border border-blue-300">
                  <h3 className="font-bold text-blue-800 mb-2">Piracy Games</h3>
                  <p className="text-blue-700">Free play helps improve your piracy skills</p>
                </div>
                <div className="bg-green-100/50 p-3 rounded-lg border border-green-300">
                  <h3 className="font-bold text-green-800 mb-2">Carousing Games</h3>
                  <p className="text-green-700">Require parlor badges when not free</p>
                </div>
                <div className="bg-purple-100/50 p-3 rounded-lg border border-purple-300">
                  <h3 className="font-bold text-purple-800 mb-2">Crafting Games</h3>
                  <p className="text-purple-700">Require labor badges when not free</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Second Additional Section with Header Image */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="doodle-border bg-transparent">
          <div className="p-6">
            <div 
              className="w-full h-16 flex items-center justify-center relative mb-6"
              style={{
                backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }}
            >
              <h2 className="subheader-banner-text">
                Weekly Strategy Guide
              </h2>
            </div>

            <div className="space-y-4 text-center">
              <p className="pirate-body-text text-base">
                Plan your week ahead to make the most of free puzzle days and badge opportunities!
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="bg-amber-100/50 p-3 rounded-lg border border-amber-300">
                  <h3 className="font-bold text-amber-800 mb-2">💰 Badge Management</h3>
                  <p className="text-amber-700">Save parlor and labor badges for premium puzzle days</p>
                </div>
                <div className="bg-cyan-100/50 p-3 rounded-lg border border-cyan-300">
                  <h3 className="font-bold text-cyan-800 mb-2">🎯 Skill Focus</h3>
                  <p className="text-cyan-700">Prioritize free games that match your skill goals</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Schedule Table */}
      <div className="max-w-7xl mx-auto space-y-6">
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
                          {puzzle.icon.startsWith('/attached_assets/') ? (
                            <img
                              src={puzzle.icon}
                              alt={puzzle.name}
                              className={`w-6 h-6 sm:w-8 sm:h-8 transition-all hover:scale-110 ${
                                isFree
                                  ? (isToday ? 'puzzle-game-today' : 'puzzle-game-free')
                                  : 'puzzle-game-paid'
                              }`}
                            />
                          ) : (
                            <span
                              className={`text-lg sm:text-2xl transition-all hover:scale-110 ${
                                isFree
                                  ? (isToday ? 'puzzle-game-today' : 'puzzle-game-free')
                                  : 'puzzle-game-paid'
                              }`}
                            >
                              {puzzle.icon}
                            </span>
                          )}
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
      </div>
    </div>
  );
}