// Gobble Dash — tuning constants for the turkey escape.
// One clear job: every number that shapes how the run feels lives here.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 612;

export const TURKEY = {
  xMin: 110,
  xMax: 520,
  startX: 250,
  width: 74,
  height: 66,
  duckHeight: 40,
  runSpeed: 380,
  jumpVelocity: -860,
  gravity: 1900,
};

export const FARMER = {
  startGap: 230, // pixels behind the turkey when a run begins
  caughtGap: 34, // gap at or below this means the farmer grabs the turkey
  maxGap: 300, // the farmer never falls further behind than this
  driftAway: 7, // px/s the turkey pulls ahead while running clean
  hitCloses: 75, // px the farmer gains when the turkey stumbles
  searchBonus: 70, // px the turkey gains when the farmer loses the trail
  kitchenCloses: 6, // extra px/s the farmer gains in the kitchen stage
};

export const RUN = {
  baseSpeed: 300, // world scroll px/s at the farmyard gate
  maxSpeed: 560,
  speedPerMetre: 0.16, // the run gets faster the further the turkey gets
  escapeDistance: 1000, // metres to the Thanksgiving-free horizon
  lives: 3,
  invulnSeconds: 1.6,
  cornScore: 50,
  featherScore: 150,
  metreScore: 10,
};

// The run grows harder from the farmyard to the kitchen. Each stage
// names its palette, its hazards and how often they arrive.
export const STAGES = [
  {
    name: 'FARMYARD',
    from: 0,
    skyTop: '#f7b733',
    skyBottom: '#fde9c8',
    ground: '#a4713b',
    grass: '#7fae4c',
    hazards: ['fence', 'hay', 'mud', 'pumpkin'],
    spawnEvery: [1.25, 1.85],
  },
  {
    name: 'THE BARN',
    from: 320,
    skyTop: '#8a5a3b',
    skyBottom: '#e8b07d',
    ground: '#6e4a2f',
    grass: '#8a6d3b',
    hazards: ['fence', 'hay', 'mud', 'pumpkin', 'knife'],
    spawnEvery: [0.95, 1.45],
  },
  {
    name: 'THE KITCHEN',
    from: 680,
    skyTop: '#c96f3f',
    skyBottom: '#f6d9a8',
    ground: '#8c5a33',
    grass: '#b98a4e',
    hazards: ['fence', 'hay', 'mud', 'pumpkin', 'knife', 'oven'],
    spawnEvery: [0.8, 1.25],
  },
];

// Sizes and behaviours of everything the turkey can meet.
export const HAZARDS = {
  fence: { width: 34, height: 52, score: 20 },
  hay: { width: 76, height: 62, score: 20, hideable: true },
  mud: { width: 130, height: 14, score: 10, slows: true },
  pumpkin: { width: 52, height: 52, score: 30, rolls: true },
  knife: { width: 26, height: 74, score: 40, falls: true },
  oven: { width: 120, height: 84, score: 50 },
};

export const PICKUPS = {
  corn: { width: 34, height: 46, score: RUN.cornScore },
  feather: { width: 30, height: 34, score: RUN.featherScore },
};
