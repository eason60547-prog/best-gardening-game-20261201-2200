// Sunny Patch: every pixel the player sees. Canvas drawing only:
// sky, beds, crops at each growth stage, the watering can in hand,
// the seed and harvest inventory, and the season calendar.
import { CROPS, CROP_ORDER, SEASON } from './config.js';
import { isMature, harvestTotal } from './world.js';

export const VIEW = { w: 1280, h: 800 };
const BED = { x: 48, y: 96, w: 252, h: 268, gapX: 24, gapY: 24 };
const PANEL = { x: 896, y: 96, w: 336, h: 640 };

export function bedRect(bed) {
  return {
    x: BED.x + bed.col * (BED.w + BED.gapX),
    y: BED.y + bed.row * (BED.h + BED.gapY),
    w: BED.w, h: BED.h,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, bed, rect) {
  const cx = rect.x + rect.w / 2;
  const groundY = rect.y + rect.h - 42;
  const crop = CROPS[bed.crop];
  const stage = bed.stage;
  // Soil mound
  ctx.fillStyle = bed.moisture > 0 ? '#5a3a22' : '#7a5230';
  ctx.beginPath(); ctx.ellipse(cx, groundY + 8, 86, 16, 0, 0, Math.PI * 2); ctx.fill();
  if (stage === 0) {
    // Seeds: three dots in the soil
    ctx.fillStyle = '#2b1d12';
    for (const dx of [-34, 0, 34]) { ctx.beginPath(); ctx.arc(cx + dx, groundY, 6, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  const height = 26 + stage * 26;
  const top = groundY - height;
  // Stem
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, groundY); ctx.lineTo(cx, top); ctx.stroke();
  // Leaves
  ctx.fillStyle = crop.leaf;
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.ellipse(cx + side * 26, top + 18 + stage * 6, 26, 12, side * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 2) {
    // Bud / young fruit
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx, top - 6, 10 + stage * 2, 0, Math.PI * 2); ctx.fill();
  }
  if (isMature(bed)) {
    // Ripe fruit cluster + sparkle
    for (const [dx, dy, r] of [[-26, 6, 13], [24, -2, 13], [0, 14, 15]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(cx + dx, top + dy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(cx + dx - 4, top + dy - 4, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff7cc';
    ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('READY!', cx, rect.y + 30);
  }
}

function drawCan(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, -34, -16, 62, 34, 10); ctx.fill();           // body
  ctx.fillStyle = '#2f6aa8';
  ctx.fillRect(-34, -16, 62, 8);                              // rim
  ctx.strokeStyle = '#2f6aa8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(28, -8); ctx.lineTo(52, -26); ctx.stroke(); // spout
  ctx.beginPath(); ctx.moveTo(-34, -8); ctx.arc(-46, 2, 14, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); // handle
  ctx.fillStyle = '#9fd0ff';
  for (const [dx, dy] of [[56, -30], [62, -20], [52, -18]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill(); // droplets
  }
  ctx.restore();
}

function drawCalendar(ctx, world) {
  const x0 = 330, y0 = 26, cell = 22;
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff';
  ctx.fillText(`${world.season}  •  Day ${world.day}/${world.seasonDays}`, x0, 22);
  for (let d = 1; d <= world.seasonDays; d += 1) {
    const x = x0 + (d - 1) * cell;
    const y = y0;
    ctx.fillStyle = d < world.day ? '#8fce6e' : d === world.day ? '#ffd60a' : 'rgba(255,255,255,0.25)';
    roundRect(ctx, x, y, 18, 18, 4); ctx.fill();
    ctx.fillStyle = d === world.day ? '#333' : '#fff';
    ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(d), x + 9, y + 13);
  }
}

export function draw(ctx, world, ui) {
  const { w, h } = VIEW;
  // Sky and grass
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#8ec9ee'); sky.addColorStop(0.55, '#cfeec2'); sky.addColorStop(1, '#8fce6e');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath(); ctx.arc(1200, 60, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7cc24f'; ctx.fillRect(0, 76, w, h - 76);

  // Top bar
  ctx.fillStyle = 'rgba(30,60,25,0.85)'; ctx.fillRect(0, 0, w, 76);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Sunny Patch', 20, 32);
  ctx.font = '15px sans-serif'; ctx.fillStyle = '#ffe9a8';
  ctx.fillText('A tiny gardening game', 20, 56);
  drawCalendar(ctx, world);
  ctx.textAlign = 'right'; ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#ffd60a';
  ctx.fillText(`$${world.coins}`, 1260, 34);
  ctx.font = '14px sans-serif'; ctx.fillStyle = '#fff';
  ctx.fillText(`Harvest: ${harvestTotal(world)}`, 1260, 58);

  // Beds
  for (const bed of world.beds) {
    const r = bedRect(bed);
    ctx.fillStyle = '#a4713e'; roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14); ctx.fill();
    ctx.fillStyle = bed.moisture > 0 ? '#6b4423' : '#8a5a33';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    // Water drops show moisture
    ctx.font = '16px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(bed.moisture > 0 ? 'Wet' : 'Dry', r.x + 10, r.y + 24);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(bed.crop ? CROPS[bed.crop].name : 'Empty bed', r.x + 46, r.y + 24);
    if (bed.crop) {
      drawCrop(ctx, bed, r);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
      const stageLabel = isMature(bed) ? 'Ripe — click to harvest!' : `Growing ${bed.stage}/${CROPS[bed.crop].days}`;
      ctx.fillText(stageLabel, r.x + r.w / 2, r.y + r.h - 12);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Click with a seed selected', r.x + r.w / 2, r.y + r.h / 2 - 6);
      ctx.fillText('to plant here', r.x + r.w / 2, r.y + r.h / 2 + 14);
    }
  }

  // Right panel: seeds + harvest inventory
  ctx.fillStyle = 'rgba(255,255,255,0.92)'; roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14); ctx.fill();
  ctx.fillStyle = '#2b4a22'; ctx.textAlign = 'left'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Seed Inventory', PANEL.x + 16, PANEL.y + 32);
  let y = PANEL.y + 52;
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    const selected = world.tool === `seed:${key}`;
    if (selected) { ctx.fillStyle = '#ffe9a8'; roundRect(ctx, PANEL.x + 10, y, PANEL.w - 20, 56, 8); ctx.fill(); }
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(PANEL.x + 34, y + 30, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(crop.name[0], PANEL.x + 34, y + 35); ctx.textAlign = 'left';
    ctx.fillStyle = '#222'; ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`${crop.name}  ×${world.seeds[key]}`, PANEL.x + 62, y + 26);
    ctx.fillStyle = '#555'; ctx.font = '13px sans-serif';
    ctx.fillText(`${crop.days}d to grow • sells $${crop.price} • seed $${crop.seedPrice}`, PANEL.x + 62, y + 46);
    ctx.fillStyle = '#2f7d32'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('[Buy]  [Plant: keys 1-4]', PANEL.x + PANEL.w - 16, y + 26);
    ctx.textAlign = 'left';
    y += 64;
  }

  ctx.fillStyle = '#2b4a22'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Harvest Inventory', PANEL.x + 16, y + 14);
  y += 40;
  for (const key of CROP_ORDER) {
    const crop = CROPS[key];
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(PANEL.x + 30, y + 12, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(crop.name[0], PANEL.x + 30, y + 16); ctx.textAlign = 'left';
    ctx.fillStyle = '#222'; ctx.font = '15px sans-serif';
    ctx.fillText(`${crop.name}: ${world.harvest[key]} picked`, PANEL.x + 52, y + 18);
    y += 30;
  }

  // Tools row
  y += 16;
  ctx.fillStyle = '#2b4a22'; ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Tools  (W = can, H = harvest)', PANEL.x + 16, y);
  y += 18;
  const tools = [
    { id: 'can', label: 'Watering Can', active: world.tool === 'can' },
    { id: 'harvest', label: 'Harvest Glove', active: world.tool === 'harvest' },
  ];
  for (const tool of tools) {
    if (tool.active) { ctx.fillStyle = '#cfe8ff'; roundRect(ctx, PANEL.x + 10, y, PANEL.w - 20, 40, 8); ctx.fill(); }
    ctx.fillStyle = '#222'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText((tool.active ? '▶ ' : '') + tool.label, PANEL.x + 22, y + 26);
    y += 48;
  }

  // End Day button
  ctx.fillStyle = '#e8590c'; roundRect(ctx, PANEL.x + 10, PANEL.y + PANEL.h - 62, PANEL.w - 20, 48, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('End Day  (Enter)', PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h - 32);
  ctx.textAlign = 'left';

  // Message line
  ctx.fillStyle = 'rgba(30,60,25,0.9)'; roundRect(ctx, 48, 748, 808, 36, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '15px sans-serif';
  ctx.fillText(world.message, 64, 771);

  // Season-complete banner
  if (world.seasonDone) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 44px sans-serif';
    ctx.fillText('Season Complete!', w / 2, 360);
    ctx.font = '22px sans-serif';
    ctx.fillText(`You harvested ${harvestTotal(world)} crops and earned $${world.coins}.`, w / 2, 410);
    ctx.font = '17px sans-serif';
    ctx.fillText('Press R to start a new season.', w / 2, 450);
    ctx.textAlign = 'left';
  }

  // Watering can in hand (follows the mouse; staged shots pin it over a bed)
  if (world.tool === 'can' && ui.mouse) drawCan(ctx, ui.mouse.x, ui.mouse.y - 10, 1);
}
