// Generiše QR kod (PNG za štampu + SVG) za javni URL ankete iz assets/config.js.
// Upotreba: npm run qr            (koristi PUBLIC_URL iz config.js)
//           npm run qr -- <url>   (eksplicitni URL)
import { readFileSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';

const root = new URL('../', import.meta.url);
const sandbox = { window: {} };
runInNewContext(readFileSync(new URL('assets/config.js', root), 'utf8'), sandbox);

const url = process.argv[2] || sandbox.window.EXCUBIA_CONFIG.PUBLIC_URL;
if (!/^https:\/\//.test(url) || /localhost|127\.0\.0\.1/.test(url)) {
  console.error(`Neispravan javni URL: ${url}`);
  process.exit(1);
}

const opts = { errorCorrectionLevel: 'H', margin: 4, color: { dark: '#000000', light: '#ffffff' } };
mkdirSync(new URL('qr/', root), { recursive: true });

await QRCode.toFile(fileURLToPath(new URL('qr/excubia-anketa-qr.png', root)), url, { ...opts, width: 2048 });
await writeFile(new URL('qr/excubia-anketa-qr.svg', root), await QRCode.toString(url, { ...opts, type: 'svg' }));
console.log(`QR kod generisan za ${url}\n  qr/excubia-anketa-qr.png (2048×2048)\n  qr/excubia-anketa-qr.svg`);
