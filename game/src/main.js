// Sunny Patch: bootstrap and game loop. One job: start the world, draw every
// frame, and play a tiny pluck sound whenever the player does something.
import { createWorld } from './world.js';
import { draw, VIEW } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

const world = createWorld();
const ui = { mouse: { x: 640, y: 400 } };

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(world, ui, shot);

let audio = null;
function pluck() {
  try {
    audio = audio ?? new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = 520 + Math.random() * 180;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.12);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + 0.13);
  } catch { /* sound is a garnish; the game plays fine silent */ }
}

attachInput(canvas, world, ui, pluck);

function frame() {
  draw(ctx, world, ui);
  requestAnimationFrame(frame);
}
frame();
