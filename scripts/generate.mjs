#!/usr/bin/env node
// Builds every SVG in profile/assets/, in a dark and a light version.
// Run: node scripts/generate.mjs   (GITHUB_TOKEN optional, raises the API rate limit)
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'profile', 'assets');
const MONO = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const SANS = '-apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif';

const THEMES = {
  dark: {
    card: '#04061a', stroke: '#1e3fd8', strokeOp: 0.5, text: '#e6edf3', muted: '#9aa4b2',
    accent: '#7cc4ff', blue: '#2f8fe0', chip: '#0b1a5e', chipOp: 0.55, well: '#0a0a0a', wellStroke: '#30363d',
  },
  light: {
    card: '#ffffff', stroke: '#1e3fd8', strokeOp: 0.25, text: '#0b1a5e', muted: '#57606a',
    accent: '#1e3fd8', blue: '#2f8fe0', chip: '#e8f1fd', chipOp: 1, well: '#f6f8fa', wellStroke: '#d0d7de',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function gh(path) {
  const headers = { 'User-Agent': 'tessh-profile', Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

async function loadData() {
  const [repo, release] = await Promise.all([
    gh('repos/tessh-dev/tessh-server'),
    gh('repos/tessh-dev/tessh-server/releases/latest'),
  ]);
  const date = new Date(release.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  return { stars: repo.stargazers_count, version: release.tag_name, released: date };
}

// ---------- hero: brand-dark in both themes ----------
function hero() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 330" width="880" height="330">
  <defs>
    <linearGradient id="hb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a0a"/><stop offset=".6" stop-color="#04061a"/><stop offset="1" stop-color="#0b1a5e"/></linearGradient>
    <radialGradient id="glow" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#2f8fe0" stop-opacity=".55"/><stop offset="1" stop-color="#2f8fe0" stop-opacity="0"/></radialGradient>
    <pattern id="glyph" width="22" height="20" patternUnits="userSpaceOnUse"><text x="4" y="15" font-family="${MONO}" font-size="13" fill="#7cc4ff" opacity=".35">x</text><text x="15" y="15" font-family="${MONO}" font-size="13" fill="#7cc4ff" opacity=".18">#</text></pattern>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>
    <mask id="m"><rect width="880" height="330" fill="url(#fade)"/></mask>
    <clipPath id="c"><rect width="880" height="330" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#c)">
    <rect width="880" height="330" fill="url(#hb)"/>
    <rect y="170" width="880" height="160" fill="url(#glyph)" mask="url(#m)"/>
    <rect width="880" height="330" fill="url(#glow)"/>
  </g>
  <circle cx="24" cy="22" r="6" fill="#ff5f57"/><circle cx="44" cy="22" r="6" fill="#febc2e"/><circle cx="64" cy="22" r="6" fill="#28c840"/>
  <text x="440" y="27" text-anchor="middle" font-family="${MONO}" font-size="12" fill="#8b949e">studio — tessh</text>
  <g font-family="${MONO}" font-size="15">
    <text x="32" y="76" fill="#e6edf3"><tspan fill="#7cc4ff">~</tspan> <tspan fill="#2f8fe0">$</tspan> ssh studio</text>
    <text x="32" y="104" fill="#8b949e">Touch ID to use “studio” · Device key</text>
    <text x="32" y="130" fill="#8b949e">↳ via bastion.home · ed25519</text>
    <text x="32" y="158" fill="#28c840">✓ connected<tspan fill="#8b949e"> in 182 ms</tspan></text>
    <text x="32" y="192" fill="#e6edf3"><tspan fill="#7cc4ff">studio</tspan> <tspan fill="#2f8fe0">$</tspan></text>
    <rect x="112" y="178" width="9" height="18" fill="#2f8fe0"><animate attributeName="opacity" values="1;1;0;0" dur="1.1s" repeatCount="indefinite"/></rect>
  </g>
  <g transform="translate(600,70)" font-family="${SANS}" font-weight="700">
    <text x="0" y="96" font-size="104" fill="#ffffff">t</text>
    <text x="62" y="92" font-size="80" fill="#9aa4b2">›</text>
    <rect x="120" y="22" width="16" height="78" rx="6" fill="#2f8fe0"/>
  </g>
  <text x="848" y="232" text-anchor="end" font-family="${SANS}" font-size="18" font-weight="600" fill="#e6edf3">Your servers, on every device.</text>
  <text x="848" y="256" text-anchor="end" font-family="${SANS}" font-size="14" fill="#9aa4b2">Readable only by you.</text>
</svg>`;
}

// ---------- feature tiles ----------
function tile(t, icon, title, sub, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 170" width="430" height="170" font-family="${SANS}">
  <rect x=".5" y=".5" width="429" height="169" rx="12" fill="${t.card}" stroke="${t.stroke}" stroke-opacity="${t.strokeOp}"/>
  <g transform="translate(22,22)" fill="none" stroke="${t.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</g>
  <text x="54" y="38" font-size="17" font-weight="600" fill="${t.text}">${esc(title)}</text>
  <text x="22" y="66" font-size="13" fill="${t.muted}">${esc(sub)}</text>
  ${body}
</svg>`;
}

const ICONS = {
  key: '<circle cx="7" cy="12" r="5"/><path d="M12 12h10M18 12v4M21 12v3"/>',
  lock: '<rect x="3" y="9" width="16" height="12" rx="2"/><path d="M7 9V6a4 4 0 0 1 8 0v3"/>',
  hop: '<path d="M3 4v8a4 4 0 0 0 4 4h12M15 12l4 4-4 4"/>',
  box: '<path d="M11 2l9 5v10l-9 5-9-5V7z M2 7l9 5 9-5 M11 12v10"/>',
};

function tiles(t) {
  const keyRow = (y, op, name, detail) =>
    `<rect x="22" y="${y}" width="386" height="30" rx="7" fill="${t.chip}" fill-opacity="${op}"/>
  <text x="34" y="${y + 19}" font-family="${MONO}" font-size="12" fill="${t.text}">${name}</text><text x="110" y="${y + 19}" font-family="${MONO}" font-size="12" fill="${t.muted}">${detail}</text>`;

  const keys = tile(t, ICONS.key, 'Device keys', 'Made in your security chip. They never leave it.',
    keyRow(86, t.chipOp, 'studio', 'ecdsa-p256 · Touch ID') + keyRow(122, t.chipOp * 0.6, 'deploy', 'ed25519 · synced key'));

  const dev = (x, label) => `<rect x="${x}" y="96" width="90" height="46" rx="8" fill="${t.chip}"/><text x="${x + 45}" y="124" text-anchor="middle" font-size="12" fill="${t.text}">${label}</text>`;
  const sync = tile(t, ICONS.lock, 'Zero-knowledge sync', 'Locked on your device before it syncs.',
    `${dev(22, 'Mac')}${dev(318, 'iPhone')}
  <rect x="170" y="96" width="90" height="46" rx="8" fill="${t.well}" stroke="${t.wellStroke}"/>
  <text x="215" y="116" text-anchor="middle" font-size="11" fill="${t.muted}">server</text>
  <text x="215" y="132" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${t.accent}">a9f3…e1</text>
  <path d="M114 119h52M262 119h52" stroke="${t.blue}" stroke-dasharray="4 4"/>`);

  const rows = [['jump hosts', 'port forwarding', 'SFTP'], ['proxies', 'agent forwarding', 'certificates']];
  const chips = rows.flatMap((row, i) => {
    let x = 22;
    return row.map((s) => { const w = s.length * 7.6 + 24; const c = [x, 88 + i * 34, s, w]; x += w + 8; return c; });
  });
  const reach = tile(t, ICONS.hop, 'Everything you reach for', 'The power-user bits, without the config file.',
    chips.map(([x, y, s, w]) => {
      return `<rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="none" stroke="${t.blue}"/><text x="${x + w / 2}" y="${y + 17}" text-anchor="middle" font-family="${MONO}" font-size="12" fill="${t.accent}">${s}</text>`;
    }).join('\n  '));

  const self = tile(t, ICONS.box, 'Host it yourself', 'One Docker container, one SQLite file, an owner panel.',
    `<rect x="22" y="92" width="386" height="54" rx="8" fill="${t.well}" stroke="${t.wellStroke}"/>
  <text x="36" y="124" font-family="${MONO}" font-size="13" fill="${t.text}"><tspan fill="${t.blue}">$</tspan> docker compose up -d</text>`);

  return { keys, sync, reach, self };
}

// ---------- stats strip ----------
function stats(t, d) {
  const cell = (x, big, small, color = t.text) =>
    `<text x="${x}" y="46" text-anchor="middle" font-size="24" font-weight="700" fill="${color}">${esc(big)}</text><text x="${x}" y="70" text-anchor="middle" font-size="12" fill="${t.muted}">${esc(small)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 96" width="880" height="96" font-family="${SANS}">
  <rect x=".5" y=".5" width="879" height="95" rx="12" fill="${t.card}" stroke="${t.stroke}" stroke-opacity="${t.strokeOp}"/>
  ${cell(110, d.version, `server release · ${d.released}`)}
  ${cell(330, `★ ${d.stars}`, 'tessh-server on GitHub')}
  ${cell(550, 'Free', 'sync included')}
  ${cell(770, 'Mac · Win · iPhone', 'Android in testing', t.accent).replace('font-size="24"', 'font-size="18"')}
  <path d="M220 24v48M440 24v48M660 24v48" stroke="${t.wellStroke}"/>
</svg>`;
}

const data = await loadData();
await mkdir(OUT, { recursive: true });
const files = { 'hero.svg': hero() };
for (const [name, t] of Object.entries(THEMES)) {
  const tl = tiles(t);
  for (const [k, svg] of Object.entries(tl)) files[`tile-${k}-${name}.svg`] = svg;
  files[`stats-${name}.svg`] = stats(t, data);
}
for (const [f, svg] of Object.entries(files)) await writeFile(join(OUT, f), svg + '\n');
console.log(`wrote ${Object.keys(files).length} files`, data);
