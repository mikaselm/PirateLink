// Comprehensive trophy data combining local images with YPPedia URLs and detailed requirements
export interface TrophyInfo {
  name: string;
  type: string;
  requirements: string;
  imageUrl: string;
}

// Utility function to get trophy image path (local first, YPPedia fallback)
export function getTrophyImagePath(trophyName: string): string {
  // Convert trophy name to expected filename format
  const fileName = `Trophy-${trophyName.replace(/\s+/g, '_')}.png`;
  
  // Check if we have a local image first
  const localPath = `/attached_assets/${fileName}`;
  
  // For now, we'll use local paths for special achievements and YPPedia for experience trophies
  // You can copy any additional trophy images to attached_assets/ with this naming format
  const specialAchievements = [
    'Atlantean_Explorer', 'Atlantean_Tablet', 'Battered_Hat', 'Briny_Mask',
    'Bronze_Citadel', 'Bronze_Ghost_Sloop', 'Bronze_Ship_Graveyard', 'Bronze_Triketos',
    'Color_Guard', 'Cursed_Banner', 'Cursed_Forager', 'Deck_Hand', 'Driftwood',
    'Enlightened_Forager', 'Flag_Bearer', 'Frenetic_Forager', 'Glittering_Chest',
    'Golden_Citadel', 'Golden_Ghost_Sloop', 'Golden_Ship_Graveyard', 'Golden_Triketos',
    'Hexed_Forager', 'Iron_Coils', 'Iron_Hammer', 'Iron_Pump', 'Iron_Tackle',
    'Mariner', 'Oaken_Token_of_Bilge', 'Old_Glory', 'Overflowing_Chest',
    'Pillars_of_Bilge', 'Seafarer', 'Seal_of_Bilge', 'Seal_of_the_Pump',
    'Silver_Citadel', 'Silver_Ghost_Sloop', 'Silver_Ship_Graveyard', 'Silver_Triketos',
    'Soggy_Chest', 'Spires_of_the_Pump', 'Steel_Coils', 'Steel_Hammer',
    'Steel_Pump', 'Steel_Tackle', 'Token_of_Water', 'Token_of_the_Pump',
    'Towers_of_Water', 'Valuable_Chest', 'Victory_Banner', 'Water_Marble', 'Weathered_Helm'
  ];
  
  const fileNameWithoutExtension = fileName.replace('.png', '').replace('Trophy-', '');
  if (specialAchievements.includes(fileNameWithoutExtension)) {
    return localPath;
  }
  
  // Fallback to YPPedia URL for experience trophies
  return `https://yppedia.puzzlepirates.com/images/${getYPPediaImagePath(trophyName)}`;
}

// Helper function to get YPPedia image path
function getYPPediaImagePath(trophyName: string): string {
  // This maps trophy names to their YPPedia image paths
  const yppediaMap: Record<string, string> = {
    'Ultimate Battle Navigator': 'f/fd/Trophy-Ultimate_Battle_Navigator.png',
    'Ultimate Bilger': '2/28/Trophy-Ultimate_Bilger.png',
    'Ultimate Carpenter': '0/01/Trophy-Ultimate_Carpenter.png',
    'Ultimate Gunner': '9/95/Trophy-Ultimate_Gunner.png',
    'Ultimate Navigator': 'd/df/Trophy-Ultimate_Navigator.png',
    'Ultimate Rigger': '1/18/Trophy-Ultimate_Rigger.png',
    'Ultimate Sailor': 'e/e1/Trophy-Ultimate_Sailor.png',
    'Ultimate Swordfighter': '3/3f/Trophy-Ultimate_Swordfighter.png',
    'Ultimate Treasure Hauler': 'f/fe/Trophy-Ultimate_Treasure_Hauler.png',
    'Ultimate Forager': '2/24/Trophy-Ultimate_Forager.png',
    'Ultimate Weaver': 'e/ea/Trophy-Ultimate_Weaver.png',
    // Add more mappings as needed
  };
  
  return yppediaMap[trophyName] || `Trophy-${trophyName.replace(/\s+/g, '_')}.png`;
}

