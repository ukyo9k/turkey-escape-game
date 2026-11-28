// Gobble Dash — everything the eye sees, drawn on one canvas.
// The turkey, the farmer, the farm and the kitchen are all original
// canvas art; no image file is loaded anywhere in the game.
import { FARMER, GROUND_Y, RUN, STAGES, TURKEY, VIEW } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, scoreOf } from './world.js';

export const BUTTON_START = { x: 490, y: 520, w: 300, h: 72, label: 'START THE ESCAPE' };
export const BUTTON_RESTART = { x: 490, y: 540, w: 300, h: 72, label: 'RUN AGAIN' };

export function buttonAt(x, y, screen) {
  const b = screen === SCREEN_TITLE ? BUTTON_START : screen === SCREEN_OVER ? BUTTON_RESTART : null;
  if (!b) return null;
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h ? (screen === SCREEN_TITLE ? 'start' : 'restart') : null;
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

function drawSky(ctx, world) {
  const stage = STAGES[world.stageIndex];
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.62, stage.skyBottom);
  g.addColorStop(0.63, stage.grass);
  g.addColorStop(1, stage.ground);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low autumn sun.
  ctx.fillStyle = '#fff2c4';
  ctx.beginPath();
  ctx.arc(1080, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,242,196,0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 78, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,248,230,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + world.time * -12) % 1400 + 1400) % 1400 - 60;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawScenery(ctx, world) {
  const stage = STAGES[world.stageIndex];
  // Rolling hills.
  ctx.fillStyle = 'rgba(122, 90, 43, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 60);
  ctx.quadraticCurveTo(320, GROUND_Y - 150, 640, GROUND_Y - 70);
  ctx.quadraticCurveTo(960, GROUND_Y - 140, 1280, GROUND_Y - 60);
  ctx.lineTo(1280, GROUND_Y);
  ctx.lineTo(0, GROUND_Y);
  ctx.fill();
  if (world.stageIndex === 0) {
    // The farmhouse and its windmill, far behind the fence line.
    const bx = 900 - (world.distance * 46 * 0.12) % 1600;
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(bx, GROUND_Y - 150, 150, 110);
    ctx.fillStyle = '#5d2b21';
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 150);
    ctx.lineTo(bx + 75, GROUND_Y - 205);
    ctx.lineTo(bx + 162, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f6d9a8';
    ctx.fillRect(bx + 58, GROUND_Y - 82, 34, 42);
  } else if (world.stageIndex === 1) {
    // Inside the barn: big beams and hanging lanterns.
    ctx.fillStyle = 'rgba(60, 32, 18, 0.5)';
    ctx.fillRect(0, 0, VIEW.width, 46);
    for (let i = 0; i < 5; i += 1) {
      ctx.fillRect(120 + i * 260, 0, 26, 120);
    }
    ctx.fillStyle = '#ffd23f';
    for (let i = 0; i < 3; i += 1) {
      const lx = 260 + i * 380;
      ctx.beginPath();
      ctx.arc(lx, 96, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // The kitchen: chequered wall, a table and a window onto the yard.
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let r = 0; r < 5; r += 1) {
      for (let c = 0; c < 16; c += 1) {
        if ((r + c) % 2 === 0) ctx.fillRect(c * 80, 60 + r * 80, 80, 80);
      }
    }
    ctx.fillStyle = '#6e4a2f';
    ctx.fillRect(0, GROUND_Y - 120, 300, 18);
    ctx.fillRect(20, GROUND_Y - 102, 16, 102);
    ctx.fillRect(264, GROUND_Y - 102, 16, 102);
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.ellipse(80, GROUND_Y - 132, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(200, GROUND_Y - 132, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Ground and a fence line scrolling past.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 12);
  ctx.strokeStyle = 'rgba(90, 58, 26, 0.8)';
  ctx.lineWidth = 5;
  const off = (world.distance * 46) % 140;
  ctx.beginPath();
  for (let x = -off; x < VIEW.width; x += 140) {
    ctx.moveTo(x, GROUND_Y - 34);
    ctx.lineTo(x, GROUND_Y);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 30);
  ctx.lineTo(VIEW.width, GROUND_Y - 30);
  ctx.moveTo(0, GROUND_Y - 14);
  ctx.lineTo(VIEW.width, GROUND_Y - 14);
  ctx.stroke();
}

function drawTurkey(ctx, world) {
  const t = world.turkey;
  const blink = t.invuln > 0 && Math.floor(world.time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const legSwing = Math.sin(t.runPhase) * (t.onGround ? 12 : 4);
  const squash = t.ducking ? 0.62 : 1;
  const bx = t.x + TURKEY.width / 2;
  const by = GROUND_Y;
  ctx.save();
  ctx.translate(bx, by);
  ctx.scale(1, squash);
  // Legs.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-8, -14);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(10, -14);
  ctx.lineTo(10 - legSwing, 0);
  ctx.stroke();
  // Tail fan: five autumn feathers.
  const tailColors = ['#b8452a', '#d97b29', '#e8a33d', '#8a5a2b', '#c96f3f'];
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.translate(-26, -46);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f6d9a8';
    ctx.beginPath();
    ctx.ellipse(0, -44, 4, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a4713b';
  ctx.beginPath();
  ctx.ellipse(6, -28, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing, mid-flap.
  const flap = Math.sin(t.runPhase * 1.4) * 0.35;
  ctx.save();
  ctx.translate(-4, -36);
  ctx.rotate(-0.5 + flap);
  ctx.fillStyle = '#6e4520';
  ctx.beginPath();
  ctx.ellipse(-12, 0, 18, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Head, beak and wattle.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.arc(28, -58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(40, -62);
  ctx.lineTo(56, -56);
  ctx.lineTo(40, -51);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d23c2e';
  ctx.beginPath();
  ctx.ellipse(38, -46, 5, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(32, -62, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(33, -62, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // A little red head-feather tuft.
  ctx.strokeStyle = '#d23c2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(26, -72);
  ctx.lineTo(22, -82);
  ctx.moveTo(30, -73);
  ctx.lineTo(30, -83);
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, world) {
  const gap = world.farmerGap;
  const fx = world.turkey.x - gap;
  if (fx < -160) return; // too far behind to see — the turkey is safe
  const searching = world.farmerMode === 'search';
  const legSwing = searching ? 0 : Math.sin(world.time * 13) * 14;
  const fy = GROUND_Y;
  ctx.save();
  ctx.translate(fx + 40, fy);
  // Legs (overalls).
  ctx.strokeStyle = '#2f4d7a';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-10, -52);
  ctx.lineTo(-10 + legSwing, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body: red shirt, blue overalls.
  ctx.fillStyle = '#b83226';
  ctx.beginPath();
  ctx.ellipse(0, -78, 26, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4d7a';
  ctx.fillRect(-20, -84, 40, 34);
  ctx.fillRect(-20, -62, 10, 12);
  ctx.fillRect(10, -62, 10, 12);
  // Pitchfork, held high.
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(22, -40);
  ctx.lineTo(44, -128);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(44, -128);
  ctx.lineTo(36, -148);
  ctx.moveTo(44, -128);
  ctx.lineTo(44, -150);
  ctx.moveTo(44, -128);
  ctx.lineTo(52, -148);
  ctx.stroke();
  // Head and straw hat.
  ctx.fillStyle = '#e8b07d';
  ctx.beginPath();
  ctx.arc(6, -118, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c33d';
  ctx.beginPath();
  ctx.ellipse(6, -130, 30, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-10, -148, 32, 18);
  // Angry brows and a moustache.
  ctx.strokeStyle = '#3a2415';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(2, -126);
  ctx.lineTo(12, -122);
  ctx.moveTo(20, -122);
  ctx.lineTo(12, -126);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.quadraticCurveTo(8, -102, 16, -108);
  ctx.stroke();
  if (searching) {
    ctx.fillStyle = '#1c1410';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('?', 26, -168);
  }
  ctx.restore();
}

function drawHazards(ctx, world) {
  for (const ob of world.obstacles) {
    if (ob.gone) continue;
    if (ob.kind === 'fence') {
      ctx.fillStyle = '#7a4a22';
      ctx.fillRect(ob.x, ob.y, 8, ob.height);
      ctx.fillRect(ob.x + ob.width - 8, ob.y, 8, ob.height);
      ctx.fillRect(ob.x, ob.y + 8, ob.width, 9);
      ctx.fillRect(ob.x, ob.y + 28, ob.width, 9);
    } else if (ob.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.width / 2, ob.y + ob.height / 2, ob.width / 2, ob.height / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a8762a';
      ctx.lineWidth = 3;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.ellipse(ob.x + ob.width / 2, ob.y + ob.height / 2, ob.width / 2 - 8, ob.height / 2 - 6 + i * 3, 0, 0, Math.PI);
        ctx.stroke();
      }
      if (world.farmerGap < 210) {
        ctx.fillStyle = '#1c1410';
        ctx.font = 'bold 15px Georgia, serif';
        ctx.fillText('HIDE HERE ↓', ob.x + 4, ob.y - 8);
      }
    } else if (ob.kind === 'mud') {
      ctx.fillStyle = '#5d3a1e';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.width / 2, GROUND_Y + 2, ob.width / 2, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a5230';
      ctx.beginPath();
      ctx.ellipse(ob.x + ob.width / 2 - 20, GROUND_Y, 26, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ob.kind === 'pumpkin') {
      const roll = world.time * 6;
      ctx.save();
      ctx.translate(ob.x + ob.width / 2, ob.y + ob.height / 2);
      ctx.rotate(roll);
      ctx.fillStyle = '#e8722a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 26, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b8452a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#4a7a2e';
      ctx.fillRect(ob.x + 22, ob.y - 8, 8, 12);
    } else if (ob.kind === 'knife') {
      // A glinting shadow warns where it will land.
      if (!ob.landed) {
        ctx.fillStyle = 'rgba(20,10,5,0.3)';
        ctx.beginPath();
        ctx.ellipse(ob.x + 13, GROUND_Y + 4, 26, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(ob.x + 13, ob.y + ob.height / 2);
      ctx.fillStyle = '#c9c9c9';
      ctx.beginPath();
      ctx.moveTo(-8, -ob.height / 2 + 22);
      ctx.lineTo(8, -ob.height / 2 + 22);
      ctx.lineTo(0, ob.height / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#5d3a1e';
      ctx.fillRect(-7, -ob.height / 2, 14, 24);
      ctx.restore();
    } else if (ob.kind === 'oven') {
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(ob.x, ob.y, ob.width, ob.height);
      ctx.fillStyle = '#555';
      ctx.fillRect(ob.x + 8, ob.y + 8, ob.width - 16, 34);
      ctx.fillStyle = '#ff8c2a';
      ctx.fillRect(ob.x + 14, ob.y + 14, ob.width - 28, 22);
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(ob.x + 30, ob.y + 58, 7, 0, Math.PI * 2);
      ctx.arc(ob.x + 60, ob.y + 58, 7, 0, Math.PI * 2);
      ctx.arc(ob.x + 90, ob.y + 58, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6d9a8';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText('HOT!', ob.x + 44, ob.y - 8);
    }
  }
}

function drawPickups(ctx, world) {
  for (const p of world.pickups) {
    if (p.taken) continue;
    const bob = Math.sin(world.time * 5 + p.x * 0.05) * 4;
    if (p.kind === 'corn') {
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(p.x + 17, p.y + 23 + bob, 13, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a33d';
      for (let i = 0; i < 3; i += 1) {
        ctx.fillRect(p.x + 9 + i * 6, p.y + 8 + bob, 3, 30);
      }
      ctx.fillStyle = '#4a7a2e';
      ctx.beginPath();
      ctx.ellipse(p.x + 17, p.y + 44 + bob, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.ellipse(p.x + 15, p.y + 17 + bob, 12, 16, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x + 15, p.y + 4 + bob);
      ctx.lineTo(p.x + 15, p.y + 30 + bob);
      ctx.stroke();
    }
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
  for (const l of world.leaves) {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.angle);
    ctx.fillStyle = l.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, l.size, l.size / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHud(ctx, world) {
  const score = scoreOf(world);
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  roundRect(ctx, 16, 14, 1248, 64, 14);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${score}`, 36, 54);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`${Math.floor(world.distance)} m / ${RUN.escapeDistance} m`, 330, 52);
  // Progress to freedom.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 330, 58, 220, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  roundRect(ctx, 330, 58, 220 * Math.min(1, world.distance / RUN.escapeDistance), 10, 5);
  ctx.fill();
  // Stage name.
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(STAGES[world.stageIndex].name, 700, 52);
  // Lives as hearts.
  ctx.textAlign = 'right';
  for (let i = 0; i < RUN.lives; i += 1) {
    const hx = 1090 + i * 34;
    ctx.fillStyle = i < world.lives ? '#d23c2e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(hx - 6, 40, 9, 0, Math.PI * 2);
    ctx.arc(hx + 6, 40, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 14, 44);
    ctx.lineTo(hx, 62);
    ctx.lineTo(hx + 14, 44);
    ctx.closePath();
    ctx.fill();
  }
  // The farmer meter: how close is he?
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#fff3d6';
  const closeness = 1 - (world.farmerGap - FARMER.caughtGap) / (FARMER.maxGap - FARMER.caughtGap);
  const label = world.farmerMode === 'search' ? 'FARMER IS SEARCHING…' : 'FARMER';
  ctx.fillText(label, 920, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 920, 36, 150, 10, 5);
  ctx.fill();
  ctx.fillStyle = closeness > 0.66 ? '#d23c2e' : closeness > 0.33 ? '#e8912d' : '#7fae4c';
  roundRect(ctx, 920, 36, 150 * Math.max(0.04, closeness), 10, 5);
  ctx.fill();
  ctx.textAlign = 'left';
  // Banner and floating messages.
  if (world.bannerT > 0 && world.banner) {
    ctx.globalAlpha = Math.min(1, world.bannerT);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(world.banner, 640, 150);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
  for (const m of world.messages) {
    ctx.globalAlpha = Math.max(0, 1 - m.t / m.life);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.text, m.x, m.y);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(210, 60, 46, ${world.flash * 0.9})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function drawButton(ctx, b, hover) {
  ctx.fillStyle = hover ? '#e8912d' : '#d97b29';
  roundRect(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 3;
  roundRect(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.stroke();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + 45);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world, pointer) {
  ctx.fillStyle = 'rgba(28, 16, 6, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', 640, 170);
  ctx.font = 'italic 32px Georgia, serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText("A turkey's great escape from Thanksgiving dinner", 640, 220);
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('The farmer is coming. Run 1000 m from the farmyard, through the barn,', 640, 300);
  ctx.fillText('past the kitchen oven — and do NOT become dinner.', 640, 332);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('SPACE / CLICK — jump      ← → / A D — dodge      ↓ / S — hide in the hay', 640, 392);
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Grab corn for points. A golden feather sends the farmer stumbling back.', 640, 428);
  ctx.fillText('Stumble and he closes in. Hide in a hay bale and he loses your trail.', 640, 458);
  if (world.best > 0) {
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(`BEST SCORE: ${world.best}`, 640, 496);
  }
  const hover = buttonAt(pointer.x, pointer.y, SCREEN_TITLE) === 'start';
  drawButton(ctx, BUTTON_START, hover);
  ctx.textAlign = 'left';
}

function drawOver(ctx, world, pointer) {
  ctx.fillStyle = 'rgba(28, 16, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const escaped = world.result === 'escaped';
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#8fd14f' : '#ff6b57';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', 640, 210);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText(
    escaped
      ? 'You outran the farmer, the oven and the carving knife. Thanksgiving is cancelled!'
      : 'The farmer got you… but every turkey deserves a rematch.',
    640, 262,
  );
  ctx.font = '26px Georgia, serif';
  ctx.fillText(`SCORE ${scoreOf(world)}    •    DISTANCE ${Math.floor(world.distance)} m`, 640, 330);
  ctx.fillText(
    `CORN ${world.stats.corns}    •    HIDES ${world.stats.hides}    •    STUMBLES ${world.stats.stumbles}`,
    640, 370,
  );
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`BEST SCORE: ${world.best}`, 640, 412);
  const hover = buttonAt(pointer.x, pointer.y, SCREEN_OVER) === 'restart';
  drawButton(ctx, BUTTON_RESTART, hover);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press R or click RUN AGAIN to try again', 640, 640);
  ctx.textAlign = 'left';
}

export function draw(ctx, world, pointer) {
  drawSky(ctx, world);
  drawScenery(ctx, world);
  drawHazards(ctx, world);
  drawPickups(ctx, world);
  drawTurkey(ctx, world);
  drawFarmer(ctx, world);
  drawParticles(ctx, world);
  if (world.screen === SCREEN_PLAY) drawHud(ctx, world);
  else if (world.screen === SCREEN_TITLE) {
    drawHud(ctx, world);
    drawTitle(ctx, world, pointer);
  } else if (world.screen === SCREEN_OVER) {
    drawHud(ctx, world);
    drawOver(ctx, world, pointer);
  }
}
