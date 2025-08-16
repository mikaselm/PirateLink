// Minimal starter data - can be expanded later with real game data
export const islands = [
  "Albatross Island",
  "Ambush Island", 
  "Deadlight Dunes",
  "Mirage Island"
];

export const graph = {
  "Albatross Island": ["Ambush Island", "Mirage Island"],
  "Ambush Island": ["Albatross Island", "Deadlight Dunes"],
  "Deadlight Dunes": ["Ambush Island"],
  "Mirage Island": ["Albatross Island"]
};