// Ultimate Trophies (Golden Cups) - using the working URLs from the original structure
export const ULTIMATE_TROPHIES: Record<string, TrophyInfo> = {
  'Battle Navigator': {
    name: 'Ultimate Battle Navigator',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Battle Navigation',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/f/fd/Trophy-Ultimate_Battle_Navigator.png'
  },
  'Bilger': {
    name: 'Ultimate Bilger',
    type: 'Ultimate Achievement', 
    requirements: 'Achieve the highest level of mastery in Bilging',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/2/28/Trophy-Ultimate_Bilger.png'
  },
  'Carpenter': {
    name: 'Ultimate Carpenter',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Carpentry',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/0/01/Trophy-Ultimate_Carpenter.png'
  },
  'Gunner': {
    name: 'Ultimate Gunner',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Gunnery',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/9/95/Trophy-Ultimate_Gunner.png'
  },
  'Navigator': {
    name: 'Ultimate Navigator',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Navigation',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/d/df/Trophy-Ultimate_Navigator.png'
  },
  'Rigger': {
    name: 'Ultimate Rigger',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Rigging',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/1/18/Trophy-Ultimate_Rigger.png'
  },
  'Sailor': {
    name: 'Ultimate Sailor',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Sailing',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/e/e1/Trophy-Ultimate_Sailor.png'
  },
  'Swordfighter': {
    name: 'Ultimate Swordfighter',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Sword Fighting',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/3/3f/Trophy-Ultimate_Swordfighter.png'
  },
  'Treasure Hauler': {
    name: 'Ultimate Treasure Hauler',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Treasure Hauling',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/f/fe/Trophy-Ultimate_Treasure_Hauler.png'
  },
  'Forager': {
    name: 'Ultimate Forager',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Foraging',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/2/24/Trophy-Ultimate_Forager.png'
  },
  'Weaver': {
    name: 'Ultimate Weaver',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Weaving',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/e/ea/Trophy-Ultimate_Weaver.png'
  }
};

