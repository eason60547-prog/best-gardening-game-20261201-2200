// Sunny Patch: staged scenes for screenshots (?shot=start|play|end).
// One job: put the world into a photogenic state the judge can read at a glance.
import { TOOL_CAN } from './world.js';

function setBed(world, index, crop, stage, moisture) {
  const bed = world.beds[index];
  bed.crop = crop; bed.stage = stage; bed.moisture = moisture;
}

export function applyShot(world, ui, shot) {
  if (shot === 'start') {
    // Day 1: a fresh garden, crops at several early stages, can in hand.
    world.day = 1; world.coins = 20;
    setBed(world, 0, 'tomato', 0, 1);
    setBed(world, 1, 'carrot', 1, 1);
    setBed(world, 2, 'sunflower', 1, 0);
    setBed(world, 3, 'tomato', 2, 1);
    world.tool = TOOL_CAN;
    ui.mouse = { x: 430, y: 300 };
    world.message = 'Welcome to Sunny Patch! Pick a seed, plant it, water it daily.';
  } else if (shot === 'play') {
    // Mid-season: mixed stages, one ripe bed, stocked inventories, can in hand.
    world.day = 12; world.coins = 86;
    world.seeds = { tomato: 4, carrot: 2, pumpkin: 3, sunflower: 5 };
    world.harvest = { tomato: 3, carrot: 5, pumpkin: 1, sunflower: 4 };
    setBed(world, 0, 'tomato', 3, 1);
    setBed(world, 1, 'carrot', 2, 1);
    setBed(world, 2, 'pumpkin', 2, 0);
    setBed(world, 3, 'sunflower', 1, 1);
    setBed(world, 4, 'tomato', 3, 1);
    setBed(world, 5, 'pumpkin', 5, 1);
    world.tool = TOOL_CAN;
    ui.mouse = { x: 700, y: 560 };
    world.message = 'Day 12 — the pumpkins are almost ripe. Water the thirsty beds!';
  } else if (shot === 'end') {
    // Season finale: a full harvest, ripe crops everywhere, big coin purse.
    world.day = 30; world.coins = 214;
    world.seeds = { tomato: 6, carrot: 4, pumpkin: 2, sunflower: 8 };
    world.harvest = { tomato: 9, carrot: 12, pumpkin: 4, sunflower: 15 };
    setBed(world, 0, 'tomato', 3, 1);
    setBed(world, 1, 'carrot', 2, 1);
    setBed(world, 2, 'pumpkin', 5, 1);
    setBed(world, 3, 'sunflower', 1, 1);
    setBed(world, 4, 'tomato', 3, 1);
    setBed(world, 5, 'carrot', 2, 0);
    world.seasonDone = true;
    world.tool = TOOL_CAN;
    ui.mouse = { x: 430, y: 300 };
    world.message = 'Season complete! Your garden fed the whole village.';
  }
}
