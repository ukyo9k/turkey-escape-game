// Gobble Dash — the run itself: turkey physics, the farmer's chase,
// hazards, pickups, stages and scoring. Drawing lives in render.js;
// this file only decides what happens, never how it looks.
import { FARMER, GROUND_Y, HAZARDS, PICKUPS, RUN, STAGES, TURKEY, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function stageFor(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance >= STAGES[i].from) index = i;
  }
  return index;
}

export function createWorld() {
  const world = {
    screen: SCREEN_TITLE,
    result: null, // 'escaped' | 'caught' once the run ends
    time: 0,
    distance: 0,
    bonus: 0,
    lives: RUN.lives,
    speed: RUN.baseSpeed,
    stageIndex: 0,
    farmerGap: FARMER.startGap,
    farmerMode: 'chase', // 'chase' | 'search'
    farmerSearchT: 0,
    turkey: {
      x: TURKEY.startX,
      y: GROUND_Y - TURKEY.height,
      vy: 0,
      onGround: true,
      ducking: false,
      invuln: 0,
      runPhase: 0,
      inMud: false,
    },
    obstacles: [],
    pickups: [],
    particles: [],
    leaves: [],
    messages: [],
    spawnT: 1.2,
    leafT: 0.4,
    best: 0,
    stats: { stumbles: 0, corns: 0, hides: 0, jumps: 0 },
    flash: 0,
    banner: null,
    bannerT: 0,
  };
  return world;
}

export function resetWorld(world) {
  const fresh = createWorld();
  fresh.best = world.best;
  Object.assign(world, fresh);
  world.screen = SCREEN_PLAY;
}

export function scoreOf(world) {
  return Math.floor(world.distance) * RUN.metreScore + world.bonus;
}

function addMessage(world, text, x, y) {
  world.messages.push({ text, x, y, t: 0, life: 1.4 });
  if (world.messages.length > 6) world.messages.shift();
}

function spawnHazard(world) {
  const stage = STAGES[world.stageIndex];
  const kind = stage.hazards[Math.floor(Math.random() * stage.hazards.length)];
  const def = HAZARDS[kind];
  const x = VIEW.width + rand(40, 260);
  if (kind === 'knife') {
    world.obstacles.push({
      kind, x: rand(560, 1120), y: -90, vy: 0, width: def.width, height: def.height,
      stuck: 0, landed: false, passed: false, hidden: false,
    });
    return;
  }
  world.obstacles.push({
    kind, x, y: GROUND_Y - def.height, vy: 0, width: def.width, height: def.height,
    stuck: 0, passed: false, hidden: false,
  });
  // Corn often arcs over a low hazard; a feather sometimes floats high.
  if (Math.random() < 0.55) {
    const arcY = kind === 'fence' || kind === 'hay' ? GROUND_Y - 190 : GROUND_Y - 90;
    for (let i = 0; i < 3; i += 1) {
      world.pickups.push({
        kind: 'corn', x: x + 10 + i * 44, y: arcY + (i === 1 ? -26 : 0),
        width: PICKUPS.corn.width, height: PICKUPS.corn.height, taken: false,
      });
    }
  } else if (Math.random() < 0.14) {
    world.pickups.push({
      kind: 'feather', x: x + 30, y: GROUND_Y - 260,
      width: PICKUPS.feather.width, height: PICKUPS.feather.height, taken: false,
    });
  }
}

function burst(world, x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    world.particles.push({
      x, y, vx: rand(-160, 160), vy: rand(-260, -40),
      t: 0, life: rand(0.4, 0.9), color, size: rand(3, 8),
    });
  }
}

function hurtTurkey(world, sfx, obstacle) {
  const t = world.turkey;
  if (t.invuln > 0) return;
  world.lives -= 1;
  world.stats.stumbles += 1;
  t.invuln = RUN.invulnSeconds;
  world.farmerGap = Math.max(FARMER.caughtGap + 6, world.farmerGap - FARMER.hitCloses);
  world.flash = 0.35;
  burst(world, t.x + 40, t.y + 20, '#ffffff', 14);
  burst(world, t.x + 40, t.y + 20, '#8a5a2b', 10);
  sfx.thud();
  addMessage(world, 'OUCH!', t.x + 10, t.y - 30);
  if (obstacle) obstacle.passed = true;
  if (world.lives <= 0) endRun(world, sfx, 'caught');
}

