import fs from 'fs';
import path from 'path';
import { PNG } from 'pngjs';

interface PixelMap {
  [key: string]: { x: number; y: number }[];
}

const targetColor = { r: 255, g: 0, b: 0 }; // Example: red color
const inputFolder = './images';
const outputFile = 'pixel_map.json';

function processImage(filePath: string): Promise<PixelMap> {
  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(new PNG())
      .on('parsed', function() {
        const pixelMap: PixelMap = {};
        for (let y = 0; y < this.height; y++) {
          for (let x = 0; x < this.width; x++) {
            const idx = (this.width * y + x) << 2;
            if (
              this.data[idx] === targetColor.r &&
              this.data[idx + 1] === targetColor.g &&
              this.data[idx + 2] === targetColor.b
            ) {
              const key = `${this.data[idx]},${this.data[idx + 1]},${this.data[idx + 2]}`;
              if (!pixelMap[key]) pixelMap[key] = [];
              pixelMap[key].push({ x, y });
            }
          }
        }
        resolve(pixelMap);
      })
      .on('error', reject);
  });
}

async function processFolder() {
  const files = fs.readdirSync(inputFolder);
  const results: { [filename: string]: PixelMap } = {};

  for (const file of files) {
    if (path.extname(file).toLowerCase() === '.png') {
      const filePath = path.join(inputFolder, file);
      results[file] = await processImage(filePath);
    }
  }

  fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
  console.log(`Processed ${Object.keys(results).length} images. Results saved to ${outputFile}`);
}

processFolder().catch(console.error);