// Experience Trophies (Medal-Style Ribbons) by skill and level
export const EXPERIENCE_TROPHIES: Record<string, Record<string, TrophyInfo>> = {
  'Broad': {
    'Battle Navigator': {
      name: 'Broad Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Battle Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/8/82/Trophy-Broad_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Broad Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Bilging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/0/0a/Trophy-Broad_Bilger.png'
    },
    'Carpenter': {
      name: 'Broad Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Carpentry',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/c/ce/Trophy-Broad_Carpenter.png'
    },
    'Gunner': {
      name: 'Broad Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Gunnery',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/4/45/Trophy-Broad_Gunner.png'
    },
    'Navigator': {
      name: 'Broad Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/e/e4/Trophy-Broad_Navigator.png'
    },
    'Rigger': {
      name: 'Broad Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Rigging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/b/b4/Trophy-Broad_Rigger.png'
    },
    'Sailor': {
      name: 'Broad Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Sailing',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/a/a7/Trophy-Broad_Sailor.png'
    },
    'Swordfighter': {
      name: 'Broad Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Sword Fighting',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/f/f3/Trophy-Broad_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Broad Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Treasure Hauling',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/d/d6/Trophy-Broad_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Broad Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Foraging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/5/50/Trophy-Broad_Forager.png'
    },
    'Weaver': {
      name: 'Broad Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Weaving',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/6/6d/Trophy-Broad_Weaver.png'
    },
    'Poker Player': {
      name: 'Broad Poker Player',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Poker',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/e/e8/Trophy-Broad_Poker_Player.png'
    }
  },
  // Expert level trophies
  'Expert': {
    'Battle Navigator': {
      name: 'Expert Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Battle Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/7/7c/Trophy-Expert_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Expert Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Bilging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/d/dc/Trophy-Expert_Bilger.png'
    },
    'Carpenter': {
      name: 'Expert Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Carpentry',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/5/5f/Trophy-Expert_Carpenter.png'
    },
    'Gunner': {
      name: 'Expert Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Gunnery',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/1/13/Trophy-Expert_Gunner.png'
    },
    'Navigator': {
      name: 'Expert Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/c/c2/Trophy-Expert_Navigator.png'
    },
    'Rigger': {
      name: 'Expert Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Rigging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/3/38/Trophy-Expert_Rigger.png'
    },
    'Sailor': {
      name: 'Expert Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Sailing',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/9/91/Trophy-Expert_Sailor.png'
    },
    'Swordfighter': {
      name: 'Expert Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Sword Fighting',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/e/e5/Trophy-Expert_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Expert Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Treasure Hauling',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/b/b0/Trophy-Expert_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Expert Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Foraging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/3/36/Trophy-Expert_Forager.png'
    },
    'Weaver': {
      name: 'Expert Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Weaving',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/8/88/Trophy-Expert_Weaver.png'
    }
  },
  // Add Sublime level experience trophies
  'Sublime': {
    'Battle Navigator': {
      name: 'Sublime Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Battle Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/4/42/Trophy-Sublime_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Sublime Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Bilging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/7/77/Trophy-Sublime_Bilger.png'
    },
    'Carpenter': {
      name: 'Sublime Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Carpentry',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/a/a6/Trophy-Sublime_Carpenter.png'
    },
    'Gunner': {
      name: 'Sublime Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Gunnery',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/0/0e/Trophy-Sublime_Gunner.png'
    },
    'Navigator': {
      name: 'Sublime Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/b/bc/Trophy-Sublime_Navigator.png'
    },
    'Rigger': {
      name: 'Sublime Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Rigging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/8/88/Trophy-Sublime_Rigger.png'
    },
    'Sailor': {
      name: 'Sublime Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Sailing',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/d/d1/Trophy-Sublime_Sailor.png'
    },
    'Swordfighter': {
      name: 'Sublime Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Sword Fighting',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/6/6a/Trophy-Sublime_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Sublime Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Treasure Hauling',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/5/52/Trophy-Sublime_Treasure_Hauler.png'
    }
  },
  // Add Revered level experience trophies
  'Revered': {
    'Battle Navigator': {
      name: 'Revered Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Battle Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/0/0f/Trophy-Revered_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Revered Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Bilging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/1/17/Trophy-Revered_Bilger.png'
    },
    'Carpenter': {
      name: 'Revered Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Carpentry',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/9/99/Trophy-Revered_Carpenter.png'
    },
    'Gunner': {
      name: 'Revered Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Gunnery',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/7/71/Trophy-Revered_Gunner.png'
    },
    'Navigator': {
      name: 'Revered Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/2/27/Trophy-Revered_Navigator.png'
    },
    'Rigger': {
      name: 'Revered Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Rigging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/e/e6/Trophy-Revered_Rigger.png'
    },
    'Sailor': {
      name: 'Revered Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Sailing',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/9/93/Trophy-Revered_Sailor.png'
    },
    'Swordfighter': {
      name: 'Revered Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Sword Fighting',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/5/5a/Trophy-Revered_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Revered Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Treasure Hauling',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/4/46/Trophy-Revered_Treasure_Hauler.png'
    }
  },
  // Add Exalted level experience trophies
  'Exalted': {
    'Battle Navigator': {
      name: 'Exalted Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Battle Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/3/3b/Trophy-Exalted_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Exalted Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Bilging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/5/58/Trophy-Exalted_Bilger.png'
    },
    'Carpenter': {
      name: 'Exalted Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Carpentry',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/7/76/Trophy-Exalted_Carpenter.png'
    },
    'Gunner': {
      name: 'Exalted Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Gunnery',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/a/a8/Trophy-Exalted_Gunner.png'
    },
    'Navigator': {
      name: 'Exalted Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/a/a9/Trophy-Exalted_Navigator.png'
    },
    'Rigger': {
      name: 'Exalted Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Rigging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/f/ff/Trophy-Exalted_Rigger.png'
    },
    'Sailor': {
      name: 'Exalted Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Sailing',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/1/13/Trophy-Exalted_Sailor.png'
    },
    'Swordfighter': {
      name: 'Exalted Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Sword Fighting',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/c/c6/Trophy-Exalted_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Exalted Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Treasure Hauling',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/b/b2/Trophy-Exalted_Treasure_Hauler.png'
    }
  },
  // Add Transcendent level experience trophies
  'Transcendent': {
    'Battle Navigator': {
      name: 'Transcendent Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Battle Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/5/51/Trophy-Transcendent_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Transcendent Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Bilging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/b/b7/Trophy-Transcendent_Bilger.png'
    },
    'Carpenter': {
      name: 'Transcendent Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Carpentry',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/2/21/Trophy-Transcendent_Carpenter.png'
    },
    'Gunner': {
      name: 'Transcendent Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Gunnery',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/7/70/Trophy-Transcendent_Gunner.png'
    },
    'Navigator': {
      name: 'Transcendent Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Navigation',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/f/f9/Trophy-Transcendent_Navigator.png'
    },
    'Rigger': {
      name: 'Transcendent Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Rigging',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/6/6d/Trophy-Transcendent_Rigger.png'
    },
    'Sailor': {
      name: 'Transcendent Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Sailing',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/1/1c/Trophy-Transcendent_Sailor.png'
    },
    'Swordfighter': {
      name: 'Transcendent Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Sword Fighting',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/c/c8/Trophy-Transcendent_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Transcendent Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Treasure Hauling',
      imageUrl: 'https://yppedia.puzzlepirates.com/images/f/f4/Trophy-Transcendent_Treasure_Hauler.png'
    }
  }
};

