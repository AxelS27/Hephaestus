const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const srcDir = path.resolve(__dirname, '../../Cute_Fantasy_Free/Cute_Fantasy_Free/Tiles');
const outDir = path.resolve(__dirname, 'public/assets/cute-fantasy/Tiles_16x16');

if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const files = fs.readdirSync(srcDir);

async function sliceAll() {
  const tileSummary = [];

  for (const file of files) {
    if (!file.endsWith('.png')) continue;

    const filePath = path.join(srcDir, file);
    const meta = await sharp(filePath).metadata();
    const baseName = path.basename(file, '.png');

    const cols = Math.floor(meta.width / 16);
    const rows = Math.floor(meta.height / 16);

    console.log(`Slicing ${file} (${meta.width}x${meta.height}) -> ${cols} cols x ${rows} rows`);

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const outFileName = `${baseName}_r${r}_c${c}.png`;
        const outFilePath = path.join(outDir, outFileName);

        await sharp(filePath)
          .extract({ left: c * 16, top: r * 16, width: 16, height: 16 })
          .toFile(outFilePath);

        tileSummary.push({
          id: `${baseName}_r${r}_c${c}`,
          name: `${baseName.replace('_', ' ')} (${r},${c})`,
          path: `/assets/cute-fantasy/Tiles_16x16/${outFileName}`,
          isSolid: file.includes('Water') || file.includes('Cliff'),
        });
      }
    }
  }

  fs.writeFileSync(
    path.join(outDir, 'tile_index.json'),
    JSON.stringify(tileSummary, null, 2)
  );

  console.log(`Successfully sliced ${tileSummary.length} individual 16x16 tiles!`);
}

sliceAll().catch(console.error);
