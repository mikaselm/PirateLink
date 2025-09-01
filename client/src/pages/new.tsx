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
  { name: 'Rumble', icon: '/attached_assets/Rumble_1756684249688.png', category: 'piracy', freeOnDays: [1, 4, 6] }, // Monday, Thursday, Saturday

  // Carousing Games - Require parlor badges when not free
  { name: 'Drinking', icon: '/attached_assets/Drinking_1756684198766.png', category: 'carousing', freeOnDays: [0, 3] }, // Sunday, Wednesday
  { name: 'Hearts', icon: '/attached_assets/Hearts_1756684198761.png', category: 'carousing', freeOnDays: [2, 3] }, // Tuesday, Wednesday
  { name: 'Spades', icon: '/attached_assets/Spades_1756684198766.png', category: 'carousing', freeOnDays: [1, 4] }, // Monday, Thursday
  { name: 'Poker', icon: '/attached_assets/Poker_1756684198761.png', category: 'carousing', freeOnDays: [0, 5] }, // Sunday, Friday
  { name: 'Treasure Drop', icon: '/attached_assets/TreasureDrop_1756684198765.png', category: 'carousing', freeOnDays: [2, 5] }, // Tuesday, Friday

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
      {/* Additional Section */}
      <div
        className="w-full h-16 flex items-center justify-center relative mb-2 z-20"
        style={{
          backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
          backgroundSize: 'contain',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <h2 className="subheader-banner-text">
          AT A GLANCE
        </h2>
      </div>

      <div className="doodle-border bg-transparent mb-8">
        <div className="p-6">
          <div className="space-y-4 text-center">
            <div className="pirate-body-text text-sm mb-6">
              Game Time: {new Date().toLocaleTimeString('en-US', {
                timeZone: 'America/Los_Angeles',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              })}
            </div>
            <h3 className="pirate-subtitle-text mb-4">Today's Free Games</h3>
            <div className="flex flex-wrap justify-center gap-8">
              {puzzleGames
                .filter(game => game.freeOnDays.includes(today))
                .map(game => (
                  <div key={game.name} className="flex flex-col items-center space-y-3">
                    <div className="w-20 h-20 flex items-center justify-center">
                      {game.icon.startsWith('/attached_assets/') ? (
                        <img
                          src={game.icon}
                          alt={game.name}
                          className="today-free-icon puzzle-game-today"
                          title={`${game.name} - Free today!`}
                        />
                      ) : (
                        <span
                          className="today-free-icon puzzle-game-today"
                          title={`${game.name} - Free today!`}
                        >
                          {game.icon}
                        </span>
                      )}
                    </div>
                    <span className="pirate-small-text text-xs">{game.name}</span>
                  </div>
                ))}
            </div>
            {puzzleGames.filter(game => game.freeOnDays.includes(today)).length === 0 && (
              <p className="pirate-body-text text-sm text-muted-foreground">
                No free games today - all games require badges
              </p>
            )}
          </div>
        </div>
      </div>

      <SubHeaderBanner title="⚓ Daily Puzzle Schedule ⚓" className="section-title mb-8" />

      <div className="max-w-7xl mx-auto space-y-6">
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
                    className="border border-parchment-medium px-1 py-0.5 text-center font-bold pirate-header-text w-1/7"
                    style={index === today ? { backgroundColor: '#dfc38c', width: '14.28%', color: '#76360C', fontSize: '1rem' } : { width: '14.28%', color: '#dfc38c', fontSize: '1rem' }}
                  >
                    {day.charAt(0)}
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
                        className="border border-parchment-medium px-1 py-0.5 text-center"
                        style={isToday ? { backgroundColor: '#dfc38c' } : {}}
                      >
                        <div
                          className="flex items-center justify-center cursor-pointer"
                          title={`${puzzle.name} - ${isFree ? 'Free' : 'Costs badges'} on ${day}`}
                        >
                          {puzzle.icon.startsWith('/attached_assets/') ? (
                            <img
                              src={puzzle.icon}
                              alt={puzzle.name}
                              className={`schedule-icon transition-all hover:scale-110 ${
                                isFree
                                  ? (isToday ? 'puzzle-game-today' : 'puzzle-game-free')
                                  : 'puzzle-game-paid'
                              }`}
                            />
                          ) : (
                            <span
                              className={`schedule-icon transition-all hover:scale-110 ${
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

      {/* Disclaimer */}
      <div className="w-full mt-16 mb-12 py-6 px-4 text-center border-t-2"
           style={{
             borderColor: '#76360C',
             backgroundColor: 'rgba(253, 247, 241, 0.8)',
             borderRadius: '8px'
           }}>
        <p className="font-fell" style={{
          color: '#76360C',
          fontWeight: 'bold',
          fontSize: '14px',
          lineHeight: '1.5'
        }}>
          Yohoho Puzzle Pirates is a trademark of Grey Havens. This app is not endorsed or sponsored by Grey Havens.
        </p>
      </div>
      </div>
    </div>
  );
}