// Incredible Trophies (Diamond Shields)  
export const INCREDIBLE_TROPHIES: Record<string, TrophyInfo> = {
  'Battle Navigator': {
    name: 'Incredible Battle Navigator',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Battle Navigation',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/1/11/Trophy-Incredible_Battle_Navigator.png'
  },
  'Bilger': {
    name: 'Incredible Bilger',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Bilging',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/f/f1/Trophy-Incredible_Bilger.png'
  },
  'Carpenter': {
    name: 'Incredible Carpenter',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Carpentry',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/a/a5/Trophy-Incredible_Carpenter.png'
  },
  'Gunner': {
    name: 'Incredible Gunner',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Gunnery',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/b/b8/Trophy-Incredible_Gunner.png'
  },
  'Navigator': {
    name: 'Incredible Navigator',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Navigation',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/8/84/Trophy-Incredible_Navigator.png'
  },
  'Rigger': {
    name: 'Incredible Rigger',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Rigging',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/c/ca/Trophy-Incredible_Rigger.png'
  },
  'Sailor': {
    name: 'Incredible Sailor',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Sailing',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/0/02/Trophy-Incredible_Sailor.png'
  },
  'Swordfighter': {
    name: 'Incredible Swordfighter',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Sword Fighting',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/6/63/Trophy-Incredible_Swordfighter.png'
  },
  'Treasure Hauler': {
    name: 'Incredible Treasure Hauler',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Treasure Hauling',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/a/a1/Trophy-Incredible_Treasure_Hauler.png'
  },
  'Forager': {
    name: 'Incredible Forager',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Foraging',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/d/da/Trophy-Incredible_Forager.png'
  },
  'Weaver': {
    name: 'Incredible Weaver',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Weaving',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/9/97/Trophy-Incredible_Weaver.png'
  }
};

