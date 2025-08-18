// Comprehensive trophy data combining local images with YPPedia URLs and detailed requirements
export interface TrophyInfo {
  name: string;
  type: string;
  requirements: string;
  imageUrl: string;
}

// Utility function to get trophy image path - using uploaded trophy images
export function getTrophyImagePath(trophyName: string): string {
  // Convert trophy name to expected filename format for your uploads
  const fileName = `Trophy-${trophyName.replace(/\s+/g, '_')}.png`;

  // Use the Trophy Images folder where all trophy images are stored
  return `/attached_assets/Trophy Images/${fileName}`;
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

// Ultimate Trophies (Golden Cups) - using uploaded local images
export const ULTIMATE_TROPHIES: Record<string, TrophyInfo> = {
  'Battle Navigator': {
    name: 'Ultimate Battle Navigator',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Battle Navigation',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Battle_Navigator.png'
  },
  'Bilger': {
    name: 'Ultimate Bilger',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Bilging',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Bilger.png'
  },
  'Carpenter': {
    name: 'Ultimate Carpenter',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Carpentry',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Carpenter.png'
  },
  'Gunner': {
    name: 'Ultimate Gunner',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Gunnery',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Gunner.png'
  },
  'Navigator': {
    name: 'Ultimate Navigator',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Navigation',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Navigator.png'
  },
  'Rigger': {
    name: 'Ultimate Rigger',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Rigging',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Rigger.png'
  },
  'Sailor': {
    name: 'Ultimate Sailor',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Sailing',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Sailor.png'
  },
  'Swordfighter': {
    name: 'Ultimate Swordfighter',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Sword Fighting',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Swordfighter.png'
  },
  'Treasure Hauler': {
    name: 'Ultimate Treasure Hauler',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Treasure Hauling',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Treasure_Hauler.png'
  },
  'Forager': {
    name: 'Ultimate Forager',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Foraging',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Forager.png'
  },
  'Weaver': {
    name: 'Ultimate Weaver',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Weaving',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Weaver.png'
  },
  'Rumble': {
    name: 'Ultimate Rumbler',
    type: 'Ultimate Achievement', 
    requirements: 'Achieve the highest level of mastery in Rumble',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Rumbler.png'
  },
  'Patcher': {
    name: 'Ultimate Patcher',
    type: 'Ultimate Achievement',
    requirements: 'Achieve the highest level of mastery in Patching',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Ultimate_Patcher.png'
  }
};

// Experience Trophies (Medal-Style Ribbons) by skill and level
export const EXPERIENCE_TROPHIES: Record<string, Record<string, TrophyInfo>> = {
  'Broad': {
    'Battle Navigator': {
      name: 'Broad Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Battle Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Broad Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Bilging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Bilger.png'
    },
    'Carpenter': {
      name: 'Broad Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Carpentry',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Carpenter.png'
    },
    'Gunner': {
      name: 'Broad Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Gunnery',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Gunner.png'
    },
    'Navigator': {
      name: 'Broad Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Navigator.png'
    },
    'Rigger': {
      name: 'Broad Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Rigging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Rigger.png'
    },
    'Sailor': {
      name: 'Broad Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Sailing',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Sailor.png'
    },
    'Swordfighter': {
      name: 'Broad Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Sword Fighting',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Broad Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Treasure Hauling',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Broad Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Foraging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Forager.png'
    },
    'Weaver': {
      name: 'Broad Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Weaving',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Weaver.png'
    },
    'Poker Player': {
      name: 'Broad Poker Player',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Poker',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Poker_Player.png'
    },
    'Rumble': {
      name: 'Broad Rumbler',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Rumble',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Rumbler.png'
    },
    'Patcher': {
      name: 'Broad Patcher',
      type: 'Experience Achievement',
      requirements: 'Achieve Broad experience level in Patching',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Broad_Patcher.png'
    }
  },
  // Expert level trophies
  'Expert': {
    'Battle Navigator': {
      name: 'Expert Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Battle Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Expert Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Bilging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Bilger.png'
    },
    'Carpenter': {
      name: 'Expert Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Carpentry',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Carpenter.png'
    },
    'Gunner': {
      name: 'Expert Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Gunnery',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Gunner.png'
    },
    'Navigator': {
      name: 'Expert Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Navigator.png'
    },
    'Rigger': {
      name: 'Expert Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Rigging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Rigger.png'
    },
    'Sailor': {
      name: 'Expert Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Sailing',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Sailor.png'
    },
    'Swordfighter': {
      name: 'Expert Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Sword Fighting',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Expert Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Treasure Hauling',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Expert Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Foraging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Forager.png'
    },
    'Weaver': {
      name: 'Expert Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Weaving',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Weaver.png'
    },
    'Poker Player': {
      name: 'Expert Poker Player',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Poker',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Poker_Player.png'
    },
    'Rumble': {
      name: 'Expert Rumbler',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Rumble',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Rumbler.png'
    },
    'Patcher': {
      name: 'Expert Patcher',
      type: 'Experience Achievement',
      requirements: 'Achieve Expert experience level in Patching',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Expert_Patcher.png'
    }
  },
  // Add Sublime level experience trophies
  'Sublime': {
    'Battle Navigator': {
      name: 'Sublime Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Battle Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Sublime Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Bilging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Bilger.png'
    },
    'Carpenter': {
      name: 'Sublime Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Carpentry',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Carpenter.png'
    },
    'Gunner': {
      name: 'Sublime Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Gunnery',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Gunner.png'
    },
    'Navigator': {
      name: 'Sublime Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Navigator.png'
    },
    'Rigger': {
      name: 'Sublime Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Rigging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Rigger.png'
    },
    'Sailor': {
      name: 'Sublime Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Sailing',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Sailor.png'
    },
    'Swordfighter': {
      name: 'Sublime Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Sword Fighting',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Sublime Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Treasure Hauling',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Sublime Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Foraging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Forager.png'
    },
    'Weaver': {
      name: 'Sublime Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Weaving',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Weaver.png'
    },
    'Poker Player': {
      name: 'Sublime Poker Player',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Poker',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Poker_Player.png'
    },
    'Rumble': {
      name: 'Sublime Rumbler',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Rumble',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Rumbler.png'
    },
    'Patcher': {
      name: 'Sublime Patcher',
      type: 'Experience Achievement',
      requirements: 'Achieve Sublime experience level in Patching',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Sublime_Patcher.png'
    }
  },
  // Add Revered level experience trophies
  'Revered': {
    'Battle Navigator': {
      name: 'Revered Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Battle Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Revered Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Bilging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Bilger.png'
    },
    'Carpenter': {
      name: 'Revered Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Carpentry',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Carpenter.png'
    },
    'Gunner': {
      name: 'Revered Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Gunnery',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Gunner.png'
    },
    'Navigator': {
      name: 'Revered Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Navigator.png'
    },
    'Rigger': {
      name: 'Revered Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Rigging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Rigger.png'
    },
    'Sailor': {
      name: 'Revered Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Sailing',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Sailor.png'
    },
    'Swordfighter': {
      name: 'Revered Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Sword Fighting',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Revered Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Treasure Hauling',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Revered Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Foraging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Forager.png'
    },
    'Weaver': {
      name: 'Revered Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Weaving',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Weaver.png'
    },
    'Poker Player': {
      name: 'Revered Poker Player',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Poker',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Poker_Player.png'
    },
    'Rumble': {
      name: 'Revered Rumbler',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Rumble',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Rumbler.png'
    },
    'Patcher': {
      name: 'Revered Patcher',
      type: 'Experience Achievement',
      requirements: 'Achieve Revered experience level in Patching',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Revered_Patcher.png'
    }
  },
  // Add Exalted level experience trophies
  'Exalted': {
    'Battle Navigator': {
      name: 'Exalted Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Battle Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Exalted Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Bilging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Bilger.png'
    },
    'Carpenter': {
      name: 'Exalted Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Carpentry',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Carpenter.png'
    },
    'Gunner': {
      name: 'Exalted Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Gunnery',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Gunner.png'
    },
    'Navigator': {
      name: 'Exalted Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Navigator.png'
    },
    'Rigger': {
      name: 'Exalted Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Rigging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Rigger.png'
    },
    'Sailor': {
      name: 'Exalted Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Sailing',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Sailor.png'
    },
    'Swordfighter': {
      name: 'Exalted Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Sword Fighting',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Exalted Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Treasure Hauling',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Exalted Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Foraging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Forager.png'
    },
    'Weaver': {
      name: 'Exalted Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Weaving',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Weaver.png'
    },
    'Poker Player': {
      name: 'Exalted Poker Player',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Poker',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Poker_Player.png'
    },
    'Rumble': {
      name: 'Exalted Rumbler',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Rumble',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Rumbler.png'
    },
    'Patcher': {
      name: 'Exalted Patcher',
      type: 'Experience Achievement',
      requirements: 'Achieve Exalted experience level in Patching',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Exalted_Patcher.png'
    }
  },
  // Add Transcendent level experience trophies
  'Transcendent': {
    'Battle Navigator': {
      name: 'Transcendent Battle Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Battle Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Battle_Navigator.png'
    },
    'Bilger': {
      name: 'Transcendent Bilger',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Bilging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Bilger.png'
    },
    'Carpenter': {
      name: 'Transcendent Carpenter',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Carpentry',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Carpenter.png'
    },
    'Gunner': {
      name: 'Transcendent Gunner',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Gunnery',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Gunner.png'
    },
    'Navigator': {
      name: 'Transcendent Navigator',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Navigation',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Navigator.png'
    },
    'Rigger': {
      name: 'Transcendent Rigger',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Rigging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Rigger.png'
    },
    'Sailor': {
      name: 'Transcendent Sailor',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Sailing',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Sailor.png'
    },
    'Swordfighter': {
      name: 'Transcendent Swordfighter',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Sword Fighting',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Swordfighter.png'
    },
    'Treasure Hauler': {
      name: 'Transcendent Treasure Hauler',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Treasure Hauling',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Treasure_Hauler.png'
    },
    'Forager': {
      name: 'Transcendent Forager',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Foraging',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Forager.png'
    },
    'Weaver': {
      name: 'Transcendent Weaver',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Weaving',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Weaver.png'
    },
    'Poker Player': {
      name: 'Transcendent Poker Player',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Poker',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Poker_Player.png'
    },
    'Rumble': {
      name: 'Transcendent Rumbler',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Rumble',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Rumbler.png'
    },
    'Patcher': {
      name: 'Transcendent Patcher',
      type: 'Experience Achievement',
      requirements: 'Achieve Transcendent experience level in Patching',
      imageUrl: '/attached_assets/Trophy Images/Trophy-Transcendent_Patcher.png'
    }
  }
};

// Incredible Trophies (Diamond Shields)  
export const INCREDIBLE_TROPHIES: Record<string, TrophyInfo> = {
  'Battle Navigator': {
    name: 'Incredible Battle Navigator',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Battle Navigation',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Battle_Navigator.png'
  },
  'Bilger': {
    name: 'Incredible Bilger',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Bilging',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Bilger.png'
  },
  'Carpenter': {
    name: 'Incredible Carpenter',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Carpentry',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Carpenter.png'
  },
  'Gunner': {
    name: 'Incredible Gunner',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Gunnery',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Gunner.png'
  },
  'Navigator': {
    name: 'Incredible Navigator',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Navigation',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Navigator.png'
  },
  'Rigger': {
    name: 'Incredible Rigger',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Rigging',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Rigger.png'
  },
  'Sailor': {
    name: 'Incredible Sailor',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Sailing',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Sailor.png'
  },
  'Swordfighter': {
    name: 'Incredible Swordfighter',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Sword Fighting',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Swordfighter.png'
  },
  'Treasure Hauler': {
    name: 'Incredible Treasure Hauler',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Treasure Hauling',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Treasure_Hauler.png'
  },
  'Forager': {
    name: 'Incredible Forager',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Foraging',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Forager.png'
  },
  'Weaver': {
    name: 'Incredible Weaver',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Weaving',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Weaver.png'
  },
  'Rumble': {
    name: 'Incredible Rumbler',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Rumble',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Rumbler.png'
  },
  'Patcher': {
    name: 'Incredible Patcher',
    type: 'Incredible Achievement',
    requirements: 'Achieve Incredible performance in Patching',
    imageUrl: '/attached_assets/Trophy Images/Trophy-Incredible_Patcher.png'
  }
};

// Skills that don't have Incredible trophies available
export const SKILLS_WITHOUT_INCREDIBLE_TROPHIES = [
  'Swordfighter', // No Incredible Swordfighter trophy exists
  'Rumble', // No Incredible Rumbler trophy exists
  'Battle Navigator' // No Incredible Battle Navigator trophy exists
];

// Tokening trophy hierarchy (higher number = better trophy)
export const TOKENING_TROPHY_HIERARCHY: Record<string, Record<string, number>> = {
  'Bilging': {
    "Oaken Token of Bilge": 1,
    "Seal of Bilge": 2,
    "Pillars of Bilge": 3,
    "Token of Water": 4,
    "Water Marble": 5,
    "Towers of Water": 6,
    "Token of the Pump": 7,
    "Seal of the Pump": 8,
    "Spires of the Pump": 9
  },
  'Carpentry': {
    "Oaken Token of Carpentry": 1,
    "Seal of Carpentry": 2,
    "Pillars of Carpentry": 3,
    "Token of Wood": 4,
    "Wooden Stair": 5,
    "Towers of Wood": 6,
    "Token of the Hammer": 7,
    "Seal of the Hammer": 8,
    "Spires of the Hammer": 9
  },
  'Patching': {
    "Oaken Token of Patching": 1,
    "Seal of Patching": 2,
    "Pillars of Patching": 3,
    "Token of Thread": 4,
    "Thread Ball": 5,
    "Towers of Thread": 6,
    "Token of the Spool": 7,
    "Seal of the Spool": 8,
    "Spires of the Spool": 9
  },
  'Rigging': {
    "Oaken Token of Rigging": 1,
    "Seal of Rigging": 2,
    "Pillars of Rigging": 3,
    "Token of Rope": 4,
    "Rope Knot": 5,
    "Towers of Rope": 6,
    "Token of the Sheets": 7,
    "Seal of the Sheets": 8,
    "Spires of the Sheets": 9
  },
  'Sailing': {
    "Oaken Token of Sails": 1,
    "Seal of Sails": 2,
    "Pillars of Sails": 3,
    "Token of Wind": 4,
    "Wind Marble": 5,
    "Towers of Wind": 6,
    "Token of the Tackle": 7,
    "Seal of the Tackle": 8,
    "Spires of the Tackle": 9
  }
};

// Special Achievement Trophies - ready for local images
export const SPECIAL_ACHIEVEMENT_TROPHIES: Record<string, TrophyInfo> = {
  'Atlantean Explorer': {
    name: 'Atlantean Explorer',
    type: 'Sea Monster Hunts, Atlantis, firsts',
    requirements: 'First journey to Atlantis.',
    imageUrl: getTrophyImagePath('Atlantean Explorer')
  },
  'Cursed Forager': {
    name: 'Cursed Forager',
    type: 'Cursed Isles foraging',
    requirements: '500 kg of chests foraged.',
    imageUrl: getTrophyImagePath('Cursed Forager')
  },
  'Frenetic Forager': {
    name: 'Frenetic Forager',
    type: 'Cursed Isles foraging',
    requirements: 'Scoring a Frenetic at foraging.',
    imageUrl: getTrophyImagePath('Frenetic Forager')
  },
  'Driftwood': {
    name: 'Driftwood',
    type: 'Sinking',
    requirements: 'First sink.',
    imageUrl: getTrophyImagePath('Driftwood')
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
    imageUrl: getTrophyImagePath('Greedy Poker')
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