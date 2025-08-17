
const https = require('https');
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Create directories if they don't exist
const trophyDir = path.join(__dirname, '..', 'public', 'trophy-images');
if (!fs.existsSync(trophyDir)) {
  fs.mkdirSync(trophyDir, { recursive: true });
}

// Function to download an image
function downloadImage(url, filename) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(path.join(trophyDir, filename));
    
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`Downloaded: ${filename}`);
          resolve(filename);
        });
      } else {
        console.log(`Failed to download ${url}: ${response.statusCode}`);
        reject(new Error(`HTTP ${response.statusCode}`));
      }
    }).on('error', (err) => {
      fs.unlink(path.join(trophyDir, filename), () => {}); // Delete incomplete file
      reject(err);
    });
  });
}

// Function to fetch and parse the trophy page
async function fetchTrophyPage() {
  return new Promise((resolve, reject) => {
    https.get('https://yppedia.puzzlepirates.com/Trophy', (response) => {
      let data = '';
      
      response.on('data', (chunk) => {
        data += chunk;
      });
      
      response.on('end', () => {
        resolve(data);
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

// Main function
async function downloadAllTrophies() {
  try {
    console.log('Fetching trophy page...');
    const html = await fetchTrophyPage();
    
    console.log('Parsing HTML...');
    const dom = new JSDOM(html);
    const document = dom.window.document;
    
    // Find all trophy images - look for images in the trophy page
    const images = document.querySelectorAll('img');
    const trophyImages = [];
    const trophyMapping = {};
    
    images.forEach((img) => {
      const src = img.src || img.getAttribute('src');
      const alt = img.alt || img.getAttribute('alt');
      const title = img.title || img.getAttribute('title');
      
      // Filter for trophy images
      if (src && (
        src.includes('Trophy-') || 
        src.includes('/trophy/') ||
        (alt && alt.toLowerCase().includes('trophy')) ||
        (title && title.toLowerCase().includes('trophy'))
      )) {
        // Convert relative URLs to absolute
        let fullUrl = src;
        if (src.startsWith('/')) {
          fullUrl = 'https://yppedia.puzzlepirates.com' + src;
        } else if (src.startsWith('//')) {
          fullUrl = 'https:' + src;
        }
        
        // Extract trophy name from alt text or filename
        let trophyName = alt || title || '';
        if (!trophyName) {
          // Extract from filename
          const filename = src.split('/').pop();
          trophyName = filename.replace('Trophy-', '').replace('.png', '').replace(/_/g, ' ');
        }
        
        // Clean up the trophy name
        trophyName = trophyName.replace('Trophy ', '').trim();
        
        // Generate safe filename
        const safeFilename = src.split('/').pop() || `trophy_${trophyImages.length + 1}.png`;
        
        trophyImages.push({
          url: fullUrl,
          filename: safeFilename,
          name: trophyName,
          originalSrc: src
        });
        
        // Store mapping
        trophyMapping[trophyName] = {
          filename: safeFilename,
          url: fullUrl,
          originalSrc: src
        };
      }
    });
    
    console.log(`Found ${trophyImages.length} trophy images`);
    
    // Download all images
    const downloadPromises = trophyImages.map((trophy, index) => {
      return new Promise(async (resolve) => {
        try {
          // Add a small delay to avoid overwhelming the server
          await new Promise(r => setTimeout(r, index * 100));
          await downloadImage(trophy.url, trophy.filename);
          resolve({ success: true, trophy });
        } catch (error) {
          console.error(`Failed to download ${trophy.name}:`, error.message);
          resolve({ success: false, trophy, error: error.message });
        }
      });
    });
    
    const results = await Promise.all(downloadPromises);
    
    // Generate mapping file
    const mappingFile = path.join(trophyDir, 'trophy-mapping.json');
    fs.writeFileSync(mappingFile, JSON.stringify(trophyMapping, null, 2));
    
    // Generate summary
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);
    
    console.log('\n=== DOWNLOAD SUMMARY ===');
    console.log(`Total found: ${trophyImages.length}`);
    console.log(`Successfully downloaded: ${successful.length}`);
    console.log(`Failed: ${failed.length}`);
    
    if (failed.length > 0) {
      console.log('\nFailed downloads:');
      failed.forEach(f => {
        console.log(`- ${f.trophy.name}: ${f.error}`);
      });
    }
    
    console.log(`\nImages saved to: ${trophyDir}`);
    console.log(`Mapping saved to: ${mappingFile}`);
    
    // Also save a list of all trophy names for easy reference
    const trophyNames = successful.map(r => r.trophy.name).sort();
    const namesFile = path.join(trophyDir, 'trophy-names.json');
    fs.writeFileSync(namesFile, JSON.stringify(trophyNames, null, 2));
    console.log(`Trophy names list saved to: ${namesFile}`);
    
  } catch (error) {
    console.error('Error downloading trophies:', error);
  }
}

// Run the script
downloadAllTrophies();