// Special Achievement Trophies from your zip file data
export const SPECIAL_ACHIEVEMENT_TROPHIES: Record<string, TrophyInfo> = {
  'Atlantean Explorer': {
    name: 'Atlantean Explorer',
    type: 'Sea Monster Hunts, Atlantis, firsts',
    requirements: 'First journey to Atlantis.',
    imageUrl: '/attached_assets/Trophy-Atlantean_Explorer.png'
  },
  'Cursed Forager': {
    name: 'Cursed Forager',
    type: 'Cursed Isles foraging',
    requirements: '500 kg of chests foraged.',
    imageUrl: '/attached_assets/Trophy-Cursed_Forager.png'
  },
  'Frenetic Forager': {
    name: 'Frenetic Forager',
    type: 'Cursed Isles foraging',
    requirements: 'Scoring a Frenetic at foraging.',
    imageUrl: '/attached_assets/Trophy-Frenetic_Forager.png'
  },
  'Driftwood': {
    name: 'Driftwood',
    type: 'Sinking',
    requirements: 'First sink.',
    imageUrl: '/attached_assets/Trophy-Driftwood.png'
  },
  'Battered Hat': {
    name: 'Battered Hat',
    type: 'Blockade',
    requirements: 'Do sailing, rigging, carpentry, patching, and bilging for at least 15 minutes on four stations and at least 10 minutes on the fifth within one blockade. Ship must be on the board and able to influence buoys.',
    imageUrl: '/attached_assets/Trophy-Battered_Hat.png'
  },
  'Weathered Helm': {
    name: 'Weathered Helm',
    type: 'Blockade',
    requirements: 'Be at the helm for 50% of a blockade round, whether on the sea battle board or doing other duties while at the helm. Ship must be on the board and able to influence buoys.',
    imageUrl: '/attached_assets/Trophy-Weathered_Helm.png'
  },
  'Flag Bearer': {
    name: 'Flag Bearer',
    type: 'Blockade',
    requirements: 'Influence 100 blockade buoys. Any combination of turns and buoys counts.',
    imageUrl: '/attached_assets/Trophy-Flag_Bearer.png'
  },
  'Color Guard': {
    name: 'Color Guard',
    type: 'Blockade',
    requirements: 'Influence 500 blockade buoys.',
    imageUrl: '/attached_assets/Trophy-Color_Guard.png'
  },
  'Old Glory': {
    name: 'Old Glory',
    type: 'Blockade',
    requirements: 'Influence 1,000 blockade buoys.',
    imageUrl: '/attached_assets/Trophy-Old_Glory.png'
  },
  'Victory Banner': {
    name: 'Victory Banner',
    type: 'Blockade',
    requirements: 'Influence 5,000 blockade buoys.',
    imageUrl: '/attached_assets/Trophy-Victory_Banner.png'
  },
  'Iron Coils': {
    name: 'Iron Coils',
    type: 'Blockade performance',
    requirements: 'Excellent Rigging on every duty report while on station for the vast majority of a non event blockade.',
    imageUrl: '/attached_assets/Trophy-Iron_Coils.png'
  },
  'Steel Coils': {
    name: 'Steel Coils',
    type: 'Blockade performance',
    requirements: 'Incredible Rigging on every duty report while on station for the vast majority of a non event blockade.',
    imageUrl: '/attached_assets/Trophy-Steel_Coils.png'
  },
  'Greedy Poker': {
    name: 'Greedy Poker',
    type: 'Poker',
    requirements: 'Win a significant poker tournament or achieve remarkable poker success.',
    imageUrl: 'https://yppedia.puzzlepirates.com/images/7/74/Trophy-Greedy_Poker.png'
  }
};

// Combined trophy lookup function
export function getTrophyInfo(trophyName: string): TrophyInfo | null {
  // Check Ultimate trophies
  for (const skill in ULTIMATE_TROPHIES) {
    if (ULTIMATE_TROPHIES[skill].name === trophyName) {
      return ULTIMATE_TROPHIES[skill];
    }
  }

  // Check Experience trophies
  for (const level in EXPERIENCE_TROPHIES) {
    for (const skill in EXPERIENCE_TROPHIES[level]) {
      if (EXPERIENCE_TROPHIES[level][skill].name === trophyName) {
        return EXPERIENCE_TROPHIES[level][skill];
      }
    }
  }

  // Check Incredible trophies
  for (const skill in INCREDIBLE_TROPHIES) {
    if (INCREDIBLE_TROPHIES[skill].name === trophyName) {
      return INCREDIBLE_TROPHIES[skill];
    }
  }

  // Check Special Achievement trophies
  if (SPECIAL_ACHIEVEMENT_TROPHIES[trophyName]) {
    return SPECIAL_ACHIEVEMENT_TROPHIES[trophyName];
  }

  return null;
}