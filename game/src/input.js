// Sunny Patch: mouse and keyboard. One job: turn player input into world actions.
import { CROP_ORDER } from './config.js';
import { applyTool, buySeed, endDay, createWorld, TOOL_CAN, TOOL_HARVEST, TOOL_SEED_PREFIX } from './world.js';
import { bedRect } from './render.js';

const PANEL = { x: 896, y: 96, w: 336, h: 640 };
const SEED_ROW_Y = 148; // first seed row top in panel coords (panel.y + 52)
const SEED_ROW_H = 64;

function bedAt(world, x, y) {
  for (const bed of world.beds) {
    const r = bedRect(bed);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return bed;
  }
  return null;
}

function seedRowAt(x, y) {
  if (x < PANEL.x + 10 || x > PANEL.x + PANEL.w - 10) return null;
  const index = Math.floor((y - SEED_ROW_Y) / SEED_ROW_H);
  if (index < 0 || index >= CROP_ORDER.length) return null;
  return CROP_ORDER[index];
}

function endDayButtonAt(x, y) {
  return x >= PANEL.x + 10 && x <= PANEL.x + PANEL.w - 10 &&
    y >= PANEL.y + PANEL.h - 62 && y <= PANEL.y + PANEL.h - 14;
}

export function attachInput(canvas, world, ui, onAction) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    ui.mouse = toGameCoords(event);
  });

  canvas.addEventListener('click', (event) => {
    const pos = toGameCoords(event);
    ui.mouse = pos;
    const bed = bedAt(world, pos.x, pos.y);
    if (bed) { applyTool(world, bed); onAction(); return; }
    if (endDayButtonAt(pos.x, pos.y)) { endDay(world); onAction(); return; }
    const seedKey = seedRowAt(pos.x, pos.y);
    if (seedKey) {
      // Clicking a seed row selects it; clicking its Buy corner buys one.
      if (pos.x > PANEL.x + PANEL.w - 70) buySeed(world, seedKey);
      else {
        world.tool = TOOL_SEED_PREFIX + seedKey;
        world.selectedSeed = seedKey;
        world.message = `Selected ${seedKey} seeds — click a bed to plant.`;
      }
      onAction();
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '4') {
      const seedKey = CROP_ORDER[Number(key) - 1];
      world.tool = TOOL_SEED_PREFIX + seedKey;
      world.selectedSeed = seedKey;
      world.message = `Selected ${seedKey} seeds — click a bed to plant.`;
    } else if (key === 'w') {
      world.tool = TOOL_CAN;
      world.message = 'Watering can in hand — click a bed to water it.';
    } else if (key === 'h') {
      world.tool = TOOL_HARVEST;
      world.message = 'Harvest glove on — click a ripe crop to pick it.';
    } else if (key === 'enter') {
      endDay(world);
    } else if (key === 'r' && world.seasonDone) {
      const fresh = createWorld();
      Object.assign(world, fresh);
      world.message = 'A new season begins! Pick a seed, plant it, water it daily.';
    } else {
      return;
    }
    onAction();
    event.preventDefault();
  });
}
