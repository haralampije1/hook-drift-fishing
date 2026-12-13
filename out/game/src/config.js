// Game constants and configuration

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const STEP = 1 / 60;
export const MAX_FRAME = 0.25;

export const SPOTS = [
  { id: 'lake', name: 'Whispering Lake', depth: 12, flow: 0.1, fishPop: ['bass', 'trout', 'pike', 'perch'], unlock: 0 },
  { id: 'river', name: 'Silverrun River', depth: 8, flow: 0.4, fishPop: ['trout', 'salmon', 'bass', 'catfish'], unlock: 50 },
  { id: 'ocean', name: 'Open Ocean', depth: 30, flow: 0.6, fishPop: ['tuna', 'marlin', 'mahi', 'wahoo'], unlock: 200 },
];

export const FISH_SPECIES = {
  bass: { name: 'Largemouth Bass', minW: 0.5, maxW: 5, fight: 0.6, value: 10, color: '#4a5d3a', pattern: 'stripes', depthMin: 2, depthMax: 8, activeHours: [5, 10, 16, 20] },
  trout: { name: 'Rainbow Trout', minW: 0.3, maxW: 3, fight: 0.7, value: 15, color: '#8b7d5c', pattern: 'spots', depthMin: 3, depthMax: 10, activeHours: [5, 9, 17, 19] },
  pike: { name: 'Northern Pike', minW: 1, maxW: 12, fight: 0.8, value: 25, color: '#3d5a3d', pattern: 'stripes', depthMin: 4, depthMax: 12, activeHours: [6, 10, 16, 18] },
  perch: { name: 'Yellow Perch', minW: 0.2, maxW: 1.5, fight: 0.4, value: 8, color: '#d4a537', pattern: 'stripes', depthMin: 2, depthMax: 8, activeHours: [7, 11, 15, 18] },
  salmon: { name: 'Atlantic Salmon', minW: 2, maxW: 15, fight: 0.9, value: 40, color: '#a08a6a', pattern: 'spots', depthMin: 5, depthMax: 15, activeHours: [5, 8, 17, 19] },
  catfish: { name: 'Channel Catfish', minW: 1, maxW: 20, fight: 0.5, value: 20, color: '#4a4a5a', pattern: 'solid', depthMin: 6, depthMax: 20, activeHours: [20, 23, 0, 4] },
  tuna: { name: 'Yellowfin Tuna', minW: 10, maxW: 80, fight: 1.0, value: 100, color: '#2a3a4a', pattern: 'solid', depthMin: 15, depthMax: 30, activeHours: [10, 14, 16, 18] },
  marlin: { name: 'Blue Marlin', minW: 50, maxW: 400, fight: 1.0, value: 500, color: '#1a2a4a', pattern: 'stripes', depthMin: 20, depthMax: 30, activeHours: [11, 15, 17, 19] },
  mahi: { name: 'Mahi-Mahi', minW: 3, maxW: 20, fight: 0.8, value: 60, color: '#2a7a4a', pattern: 'spots', depthMin: 10, depthMax: 25, activeHours: [10, 14, 16, 18] },
  wahoo: { name: 'Wahoo', minW: 5, maxW: 40, fight: 0.9, value: 80, color: '#1a4a6a', pattern: 'stripes', depthMin: 15, depthMax: 30, activeHours: [9, 13, 15, 17] },
};

export const RODS = [
  { id: 'starter', name: 'Willow Branch', power: 0.5, sensitivity: 0.5, price: 0 },
  { id: 'fiberglass', name: 'Fiberglass Classic', power: 0.7, sensitivity: 0.6, price: 50 },
  { id: 'graphite', name: 'Graphite Pro', power: 0.85, sensitivity: 0.8, price: 200 },
  { id: 'carbon', name: 'Carbon X1', power: 1.0, sensitivity: 1.0, price: 500 },
];

export const LINES = [
  { id: 'mono6', name: '6lb Mono', strength: 6, stretch: 0.3, visibility: 0.4, price: 0 },
  { id: 'mono12', name: '12lb Mono', strength: 12, stretch: 0.25, visibility: 0.3, price: 30 },
  { id: 'braid20', name: '20lb Braid', strength: 20, stretch: 0.05, visibility: 0.6, price: 100 },
  { id: 'braid50', name: '50lb Braid', strength: 50, stretch: 0.02, visibility: 0.5, price: 300 },
];

export const LURES = [
  { id: 'worm', name: 'Nightcrawler', type: 'bait', attract: { bass: 1.2, trout: 1.1, catfish: 1.3, perch: 1.1 }, price: 5 },
  { id: 'spinner', name: 'Silver Spinner', type: 'lure', attract: { bass: 1.1, trout: 1.3, pike: 1.2, salmon: 1.1 }, price: 15 },
  { id: 'crankbait', name: 'Deep Crankbait', type: 'lure', attract: { bass: 1.3, pike: 1.1, trout: 0.9 }, price: 25 },
  { id: 'jig', name: 'Leadhead Jig', type: 'lure', attract: { bass: 1.0, trout: 1.0, walleye: 1.2, perch: 1.2 }, price: 20 },
  { id: 'popper', name: 'Surface Popper', type: 'topwater', attract: { bass: 1.4, pike: 1.2 }, price: 30 },
  { id: 'trolling', name: 'Trolling Feather', type: 'troll', attract: { tuna: 1.3, marlin: 1.2, mahi: 1.4, wahoo: 1.3 }, price: 100 },
];

export const SCREENS = { TITLE: 0, PLAY: 1, PAUSED: 2, OVER: 3, SHOP: 4, LOG: 5, SPOT_SELECT: 6 };

export const ACTION = { CAST: 1, REEL: 2, PAUSE: 4, CONFIRM: 8, BACK: 16, LEFT: 32, RIGHT: 64, UP: 128, DOWN: 256 };

export const EVENT = { BITE: 1, HOOKED: 2, LANDED: 4, LOST: 8, LINE_SNAP: 16 };

export const TIME_OF_DAY = ['Dawn', 'Morning', 'Midday', 'Afternoon', 'Evening', 'Night'];
export const HOUR_TO_TOD = [5,5,5,5,0,0,0,1,1,1,1,2,2,2,2,2,2,3,3,3,4,4,5,5];

export const BEST_KEY = 'hook_drift_best';
export const SAVE_KEY = 'hook_drift_save';