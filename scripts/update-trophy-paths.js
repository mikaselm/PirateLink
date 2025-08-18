// Script to update all trophy imageUrl entries to use getTrophyImagePath()
// This will prepare the system for when user uploads their trophy images

const fs = require('fs');
const path = require('path');

const trophyDataPath = path.join(__dirname, '../client/src/data/trophyData.ts');
let content = fs.readFileSync(trophyDataPath, 'utf8');

// Replace all hardcoded URLs with getTrophyImagePath calls
content = content.replace(/imageUrl: 'https:\/\/yppedia\.puzzlepirates\.com\/images\/[^']+'/g, (match) => {
  // Extract trophy name from the surrounding context
  const lines = content.split('\n');
  const lineIndex = content.substring(0, content.indexOf(match)).split('\n').length - 1;
  
  // Look for the trophy name in the previous lines
  for (let i = lineIndex; i >= Math.max(0, lineIndex - 10); i--) {
    const line = lines[i];
    if (line.includes('name:')) {
      const nameMatch = line.match(/name: '([^']+)'/);
      if (nameMatch) {
        const trophyName = nameMatch[1];
        return `imageUrl: getTrophyImagePath('${trophyName}')`;
      }
    }
  }
  
  return match; // fallback if we can't find the name
});

// Also replace any remaining /attached_assets/ paths
content = content.replace(/imageUrl: '\/attached_assets\/Trophy-([^']+)'/g, (match, fileName) => {
  const trophyName = fileName.replace('.png', '').replace(/_/g, ' ');
  return `imageUrl: getTrophyImagePath('${trophyName}')`;
});

fs.writeFileSync(trophyDataPath, content);
console.log('Trophy data updated to use getTrophyImagePath for all trophies');