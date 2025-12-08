const fs = require('fs');
const path = require('path');

const krPath = path.join(process.cwd(), 'assets', 'South Korea Map.svg');
const usPath = path.join(process.cwd(), 'assets', 'United States Map.svg');

function getBounds(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    // Extract d attributes
    const dRegex = /d="([^"]+)"/g;
    let match;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    let count = 0;

    while ((match = dRegex.exec(content)) !== null) {
        const d = match[1];
        // Heuristic: check all numbers. 
        // This is safe for 'm' if we assume the first Move command sets the general area.
        // Actually, let's just grab the FIRST coordinate pair of each path (M x y).
        const startMatch = d.match(/^[Mm]\s*([\d\.-]+)[\s,]+([\d\.-]+)/);
        if (startMatch) {
            const x = parseFloat(startMatch[1]);
            const y = parseFloat(startMatch[2]);
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            count++;
        }
    }
    console.log(`File: ${path.basename(filePath)}`);
    console.log(`Found ${count} paths.`);
    console.log(`Bounds (Approx Start Points): X[${minX.toFixed(1)}, ${maxX.toFixed(1)}], Y[${minY.toFixed(1)}, ${maxY.toFixed(1)}]`);
}

getBounds(krPath);
getBounds(usPath);