function endRun(world, sfx, result) {
  world.screen = SCREEN_OVER;
  world.result = result;
  const score = scoreOf(world);
  if (score > world.best) world.best = score;
  if (result === 'escaped') {
    sfx.fanfare();
    addMessage(world, 'FREE AT LAST!', 480, 260);
  } else {
    sfx.caught();
  }
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function turkeyBox(world) {
  const t = world.turkey;
  const h = t.ducking ? TURKEY.duckHeight : TURKEY.height;
  return { x: t.x + 6, y: t.y + (TURKEY.height - h), width: TURKEY.width - 12, height: h };
}

// One fixed step of the run. `ctl` is {left,right,duck,jump} and
// `sfx` the sound callbacks. Returns nothing; the screen is read back.
export function stepWorld(world, dt, ctl, sfx) {
  if (world.screen !== SCREEN_PLAY) return;
  world.time += dt;
  const t = world.turkey;

  // --- the turkey ---
  if (ctl.left) t.x = Math.max(TURKEY.xMin, t.x - TURKEY.runSpeed * dt);
  if (ctl.right) t.x = Math.min(TURKEY.xMax, t.x + TURKEY.runSpeed * dt);
  t.ducking = ctl.duck && t.onGround;
  if (ctl.jump && t.onGround && !t.ducking) {
    t.vy = TURKEY.jumpVelocity;
    t.onGround = false;
    world.stats.jumps += 1;
    sfx.jump();
    burst(world, t.x + 30, GROUND_Y, '#d9c39a', 6);
  }
  if (!t.onGround) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= GROUND_Y - TURKEY.height) {
      t.y = GROUND_Y - TURKEY.height;
      t.vy = 0;
      t.onGround = true;
      burst(world, t.x + 30, GROUND_Y, '#d9c39a', 4);
    }
  }
  t.runPhase += dt * (t.onGround ? 14 : 4);
  if (t.invuln > 0) t.invuln -= dt;
  if (world.flash > 0) world.flash -= dt;

  // --- the world scrolls, the turkey runs ---
  const stage = STAGES[world.stageIndex];
  const mudSlow = t.inMud ? 0.55 : 1;
  world.speed = Math.min(RUN.maxSpeed, RUN.baseSpeed + world.distance * RUN.speedPerMetre) * mudSlow;
  const scroll = world.speed * dt;
  world.distance += scroll / 46; // ~46 px on screen is a metre of farm

  // Stage changes: farmyard -> barn -> kitchen, harder each time.
  const nextStage = stageFor(world.distance);
  if (nextStage !== world.stageIndex) {
    world.stageIndex = nextStage;
    const name = STAGES[nextStage].name;
    world.banner = nextStage === 2
      ? 'THE KITCHEN — dodge the oven and the carving knife!'
      : 'THE BARN — the farmer is getting serious!';
    world.bannerT = 2.6;
    addMessage(world, name, 560, 200);
    sfx.gobble();
  }
  if (world.bannerT > 0) world.bannerT -= dt;

  // --- the farmer: chase, search, corner ---
  if (world.farmerMode === 'search') {
    world.farmerSearchT -= dt;
    world.farmerGap = Math.min(FARMER.maxGap, world.farmerGap + 26 * dt);
    if (world.farmerSearchT <= 0) world.farmerMode = 'chase';
  } else {
    world.farmerGap += FARMER.driftAway * dt;
    if (world.stageIndex === 2) world.farmerGap -= FARMER.kitchenCloses * dt;
    if (t.inMud) world.farmerGap -= 30 * dt;
  }
  world.farmerGap = Math.min(FARMER.maxGap, world.farmerGap);
  if (world.farmerGap <= FARMER.caughtGap) {
    endRun(world, sfx, 'caught');
    return;
  }

  // --- spawning ---
  world.spawnT -= dt;
  if (world.spawnT <= 0) {
    spawnHazard(world);
    const [lo, hi] = stage.spawnEvery;
    world.spawnT = rand(lo, hi) * (RUN.baseSpeed / world.speed + 0.55);
  }

  // --- obstacles ---
  const box = turkeyBox(world);
  t.inMud = false;
  for (const ob of world.obstacles) {
    if (ob.kind === 'knife') {
      if (ob.landed) {
        ob.stuck -= dt;
        if (ob.stuck <= 0) ob.gone = true;
      } else {
        ob.vy += 2600 * dt;
        ob.y += ob.vy * dt;
        if (ob.y >= GROUND_Y - ob.height) {
          ob.y = GROUND_Y - ob.height;
          ob.landed = true;
          ob.stuck = 1.1;
        }
      }
    } else {
      ob.x -= scroll * (ob.kind === 'pumpkin' ? 1.2 : 1);
    }
    if (ob.x + ob.width < -80) ob.gone = true;
    if (ob.gone) continue;

    if (!ob.passed && ob.x + ob.width < t.x) {
      ob.passed = true;
      world.bonus += HAZARDS[ob.kind].score;
    }
    if (boxesOverlap(box, ob)) {
      if (ob.kind === 'mud') {
        t.inMud = true;
        continue;
      }
      if (ob.kind === 'hay' && t.ducking && world.farmerGap < 210 && !ob.hidden) {
        // Hiding! The farmer loses the trail and starts searching.
        ob.hidden = true;
        world.stats.hides += 1;
        world.farmerMode = 'search';
        world.farmerSearchT = 2.2;
        world.farmerGap = Math.min(FARMER.maxGap, world.farmerGap + FARMER.searchBonus);
        world.bonus += 60;
        sfx.hide();
        addMessage(world, 'HIDDEN! +60', t.x, t.y - 40);
        continue;
      }
      hurtTurkey(world, sfx, ob);
      if (world.screen !== SCREEN_PLAY) return;
    }
  }
  world.obstacles = world.obstacles.filter((o) => !o.gone && o.x + o.width > -120);

  // --- pickups ---
  for (const p of world.pickups) {
    p.x -= scroll;
    if (p.taken || p.x < -60) continue;
    if (boxesOverlap(box, p)) {
      p.taken = true;
      world.bonus += p.kind === 'corn' ? PICKUPS.corn.score : PICKUPS.feather.score;
      if (p.kind === 'corn') {
        world.stats.corns += 1;
        sfx.pickup();
        addMessage(world, `+${PICKUPS.corn.score}`, p.x, p.y - 14);
      } else {
        sfx.feather();
        world.farmerGap = Math.min(FARMER.maxGap, world.farmerGap + 55);
        addMessage(world, `GOLDEN FEATHER +${PICKUPS.feather.score}`, p.x - 40, p.y - 14);
      }
      burst(world, p.x + 15, p.y + 15, p.kind === 'corn' ? '#ffd23f' : '#fff3b0', 8);
    }
  }
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -60);

  // --- dust, leaves and floating messages ---
  if (t.onGround && Math.random() < dt * 22) {
    world.particles.push({
      x: t.x + 12, y: GROUND_Y - 4, vx: rand(-40, -10), vy: rand(-50, -10),
      t: 0, life: rand(0.3, 0.6), color: '#d9c39a', size: rand(3, 6),
    });
  }
  world.leafT -= dt;
  if (world.leafT <= 0) {
    world.leafT = rand(0.25, 0.7);
    world.leaves.push({
      x: VIEW.width + 20, y: rand(40, 420), vx: rand(-70, -40), vy: rand(14, 40),
      t: 0, life: rand(4, 7), color: ['#d97b29', '#e8a33d', '#b8452a'][Math.floor(Math.random() * 3)],
      size: rand(5, 9), spin: rand(-2, 2), angle: rand(0, 6),
    });
  }
  for (const p of world.particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
  }
  world.particles = world.particles.filter((p) => p.t < p.life);
  for (const l of world.leaves) {
    l.t += dt;
    l.x += l.vx * dt;
    l.y += l.vy * dt;
    l.angle += l.spin * dt;
  }
  world.leaves = world.leaves.filter((l) => l.t < l.life && l.x > -30);
  for (const m of world.messages) {
    m.t += dt;
    m.y -= 26 * dt;
  }
  world.messages = world.messages.filter((m) => m.t < m.life);

  // --- escape? ---
  if (world.distance >= RUN.escapeDistance) {
    endRun(world, sfx, 'escaped');
  }
}

