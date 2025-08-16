
// Real Emerald Ocean data from uploaded JSON files
export const emeraldIslands = [
  "Accompong Island", "Admiral Island", "Aimuari Island", "Albatross Island", "Alkaid Island",
  "Ambush Island", "Amity Island", "Ancoraggio Island", "Anegada Island", "Arakoua Island",
  "Armstrong Island", "Ashkelon Arch", "Atchafalaya Island", "Aten Island", "Auk Island",
  "Barbary Island", "Barnard Island", "Basset Island", "Blackthorpe Island", "Bowditch Island",
  "Bryher Island", "Cambium Island", "Caravanserai Island", "Chachapoya Island", "Cook Island",
  "Cromwell Island", "Cryo Island", "Deadlight Dunes", "Descartes Isle", "Doyle Island",
  "Edgar's Choice", "Fluke Island", "Fowler Island", "Gallows Island", "Gauntlet Island",
  "Greenwich Island", "Halley Island", "Hinga Island", "Hoarfrost Island", "Hook Shelf",
  "Hubble's Eye", "Ilha da Aguia", "Immokalee Island", "Iocane Island", "Isle of Kent",
  "Isle of Keris", "Ix Chel", "Jack's Last Gift", "Kakraphoon Island", "Kashgar Island",
  "Kasidim Island", "Kiwara Island", "Lincoln Island", "Lyonesse Island", "Maia Island",
  "Manu Island", "Marlowe Island", "Matariki Island", "McGuffin's Isle", "Messier's Crown",
  "Mirage Island", "Morannon Island", "Morgana Island", "Moultrie Island", "Myvatn Island",
  "Nunataq Island", "Paihia Island", "Paollu Island", "Penobscot Island", "Pukru Island",
  "Qaniit Island", "Quetzal Island", "Rowes Island", "Saiph Island", "Sayers Rock",
  "Scrimshaw Island", "Scurvy Reef", "Sho-ke Island", "Sirius Island", "Spaniel Island",
  "Squibnocket Island", "Starfish Island", "Terjit Island", "The Beaufort Islands",
  "The Lowland Hundred", "Tichka Plateau", "Toba Island", "Tumult Island", "Umbarten Island",
  "Ventress Island", "Wensleydale", "Wissahickon Island"
];

// Legacy minimal data for other oceans (can be expanded with real data later)
export const islands = [
  "Albatross Island",
  "Ambush Island", 
  "Deadlight Dunes",
  "Mirage Island"
];

// Temporary graph with connections for all emerald islands
// This should be replaced with real connection data from JSON files
export const graph: Record<string, string[]> = {};

// Generate temporary connections for all emerald islands
emeraldIslands.forEach((island, index) => {
  const connections: string[] = [];
  
  // Connect to previous island (if exists)
  if (index > 0) {
    connections.push(emeraldIslands[index - 1]);
  }
  
  // Connect to next island (if exists)
  if (index < emeraldIslands.length - 1) {
    connections.push(emeraldIslands[index + 1]);
  }
  
  // Connect to a few random other islands to make it more realistic
  const randomConnections = emeraldIslands
    .filter(otherIsland => otherIsland !== island && !connections.includes(otherIsland))
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.min(3, emeraldIslands.length - connections.length - 1));
  
  connections.push(...randomConnections);
  
  graph[island] = connections;
});

console.log('Graph has connections for islands:', Object.keys(graph));
console.log('But we have', emeraldIslands.length, 'total islands');
console.log('Missing connection data for:', emeraldIslands.filter(island => !graph[island]).slice(0, 10));

// Function to get islands for a specific ocean
export function getIslandsForOcean(ocean: string): string[] {
  console.log('getIslandsForOcean called with:', ocean);
  console.log('emeraldIslands array has length:', emeraldIslands.length);
  
  if (ocean === 'emerald') {
    return emeraldIslands;
  }
  // Return minimal set for other oceans until we get their real data
  return islands;
}
