// Sunny Patch: the garden's rules and state. No drawing, no browser here:
// beds, crops, water, soil, days, seasons, seeds, harvest and coins.
import { CROPS, CROP_ORDER, SEASON, START_COINS, START_SEEDS, BED_COLS, BED_ROWS, WATER_PER_DAY } from './config.js';

export const TOOL_SEED_PREFIX = 'seed:';
export const TOOL_CAN = 'can';
export const TOOL_HARVEST = 'harvest';

export function createWorld() {
  const beds = [];
  for (let r = 0; r < BED_ROWS; r += 1) {
    for (let c = 0; c < BED_COLS; c += 1) {
      beds.push({ row: r, col: c, crop: null, stage: 0, moisture: 0, plantedDay: 0 });
    }
  }
  const seeds = {};
  const harvest = {};
  for (const key of CROP_ORDER) { seeds[key] = START_SEEDS; harvest[key] = 0; }
  return {
    beds, seeds, harvest,
    coins: START_COINS,
    day: 1, season: SEASON.name, seasonDays: SEASON.days,
    tool: TOOL_CAN,
    selectedSeed: 'tomato',
    message: 'Welcome to Sunny Patch! Pick a seed, plant it, water it daily.',
    seasonDone: false,
  };
}

export function bedCrop(bed) { return bed.crop ? CROPS[bed.crop] : null; }
export function isMature(bed) {
  return bed.crop !== null && bed.stage >= CROPS[bed.crop].days;
}

export function plantSeed(world, bed) {
  const key = world.selectedSeed;
  if (bed.crop !== null) { world.message = 'That bed is already planted.'; return false; }
  if (world.seeds[key] <= 0) { world.message = `Out of ${CROPS[key].name} seeds — buy more!`; return false; }
  world.seeds[key] -= 1;
  bed.crop = key; bed.stage = 0; bed.plantedDay = world.day;
  world.message = `Planted ${CROPS[key].name}. Water it every day!`;
  return true;
}

export function waterBed(world, bed) {
  if (bed.crop === null) { world.message = 'Nothing planted here to water.'; return false; }
  if (bed.moisture >= 2) { world.message = 'This bed is soaked already.'; return false; }
  bed.moisture += WATER_PER_DAY;
  world.message = `Watered the ${CROPS[bed.crop].name}.`;
  return true;
}

export function harvestBed(world, bed) {
  if (!isMature(bed)) { world.message = 'Not ripe yet — keep watering!'; return false; }
  const crop = CROPS[bed.crop];
  world.harvest[bed.crop] += 1;
  world.coins += crop.price;
  world.message = `Harvested a ${crop.name}! +$${crop.price}.`;
  bed.crop = null; bed.stage = 0; bed.moisture = 0;
  return true;
}

export function buySeed(world, key) {
  const crop = CROPS[key];
  if (world.coins < crop.seedPrice) { world.message = `Need $${crop.seedPrice} for ${crop.name} seeds.`; return false; }
  world.coins -= crop.seedPrice;
  world.seeds[key] += 1;
  world.message = `Bought 1 ${crop.name} seed for $${crop.seedPrice}.`;
  return true;
}

export function applyTool(world, bed) {
  if (world.tool === TOOL_CAN) return waterBed(world, bed);
  if (world.tool === TOOL_HARVEST) return harvestBed(world, bed);
  if (world.tool.startsWith(TOOL_SEED_PREFIX)) return plantSeed(world, bed);
  return false;
}

export function endDay(world) {
  for (const bed of world.beds) {
    if (bed.crop !== null) {
      if (bed.moisture > 0 && bed.stage < CROPS[bed.crop].days) bed.stage += 1;
      bed.moisture = Math.max(0, bed.moisture - 1);
    }
  }
  if (world.day >= world.seasonDays) {
    world.seasonDone = true;
    world.message = 'Season complete! Your garden fed the whole village.';
  } else {
    world.day += 1;
    world.message = `Day ${world.day} of ${world.seasonDays} — water anything thirsty!`;
  }
  return true;
}

export function harvestTotal(world) {
  return CROP_ORDER.reduce((sum, key) => sum + world.harvest[key], 0);
}
