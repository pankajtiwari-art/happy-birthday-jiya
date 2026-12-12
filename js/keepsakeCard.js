/**
 * Generates a high-resolution downloadable archival PNG keepsake card for Jiya (25 September).
 * Pure client-side HTML5 Canvas — works seamlessly on GitHub Pages without a backend.
 */

import { CONSTELLATION_STARS } from './content.js';

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function generateKeepsakeCardDataUrl({ wishText, lang = 'en' }) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Warm archival paper background
  ctx.fillStyle = '#FAF7F2';
  ctx.fillRect(0, 0, 1200, 1600);

  // Subtle double hairline frame
  ctx.strokeStyle = '#B7791F';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, 1088, 1488);
  ctx.strokeStyle = 'rgba(28, 25, 23, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(72, 72, 1056, 1456);

  // Top metadata kicker
  ctx.fillStyle = '#78716C';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('25 SEPTEMBER  ·  ARCHIVAL KEEPSAKE  ·  FOR JIYA', 600, 148);

  // Night sky medallion box
  ctx.fillStyle = '#11172E';
  ctx.fillRect(140, 200, 920, 480);

  // Soft gold border around sky
  ctx.strokeStyle = 'rgba(217, 155, 56, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(140, 200, 920, 480);

  // Draw constellation inside sky box
  const edges = [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [2, 7], [7, 8]];
  ctx.strokeStyle = 'rgba(232, 184, 109, 0.7)';
  ctx.lineWidth = 2;
  for (const [aIdx, bIdx] of edges) {
    const a = CONSTELLATION_STARS[aIdx];
    const b = CONSTELLATION_STARS[bIdx];
    ctx.beginPath();
    ctx.moveTo(140 + a.x * 920, 200 + a.y * 480);
    ctx.lineTo(140 + b.x * 920, 200 + b.y * 480);
    ctx.stroke();
  }
  for (const s of CONSTELLATION_STARS) {
    const sx = 140 + s.x * 920;
    const sy = 200 + s.y * 480;
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#FFE29E';
    ctx.fill();
  }

  // Main headline
  ctx.fillStyle = '#1C1917';
  ctx.font = '600 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    lang === 'hi' ? 'Hamesha Yaad Aati Ho, Jiya' : 'Always Remembering You, Jiya',
    600,
    810
  );

  // Subtle divider
  ctx.strokeStyle = '#B83B4A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(520, 855);
  ctx.lineTo(680, 855);
  ctx.stroke();

  // Wish quote
  const quote =
    wishText ||
    (lang === 'hi'
      ? '25 September hamesha dil me zinda rehta hai — tum hamesha khush raho, Jiya.'
      : 'Some dates never fade from the calendar — 25 September always belongs to you, Jiya.');

  ctx.fillStyle = '#44403C';
  ctx.font = 'italic 40px "Cormorant Garamond", Georgia, serif';
  const lines = wrapLines(ctx, `“${quote}”`, 880);
  lines.slice(0, 6).forEach((line, idx) => {
    ctx.fillText(line, 600, 960 + idx * 58);
  });

  // Bottom dedication
  ctx.fillStyle = '#78716C';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    lang === 'hi'
      ? 'Behad pyaar aur duaon ke saath · 25 September'
      : 'Kept with endless love and gratitude · 25 September',
    600,
    1445
  );

  return canvas.toDataURL('image/png');
}

export function downloadKeepsakeCard(options) {
  const dataUrl = generateKeepsakeCardDataUrl(options);
  if (!dataUrl) return false;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = '25-september-keepsake-for-jiya.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
