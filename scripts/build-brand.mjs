// Generates every brand asset (SVG + PNG) into brand/. Usage: node scripts/build-brand.mjs
// PNG export needs Chrome or Chromium. Set CHROME_PATH if it is not found automatically.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'brand');
const png = join(out, 'export');
mkdirSync(png, { recursive: true });

const C = { bg: '#0b0d12', bg2: '#11141b', blurple: '#5865f2', violet: '#8b5cf6', mint: '#3ee6b0', text: '#f2f3f5', mute: '#8b93a7' };
const SANS = "'Segoe UI Variable Display','Segoe UI','Inter','Helvetica Neue',Arial,sans-serif";
const MONO = "'Cascadia Code','Cascadia Mono',Consolas,'SF Mono','DejaVu Sans Mono',monospace";

const defs = (id = '') => `
<linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.blurple}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient>
<linearGradient id="s${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="t${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.blurple}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient>
<filter id="glow${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>`;

// The mark lives in a 256x256 box: a guild shield holding an operator prompt (> and a cursor).
const mark = (id = '') => `
<path d="M128 14 228 50v78c0 58-42 98-100 116C70 226 28 186 28 128V50z" fill="url(#g${id})"/>
<path d="M128 14 228 50v78c0 58-42 98-100 116C70 226 28 186 28 128V50z" fill="url(#s${id})"/>
<path d="M128 30 212 60v68c0 49-35 83-84 99-49-16-84-50-84-99V60z" fill="${C.bg}" fill-opacity=".34"/>
<path d="m88 98 38 30-38 30" fill="none" stroke="#fff" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="138" y="148" width="46" height="17" rx="8.5" fill="${C.mint}"/>`;

const place = (x, y, size, id = '', extra = '') =>
  `<g transform="translate(${x} ${y}) scale(${size / 256})"${extra}>${mark(id)}</g>`;

const backdrop = (w, h, id = 'b') => `
<defs>${defs(id)}
<radialGradient id="r1${id}" cx=".12" cy=".05" r=".75"><stop offset="0" stop-color="${C.blurple}" stop-opacity=".30"/><stop offset="1" stop-color="${C.blurple}" stop-opacity="0"/></radialGradient>
<radialGradient id="r2${id}" cx=".95" cy="1.05" r=".7"><stop offset="0" stop-color="${C.violet}" stop-opacity=".26"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
<pattern id="d${id}" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="#fff" fill-opacity=".07"/></pattern>
</defs>
<rect width="${w}" height="${h}" fill="${C.bg}"/>
<rect width="${w}" height="${h}" fill="url(#d${id})"/>
<rect width="${w}" height="${h}" fill="url(#r1${id})"/>
<rect width="${w}" height="${h}" fill="url(#r2${id})"/>`;

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;

const wordmark = (x, y, size, id) => `
<text x="${x}" y="${y}" font-family="${SANS}" font-weight="800" font-size="${size}" letter-spacing="${-size * 0.025}" fill="${C.text}">Guild<tspan fill="url(#t${id})">OP</tspan></text>`;

const assets = [];
const add = (name, w, h, body, opts = {}) => assets.push({ name, w, h, body, ...opts });

// Mark, transparent
add('mark', 512, 512, `<defs>${defs('m')}</defs>${place(0, 0, 512, 'm')}`, { transparent: true, scales: [1, 2] });

// Favicon (SVG only)
add('favicon', 64, 64, `<defs>${defs('f')}</defs>${place(0, 0, 64, 'f')}`, { transparent: true, scales: [] });

// Horizontal logo, transparent, white text (for dark backgrounds)
add('logo-horizontal', 1100, 300, `<defs>${defs('l')}</defs>${place(10, 30, 240, 'l')}${wordmark(284, 190, 170, 'l')}`, { transparent: true, scales: [1, 2] });

// Discord application icon + bot avatar: full-bleed square, mark inside the circular safe zone
add('avatar', 1024, 1024, `${backdrop(1024, 1024, 'a')}
<g filter="url(#glowa)" opacity=".55">${place(212, 200, 600, 'a')}</g>
${place(212, 200, 600, 'a')}`, { scales: [1] });

// Discord bot profile banner (17:6)
add('banner', 1360, 480, `${backdrop(1360, 480, 'n')}
<g opacity=".06">${place(940, -40, 560, 'n')}</g>
${place(96, 112, 256, 'n')}
${wordmark(388, 262, 150, 'n')}
<text x="394" y="326" font-family="${MONO}" font-size="30" fill="${C.mute}"><tspan fill="${C.mint}">$</tspan> your guild. your bot. your site.</text>`, { scales: [1, 2] });

// README hero
add('hero', 1920, 640, `${backdrop(1920, 640, 'h')}
<g opacity=".05">${place(1380, -60, 700, 'h')}</g>
${place(180, 160, 320, 'h')}
${wordmark(560, 350, 190, 'h')}
<text x="568" y="430" font-family="${MONO}" font-size="40" fill="${C.mute}"><tspan fill="${C.mint}">$</tspan> the open-source home for your Discord guild</text>`, { scales: [1] });

// Social preview (GitHub / Open Graph)
add('social', 1280, 640, `${backdrop(1280, 640, 'o')}
<g opacity=".05">${place(900, -80, 700, 'o')}</g>
${place(110, 150, 230, 'o')}
${wordmark(380, 295, 150, 'o')}
<text x="388" y="365" font-family="${MONO}" font-size="30" fill="${C.mute}"><tspan fill="${C.mint}">$</tspan> bot + website + forum + blog. one guild.</text>`, { scales: [1] });

// Org / profile square (no glow, flat)
add('icon-square', 512, 512, `${backdrop(512, 512, 'q')}${place(96, 90, 320, 'q')}`, { scales: [1] });

const findChrome = () => {
  const c = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return c.find((p) => p && existsSync(p));
};
const chrome = findChrome();
if (!chrome) console.warn('Chrome not found: SVGs written, PNG export skipped. Set CHROME_PATH.');

for (const a of assets) {
  const file = join(out, `${a.name}.svg`);
  writeFileSync(file, svg(a.w, a.h, a.body));
  if (!chrome) continue;
  for (const s of a.scales ?? [1]) {
    const dest = join(png, `${a.name}${s === 1 ? '' : `@${s}x`}.png`);
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-sandbox',
      `--force-device-scale-factor=${s}`, `--window-size=${a.w},${a.h}`,
      ...(a.transparent ? ['--default-background-color=00000000'] : []),
      `--screenshot=${dest}`, pathToFileURL(file).href], { stdio: 'ignore' });
    console.log('wrote', dest);
  }
}
