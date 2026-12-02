// Sunny Patch: crop and season tuning. One job: the numbers that define the game.
export const CROPS = {
  tomato:    { name: 'Tomato',    days: 3, price: 12, seedPrice: 3, fruit: '#e5484d', leaf: '#3d9e4d', label: '🍅' },
  carrot:    { name: 'Carrot',    days: 2, price: 8,  seedPrice: 2, fruit: '#f76b15', leaf: '#5bb85d', label: '🥕' },
  pumpkin:   { name: 'Pumpkin',   days: 5, price: 25, seedPrice: 6, fruit: '#ff8c1a', leaf: '#2f8f3a', label: '🎃' },
  sunflower: { name: 'Sunflower', days: 1, price: 5,  seedPrice: 1, fruit: '#ffd60a', leaf: '#66bb6a', label: '🌻' },
};
export const CROP_ORDER = ['tomato', 'carrot', 'pumpkin', 'sunflower'];
export const SEASON = { name: 'Spring', days: 30 };
export const START_COINS = 20;
export const START_SEEDS = 3;
export const BED_COLS = 3;
export const BED_ROWS = 2;
// A watered bed grows one stage per day; dry soil stalls growth and dries out.
export const WATER_PER_DAY = 1;
