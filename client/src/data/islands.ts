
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

// Real connection data from JSON - build graph from actual routes
export const graph: Record<string, string[]> = {};

// Function to convert underscore format to proper island name
function formatIslandName(underscoreName: string): string {
  return underscoreName
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
    .replace(/\bIsle\b/g, 'Isle')
    .replace(/\bOf\b/g, 'of')
    .replace(/\bThe\b/g, 'The')
    .replace(/\bDa\b/g, 'da')
    .replace(/\bMcguffins\b/g, "McGuffin's")
    .replace(/\bMessiers\b/g, "Messier's")
    .replace(/\bHubbles\b/g, "Hubble's")
    .replace(/\bIlha Da Aguia\b/g, "Ilha da Aguia")
    .replace(/\bJacks Last Gift\b/g, "Jack's Last Gift")
    .replace(/\bEdgars Choice\b/g, "Edgar's Choice")
    .replace(/\bSho-ke\b/g, "Sho-ke");
}

// Build connections from real route data
const routeData = {
  "routes": [
    { "from": "accompong_island", "to": "gallows_island", "league_points": 4 },
    { "from": "accompong_island", "to": "iocane_island", "league_points": 4 },
    { "from": "accompong_island", "to": "toba_island", "league_points": 8 },
    { "from": "admiral_island", "to": "basset_island", "league_points": 5 },
    { "from": "admiral_island", "to": "isle_of_kent", "league_points": 6 },
    { "from": "admiral_island", "to": "scrimshaw_island", "league_points": 6 },
    { "from": "admiral_island", "to": "wensleydale", "league_points": 3 },
    { "from": "aimuari_island", "to": "matariki_island", "league_points": 2 },
    { "from": "aimuari_island", "to": "pukru_island", "league_points": 2 },
    { "from": "albatross_island", "to": "deadlight_dunes", "league_points": 5 },
    { "from": "albatross_island", "to": "gauntlet_island", "league_points": 4 },
    { "from": "albatross_island", "to": "mirage_island", "league_points": 8 },
    { "from": "alkaid_island", "to": "mcguffins_isle", "league_points": 4 },
    { "from": "alkaid_island", "to": "the_beaufort_islands", "league_points": 7 },
    { "from": "ambush_island", "to": "jacks_last_gift", "league_points": 6 },
    { "from": "ambush_island", "to": "mirage_island", "league_points": 6 },
    { "from": "ambush_island", "to": "scurvy_reef", "league_points": 3 },
    { "from": "amity_island", "to": "penobscot_island", "league_points": 3 },
    { "from": "amity_island", "to": "rowes_island", "league_points": 3 },
    { "from": "amity_island", "to": "scrimshaw_island", "league_points": 8 },
    { "from": "amity_island", "to": "squibnocket_island", "league_points": 6 },
    { "from": "ancoraggio_island", "to": "fluke_island", "league_points": 6 },
    { "from": "ancoraggio_island", "to": "kakraphoon_island", "league_points": 6 },
    { "from": "anegada_island", "to": "chachapoya_island", "league_points": 7 },
    { "from": "anegada_island", "to": "lyonesse_island", "league_points": 5 },
    { "from": "arakoua_island", "to": "caravanserai_island", "league_points": 3 },
    { "from": "arakoua_island", "to": "kasidim_island", "league_points": 8 },
    { "from": "arakoua_island", "to": "kiwara_island", "league_points": 6 },
    { "from": "arakoua_island", "to": "ventress_island", "league_points": 6 },
    { "from": "armstrong_island", "to": "atchafalaya_island", "league_points": 5 },
    { "from": "armstrong_island", "to": "moultrie_island", "league_points": 4 },
    { "from": "armstrong_island", "to": "tumult_island", "league_points": 4 },
    { "from": "ashkelon_arch", "to": "kashgar_island", "league_points": 4 },
    { "from": "ashkelon_arch", "to": "morannon_island", "league_points": 3 },
    { "from": "atchafalaya_island", "to": "morgana_island", "league_points": 6 },
    { "from": "aten_island", "to": "caravanserai_island", "league_points": 4 },
    { "from": "aten_island", "to": "kasidim_island", "league_points": 4 },
    { "from": "auk_island", "to": "basset_island", "league_points": 8 },
    { "from": "auk_island", "to": "cryo_island", "league_points": 4 },
    { "from": "auk_island", "to": "hoarfrost_island", "league_points": 6 },
    { "from": "barbary_island", "to": "gauntlet_island", "league_points": 7 },
    { "from": "barbary_island", "to": "terjit_island", "league_points": 4 },
    { "from": "barnard_island", "to": "myvatn_island", "league_points": 6 },
    { "from": "barnard_island", "to": "the_lowland_hundred", "league_points": 5 },
    { "from": "basset_island", "to": "wensleydale", "league_points": 6 },
    { "from": "blackthorpe_island", "to": "fowler_island", "league_points": 6 },
    { "from": "blackthorpe_island", "to": "halley_island", "league_points": 6 },
    { "from": "blackthorpe_island", "to": "kakraphoon_island", "league_points": 8 },
    { "from": "bowditch_island", "to": "hinga_island", "league_points": 6 },
    { "from": "bowditch_island", "to": "scrimshaw_island", "league_points": 5 },
    { "from": "bowditch_island", "to": "scurvy_reef", "league_points": 8 },
    { "from": "bryher_island", "to": "cromwell_island", "league_points": 4 },
    { "from": "bryher_island", "to": "hook_shelf", "league_points": 4 },
    { "from": "bryher_island", "to": "isle_of_kent", "league_points": 4 },
    { "from": "bryher_island", "to": "lincoln_island", "league_points": 6 },
    { "from": "cambium_island", "to": "hubbles_eye", "league_points": 8 },
    { "from": "cambium_island", "to": "ilha_da_aguia", "league_points": 7 },
    { "from": "cambium_island", "to": "manu_island", "league_points": 6 },
    { "from": "caravanserai_island", "to": "kiwara_island", "league_points": 6 },
    { "from": "chachapoya_island", "to": "matariki_island", "league_points": 5 },
    { "from": "chachapoya_island", "to": "toba_island", "league_points": 6 },
    { "from": "cook_island", "to": "descartes_isle", "league_points": 4 },
    { "from": "cook_island", "to": "fowler_island", "league_points": 4 },
    { "from": "cook_island", "to": "greenwich_island", "league_points": 4 },
    { "from": "cromwell_island", "to": "hook_shelf", "league_points": 5 },
    { "from": "cromwell_island", "to": "isle_of_kent", "league_points": 3 },
    { "from": "cromwell_island", "to": "wensleydale", "league_points": 4 },
    { "from": "cryo_island", "to": "hoarfrost_island", "league_points": 4 },
    { "from": "deadlight_dunes", "to": "jacks_last_gift", "league_points": 4 },
    { "from": "deadlight_dunes", "to": "mirage_island", "league_points": 6 },
    { "from": "descartes_isle", "to": "kashgar_island", "league_points": 8 },
    { "from": "doyle_island", "to": "edgars_choice", "league_points": 6 },
    { "from": "doyle_island", "to": "sayers_rock", "league_points": 3 },
    { "from": "edgars_choice", "to": "marlowe_island", "league_points": 7 },
    { "from": "edgars_choice", "to": "paihia_island", "league_points": 7 },
    { "from": "fluke_island", "to": "kakraphoon_island", "league_points": 3 },
    { "from": "fluke_island", "to": "kiwara_island", "league_points": 8 },
    { "from": "fowler_island", "to": "greenwich_island", "league_points": 6 },
    { "from": "fowler_island", "to": "halley_island", "league_points": 3 },
    { "from": "fowler_island", "to": "starfish_island", "league_points": 6 },
    { "from": "gallows_island", "to": "maia_island", "league_points": 7 },
    { "from": "gallows_island", "to": "paihia_island", "league_points": 4 },
    { "from": "gauntlet_island", "to": "spaniel_island", "league_points": 10 },
    { "from": "greenwich_island", "to": "starfish_island", "league_points": 3 },
    { "from": "halley_island", "to": "starfish_island", "league_points": 6 },
    { "from": "halley_island", "to": "ventress_island", "league_points": 4 },
    { "from": "hinga_island", "to": "penobscot_island", "league_points": 4 },
    { "from": "hinga_island", "to": "scrimshaw_island", "league_points": 5 },
    { "from": "hinga_island", "to": "wissahickon_island", "league_points": 6 },
    { "from": "hoarfrost_island", "to": "rowes_island", "league_points": 7 },
    { "from": "hubbles_eye", "to": "ilha_da_aguia", "league_points": 5 },
    { "from": "hubbles_eye", "to": "ix_chel", "league_points": 7 },
    { "from": "hubbles_eye", "to": "tichka_plateau", "league_points": 9 },
    { "from": "immokalee_island", "to": "myvatn_island", "league_points": 8 },
    { "from": "immokalee_island", "to": "sirius_island", "league_points": 8 },
    { "from": "iocane_island", "to": "maia_island", "league_points": 4 },
    { "from": "iocane_island", "to": "umbarten_island", "league_points": 4 },
    { "from": "isle_of_kent", "to": "scurvy_reef", "league_points": 5 },
    { "from": "isle_of_kent", "to": "wensleydale", "league_points": 4 },
    { "from": "isle_of_keris", "to": "marlowe_island", "league_points": 3 },
    { "from": "isle_of_keris", "to": "mcguffins_isle", "league_points": 3 },
    { "from": "ix_chel", "to": "saiph_island", "league_points": 6 },
    { "from": "jacks_last_gift", "to": "mirage_island", "league_points": 5 },
    { "from": "kasidim_island", "to": "terjit_island", "league_points": 6 },
    { "from": "kasidim_island", "to": "tichka_plateau", "league_points": 4 },
    { "from": "lincoln_island", "to": "morannon_island", "league_points": 8 },
    { "from": "lyonesse_island", "to": "myvatn_island", "league_points": 7 },
    { "from": "lyonesse_island", "to": "the_lowland_hundred", "league_points": 5 },
    { "from": "maia_island", "to": "morgana_island", "league_points": 4 },
    { "from": "maia_island", "to": "paihia_island", "league_points": 5 },
    { "from": "manu_island", "to": "sayers_rock", "league_points": 6 },
    { "from": "marlowe_island", "to": "sayers_rock", "league_points": 6 },
    { "from": "matariki_island", "to": "quetzal_island", "league_points": 7 },
    { "from": "messiers_crown", "to": "nunataq_island", "league_points": 6 },
    { "from": "messiers_crown", "to": "paollu_island", "league_points": 4 },
    { "from": "morgana_island", "to": "umbarten_island", "league_points": 3 },
    { "from": "moultrie_island", "to": "paollu_island", "league_points": 8 },
    { "from": "nunataq_island", "to": "qaniit_island", "league_points": 7 },
    { "from": "nunataq_island", "to": "the_beaufort_islands", "league_points": 6 },
    { "from": "paollu_island", "to": "qaniit_island", "league_points": 7 },
    { "from": "penobscot_island", "to": "scrimshaw_island", "league_points": 6 },
    { "from": "penobscot_island", "to": "wissahickon_island", "league_points": 4 },
    { "from": "pukru_island", "to": "saiph_island", "league_points": 7 },
    { "from": "pukru_island", "to": "toba_island", "league_points": 10 },
    { "from": "quetzal_island", "to": "saiph_island", "league_points": 8 },
    { "from": "rowes_island", "to": "squibnocket_island", "league_points": 4 },
    { "from": "shoke_island", "to": "sirius_island", "league_points": 5 },
    { "from": "shoke_island", "to": "tumult_island", "league_points": 8 },
    { "from": "sirius_island", "to": "tumult_island", "league_points": 8 },
    { "from": "spaniel_island", "to": "starfish_island", "league_points": 4 },
    { "from": "spaniel_island", "to": "ventress_island", "league_points": 6 },
    { "from": "starfish_island", "to": "ventress_island", "league_points": 4 },
    { "from": "terjit_island", "to": "tichka_plateau", "league_points": 4 },
    { "from": "the_beaufort_islands", "to": "wissahickon_island", "league_points": 11 }
  ]
};

// Initialize empty graph for all islands
emeraldIslands.forEach(island => {
  graph[island] = [];
});

// Build bidirectional connections from route data
routeData.routes.forEach(route => {
  const fromFormatted = formatIslandName(route.from);
  const toFormatted = formatIslandName(route.to);
  
  // Add bidirectional connections if both islands exist in emeraldIslands
  if (emeraldIslands.includes(fromFormatted) && emeraldIslands.includes(toFormatted)) {
    if (!graph[fromFormatted].includes(toFormatted)) {
      graph[fromFormatted].push(toFormatted);
    }
    if (!graph[toFormatted].includes(fromFormatted)) {
      graph[toFormatted].push(fromFormatted);
    }
  }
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
