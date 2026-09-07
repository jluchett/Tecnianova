import sharp from 'sharp';
import { readFileSync } from 'node:fs';

const ogSvg = readFileSync('./og-image.svg', 'utf8');
await sharp(Buffer.from(ogSvg)).png().toFile('../../frontend/public/og-image.png');

const logoSvg = readFileSync('./logo.svg', 'utf8');
await sharp(Buffer.from(logoSvg)).png().toFile('../../frontend/public/logo.png');

console.log('OK: og-image.png + logo.png');