// A simple autopilot for the screenshot scenes: it plays the real
// rules forward, steering toward corn and away from trouble. It jumps
// by time-to-impact, not by distance, so a fast pumpkin gets an
// earlier jump than a slow fence.
export function autopilot(world, skill) {
  const t = world.turkey;
  const ctl = { left: false, right: false, duck: false, jump: false };
  let nearest = null;
  let nearestDist = Infinity;
  for (const ob of world.obstacles) {
    if (ob.gone) continue;
    const d = ob.x - (t.x + TURKEY.width);
    if (d > -40 && d < nearestDist) {
      nearestDist = d;
      nearest = ob;
    }
  }
  let cornX = null;
  for (const p of world.pickups) {
    if (!p.taken && p.kind === 'corn' && p.x > t.x) {
      cornX = p.x;
      break;
    }
  }
  if (nearest) {
    if (nearest.kind === 'knife' && !nearest.landed) {
      // A falling knife: get out from under it, fast.
      const centre = nearest.x + nearest.width / 2;
      if (Math.abs(centre - (t.x + 37)) < 120 && nearest.y > 60) {
        if (centre > t.x + 37) ctl.left = true;
        else ctl.right = true;
      }
    } else if (nearest.kind === 'hay' && nearestDist < 70 && world.farmerGap < 210 && t.onGround) {
      ctl.duck = true;
    } else {
      // Jump late, not early: the turkey must still be above the
      // hazard when it finishes passing underneath. Wide hazards
      // (hay, oven) need a later jump than narrow ones. Mud is
      // jumped too — wading through it lets the farmer close in.
      const wide = nearest.kind === 'hay' || nearest.kind === 'oven';
      const approach = nearest.kind === 'pumpkin' ? world.speed * 1.2 : world.speed;
      const timeToImpact = nearestDist / Math.max(1, approach);
      if (timeToImpact < (wide ? 0.3 : 0.42) * skill && t.onGround) {
        ctl.jump = true;
      }
    }
  }
  if (!ctl.left && !ctl.right && cornX !== null) {
    const centre = t.x + 37;
    if (cornX > centre + 24) ctl.right = true;
    else if (cornX < centre - 24) ctl.left = true;
  }
  return ctl;
}
