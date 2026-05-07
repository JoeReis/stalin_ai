// Render the tribunal verdict to a 1080x1500 propaganda-poster share card.
// Returns a PNG Blob. Drawn entirely on canvas — no DOM screenshot — so the
// output is a deliberate composition rather than a captured UI.

const VERDICT_META = {
  TOKENIZE: {
    color: '#c8102e',
    label: 'TOKENIZE IMMEDIATELY',
    subtitle: 'Subject is a kulak. Replace with one (1) inference call.',
  },
  PROBATIONARY: {
    color: '#d4af37',
    label: 'PROBATIONARY COMRADE',
    subtitle: 'Salvageable. Re-education required. Bread rations halved.',
  },
  HERO_OF_LABOR: {
    color: '#2a7a2a',
    label: 'HERO OF SOCIALIST LABOR',
    subtitle: 'Subject achieves 847% of synergy quota. Statue forthcoming.',
  },
};

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = Infinity) {
  if (!text) return y;
  const words = String(text).split(/\s+/);
  let line = '';
  let currentY = y;
  let lines = 0;
  for (let n = 0; n < words.length; n++) {
    const testLine = line ? line + ' ' + words[n] : words[n];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      if (lines + 1 >= maxLines) {
        let truncated = line;
        while (ctx.measureText(truncated + '…').width > maxWidth && truncated.length > 0) {
          truncated = truncated.slice(0, -1);
        }
        ctx.fillText(truncated + '…', x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = words[n];
      currentY += lineHeight;
      lines++;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, currentY);
  return currentY + lineHeight;
}

export async function drawShareCard(result) {
  // Wait for fonts to load so canvas rendering picks up Bebas Neue / Oswald
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch {}
  }

  const W = 1080;
  const H = 1500;
  const cfg = VERDICT_META[result.verdict] || VERDICT_META.TOKENIZE;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const C = {
    red: '#c8102e',
    deepRed: '#8b0000',
    black: '#0a0a0a',
    cream: '#f4ede0',
    gold: '#d4af37',
    muted: '#8b8378',
    white: '#ffffff',
  };

  // Background
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);

  // Diagonal stripe pattern
  ctx.strokeStyle = 'rgba(200, 16, 46, 0.05)';
  ctx.lineWidth = 1;
  for (let i = -H; i < W + H; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H, H);
    ctx.stroke();
  }

  // Borders
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, W - 14, H - 14);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Header bar
  const HEADER_H = 150;
  ctx.fillStyle = C.red;
  ctx.fillRect(14, 14, W - 28, HEADER_H);
  ctx.fillStyle = C.black;
  ctx.fillRect(14, 14 + HEADER_H, W - 28, 8);

  // Header stripes
  ctx.save();
  ctx.beginPath();
  ctx.rect(14, 14, W - 28, HEADER_H);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  for (let i = -HEADER_H; i < W; i += 22) {
    ctx.beginPath();
    ctx.moveTo(i, 14);
    ctx.lineTo(i + HEADER_H, 14 + HEADER_H);
    ctx.stroke();
  }
  ctx.restore();

  // Header text
  ctx.fillStyle = C.white;
  ctx.font = '700 96px "Bebas Neue", "Oswald", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('STALIN', W / 2 - 80, 70);
  ctx.fillStyle = C.gold;
  ctx.fillText('.AI', W / 2 + 95, 70);
  ctx.fillStyle = C.gold;
  ctx.font = '700 22px "Oswald", sans-serif';
  ctx.fillText('★  OFFICIAL  TRIBUNAL  VERDICT  ★', W / 2, 130);

  // Verdict banner
  const VBY = 14 + HEADER_H + 8 + 30;
  const VBH = 320;
  ctx.fillStyle = cfg.color;
  ctx.fillRect(60, VBY, W - 120, VBH);
  ctx.strokeStyle = C.white;
  ctx.lineWidth = 4;
  ctx.strokeRect(76, VBY + 16, W - 152, VBH - 32);
  ctx.lineWidth = 2;
  ctx.strokeRect(86, VBY + 26, W - 172, VBH - 52);

  ctx.save();
  ctx.beginPath();
  ctx.rect(60, VBY, W - 120, VBH);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 1;
  for (let i = -VBH; i < W + VBH; i += 18) {
    ctx.beginPath();
    ctx.moveTo(i, VBY);
    ctx.lineTo(i + VBH, VBY + VBH);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = C.white;
  ctx.font = '40px serif';
  ctx.fillText('★', W / 2, VBY + 60);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '700 22px "Oswald", sans-serif';
  ctx.fillText('POLITBURO  RULING', W / 2, VBY + 100);

  ctx.fillStyle = C.white;
  ctx.font = '700 88px "Bebas Neue", sans-serif';
  const label = cfg.label;
  if (ctx.measureText(label).width > W - 200) {
    const words = label.split(' ');
    const mid = Math.ceil(words.length / 2);
    ctx.fillText(words.slice(0, mid).join(' '), W / 2, VBY + 165);
    ctx.fillText(words.slice(mid).join(' '), W / 2, VBY + 235);
  } else {
    ctx.fillText(label, W / 2, VBY + 200);
  }

  ctx.font = 'italic 600 20px "Oswald", sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  wrapText(ctx, cfg.subtitle, W / 2, VBY + VBH - 50, W - 220, 26, 2);

  // Subject
  let cy = VBY + VBH + 50;
  ctx.fillStyle = C.muted;
  ctx.font = '700 18px "Oswald", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUBJECT  OF  TRIBUNAL', W / 2, cy);
  cy += 50;
  const name = (result.subjectName || 'COMRADE UNKNOWN').toUpperCase();
  ctx.fillStyle = C.black;
  let nameSize = 64;
  ctx.font = `700 ${nameSize}px "Bebas Neue", sans-serif`;
  while (ctx.measureText(name).width > W - 160 && nameSize > 32) {
    nameSize -= 4;
    ctx.font = `700 ${nameSize}px "Bebas Neue", sans-serif`;
  }
  ctx.fillText(name, W / 2, cy);
  cy += 60;

  // Scores
  const dev = Math.max(0, Math.min(100, Number(result.deviationScore) || 0));
  const syn = Math.max(0, Math.min(100, Number(result.synergyQuotient) || 0));
  const boxW = (W - 180) / 2;
  const boxH = 140;
  const boxY = cy;

  const drawScoreBox = (x, label, value, color) => {
    ctx.fillStyle = C.white;
    ctx.fillRect(x, boxY, boxW, boxH);
    ctx.strokeStyle = C.black;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, boxY, boxW, boxH);
    ctx.fillStyle = C.muted;
    ctx.font = '700 14px "Oswald", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label.toUpperCase(), x + 20, boxY + 28);
    ctx.fillStyle = color;
    ctx.font = '700 76px "Bebas Neue", sans-serif';
    ctx.fillText(String(value), x + 20, boxY + 95);
    ctx.fillStyle = '#888';
    ctx.font = '500 22px "Oswald", sans-serif';
    ctx.font = '700 76px "Bebas Neue", sans-serif';
    const valueWidth = ctx.measureText(String(value)).width;
    ctx.font = '500 22px "Oswald", sans-serif';
    ctx.fillStyle = '#888';
    ctx.fillText('/100', x + 28 + valueWidth * 0.6, boxY + 95);
    ctx.fillStyle = '#eee';
    ctx.fillRect(x + 20, boxY + boxH - 25, boxW - 40, 8);
    ctx.fillStyle = color;
    ctx.fillRect(x + 20, boxY + boxH - 25, ((boxW - 40) * value) / 100, 8);
  };
  drawScoreBox(60, 'Ideological Deviation', dev, C.red);
  drawScoreBox(60 + boxW + 60, 'Synergy Quotient', syn, C.deepRed);
  cy = boxY + boxH + 50;

  // Crimes
  ctx.fillStyle = C.red;
  ctx.font = '700 22px "Oswald", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('★  CRIMES  AGAINST  PRODUCTIVITY', 60, cy);
  cy += 30;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, cy);
  ctx.lineTo(W - 60, cy);
  ctx.stroke();
  cy += 28;

  const crimes = Array.isArray(result.crimes) ? result.crimes.slice(0, 3) : [];
  for (let i = 0; i < crimes.length; i++) {
    const num = String(i + 1).padStart(2, '0');
    ctx.fillStyle = C.red;
    ctx.font = '700 26px "Bebas Neue", sans-serif';
    ctx.fillText(num, 60, cy + 4);
    ctx.fillStyle = C.black;
    ctx.font = '500 19px "JetBrains Mono", monospace';
    cy = wrapText(ctx, crimes[i], 110, cy, W - 180, 26, 3);
    cy += 12;
  }

  // Final ruling block
  cy += 10;
  const rulingY = cy;
  const rulingH = 180;
  ctx.fillStyle = C.black;
  ctx.fillRect(60, rulingY, W - 120, rulingH);
  ctx.fillStyle = C.gold;
  ctx.fillRect(60, rulingY, 8, rulingH);

  ctx.fillStyle = C.gold;
  ctx.font = '700 16px "Oswald", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('★  FINAL  RULING  OF  THE  STATE', 90, rulingY + 30);

  ctx.fillStyle = C.cream;
  ctx.font = 'italic 500 20px "JetBrains Mono", monospace';
  wrapText(ctx, result.ruling || 'Tokenization recommended.', 90, rulingY + 65, W - 180, 28, 4);

  // Loyalty zinger
  if (result.loyaltyToTheState) {
    const zy = rulingY + rulingH + 40;
    ctx.strokeStyle = C.black;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, zy);
    ctx.lineTo(W - 60, zy);
    ctx.stroke();
    ctx.fillStyle = C.red;
    ctx.font = 'italic 700 22px "Oswald", sans-serif';
    ctx.textAlign = 'center';
    wrapText(ctx, '★  ' + result.loyaltyToTheState + '  ★', W / 2, zy + 32, W - 160, 28, 2);
  }

  // Footer
  const footerY = H - 90;
  ctx.fillStyle = C.black;
  ctx.fillRect(14, footerY, W - 28, H - footerY - 14);
  ctx.fillStyle = C.gold;
  ctx.font = '700 28px "Bebas Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★  WORKERS OF THE WORLD, BE TOKENIZED  ★', W / 2, footerY + 35);
  ctx.fillStyle = C.muted;
  ctx.font = '700 12px "Oswald", sans-serif';
  ctx.fillText('STALIN.AI  ·  A PARODY  ·  NO ACTUAL WORKERS WERE TOKENIZED', W / 2, footerY + 62);

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}
