// Game world simulation: fish, casting, fighting, time, economy

import { SPOTS, FISH_SPECIES, RODS, LINES, LURES, SCREENS, ACTION, EVENT, TIME_OF_DAY, HOUR_TO_TOD, SAVE_KEY } from './config.js';

export function createWorld(random) {
  // Persistent state
  let save = loadSave();
  let money = save.money ?? 0;
  let totalCaught = save.totalCaught ?? 0;
  let bestFish = save.bestFish ?? { weight: 0, species: '', spot: '' };
  let rodIndex = save.rodIndex ?? 0;
  let lineIndex = save.lineIndex ?? 0;
  let lureIndex = save.lureIndex ?? 0;
  let spotIndex = save.spotIndex ?? 0;
  let unlockedSpots = save.unlockedSpots ?? [0];
  let log = save.log ?? [];
  let day = save.day ?? 1;
  let hour = save.hour ?? 6;
  let minute = save.minute ?? 0;

  // Session state
  let state = {
    screen: SCREENS.TITLE,
    casting: false,
    castPower: 0,
    castAngle: 0,
    bobber: null, // { x, y, targetX, targetY, depth, settleTime }
    line: null,   // { points: [{x,y}], tension, length }
    fish: null,   // { species, weight, x, y, depth, fight, stamina, hooked }
    fight: null,  // { tension, fishPull, playerPull, fatigue, phase }
    catchResult: null,
    particles: [],
    ripples: [],
    notifications: [],
    ui: { selected: 0, scroll: 0 },
  };

  const spot = SPOTS[spotIndex];
  const rod = RODS[rodIndex];
  const line = LINES[lineIndex];
  const lure = LURES[lureIndex];

  function loadSave() {
    try {
      const data = window.localStorage.getItem(SAVE_KEY);
      return data ? JSON.parse(data) : {};
    } catch { return {}; }
  }

  function saveGame() {
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({
        money, totalCaught, bestFish, rodIndex, lineIndex, lureIndex, spotIndex,
        unlockedSpots, log, day, hour, minute,
      }));
    } catch {}
  }

  function getTOD() {
    return TIME_OF_DAY[HOUR_TO_TOD[hour]];
  }

  function advanceTime(minutes) {
    minute += minutes;
    while (minute >= 60) { minute -= 60; hour = (hour + 1) % 24; }
    if (hour === 6 && minute === 0) { day++; }
  }

  function addNotification(text, duration = 3000) {
    state.notifications.push({ text, time: duration, maxTime: duration });
  }

  function getActiveFish() {
    const spot = SPOTS[spotIndex];
    const tod = getTOD();
    return spot.fishPop.filter(id => {
      const fs = FISH_SPECIES[id];
      return fs.activeHours.some((h, i) => i % 2 === 0 ? hour >= h : hour <= h);
    });
  }

  function spawnFish() {
    const active = getActiveFish();
    if (active.length === 0) return null;
    const speciesId = random.pick(active);
    const fs = FISH_SPECIES[speciesId];
    const weight = fs.minW + random.next() * (fs.maxW - fs.minW);
    const depth = fs.depthMin + random.next() * (fs.depthMax - fs.depthMin);
    return {
      species: speciesId,
      weight,
      maxWeight: fs.maxW,
      fight: fs.fight,
      value: Math.round(fs.value * (0.5 + weight / fs.maxW * 1.5)),
      color: fs.color,
      pattern: fs.pattern,
      x: random.nextFloat(0.2, 0.8),
      y: depth / spot.depth,
      depth,
      stamina: 1,
      hooked: false,
      biteTime: 0,
    };
  }

  function cast(angle, power) {
    if (state.casting || state.bobber || state.fish) return false;
    state.casting = true;
    state.castAngle = angle;
    state.castPower = power;
    const dist = 0.3 + power * 0.7;
    const targetX = 0.5 + Math.cos(angle) * dist;
    const targetY = 0.15 + Math.sin(angle) * dist * 0.5;
    const depth = spot.depth * (0.2 + power * 0.8);
    state.bobber = { x: 0.5, y: 0.15, targetX, targetY, depth, settleTime: 0, flying: true };
    state.line = { points: [{x:0.5,y:0.15}], tension: 0, length: 0 };
    return true;
  }

  function updateBobber(dt) {
    if (!state.bobber) return;
    const b = state.bobber;
    if (b.flying) {
      const dx = b.targetX - b.x;
      const dy = b.targetY - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.02) {
        b.flying = false;
        b.settleTime = 0;
        addRipple(b.targetX, b.targetY, 0.05);
      } else {
        b.x += dx * 0.1;
        b.y += dy * 0.1;
      }
    } else {
      b.settleTime += dt;
      b.y = b.targetY + Math.sin(b.settleTime * 3) * 0.005;
      if (b.settleTime > 2 && !state.fish && random.next() < 0.001 * lureBonus()) {
        const fish = spawnFish();
        if (fish) {
          fish.x = b.targetX;
          fish.y = b.depth / spot.depth;
          fish.biteTime = 3 + random.next() * 5;
          state.fish = fish;
        }
      }
    }
    updateLine();
  }

  function lureBonus() {
    if (!state.bobber || !state.fish) return 1;
    const fs = FISH_SPECIES[state.fish.species];
    return lure.attract[state.fish.species] ?? 1;
  }

  function updateLine() {
    if (!state.bobber || !state.line) return;
    const b = state.bobber;
    const points = [{x: 0.5, y: 0.1}];
    const segments = 12;
    for (let i = 1; i <= segments; i++) {
      const t = i / segments;
      const x = 0.5 + (b.x - 0.5) * t + Math.sin(t * Math.PI + Date.now() * 0.001) * 0.01 * (1 - t);
      const y = 0.1 + (b.y - 0.1) * t;
      points.push({x, y});
    }
    state.line.points = points;
    state.line.length = segments;
  }

  function addRipple(x, y, size) {
    state.ripples.push({ x, y, size, life: 1, maxSize: size * 3 });
  }

  function updateParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.size += dt * 0.5;
      r.life -= dt * 0.5;
      if (r.life <= 0) state.ripples.splice(i, 1);
    }
  }

  function updateFish(dt) {
    if (!state.fish) return;
    const f = state.fish;
    if (!f.hooked) {
      f.biteTime -= dt;
      if (f.biteTime <= 0) {
        f.hooked = true;
        f.fight = FISH_SPECIES[f.species].fight * (0.5 + f.weight / f.maxWeight);
        state.fight = { tension: 0, fishPull: 0, playerPull: 0, fatigue: 0, phase: 'strike' };
        addNotification('BITE! Reel to set hook!');
      }
    } else if (state.fight) {
      updateFight(dt);
    }
  }

  function updateFight(dt) {
    const fg = state.fight;
    const f = state.fish;
    const rod = RODS[rodIndex];
    const line = LINES[lineIndex];

    fg.fishPull = f.fight * (1 - f.stamina) * (1 + fg.fatigue * 0.5);
    fg.tension += (fg.fishPull - fg.playerPull * rod.power * 1.5) * dt * 5;
    fg.tension = Math.max(0, Math.min(1, fg.tension));
    fg.fatigue += dt * 0.1;

    f.stamina = Math.max(0, f.stamina - fg.tension * dt * 0.3);

    if (fg.tension > line.strength / 50) {
      loseFish('Line snapped!');
      return;
    }
    if (f.stamina <= 0) {
      landFish();
      return;
    }
    if (fg.tension > 0.9 && random.next() < dt * 2) {
      loseFish('Hook pulled free!');
      return;
    }
  }

  function applyPlayerPull(pull) {
    if (state.fight) state.fight.playerPull = Math.max(0, Math.min(1, pull));
  }

  function reelIn() {
    if (state.bobber && !state.fish) {
      const b = state.bobber;
      const dx = 0.5 - b.x;
      const dy = 0.15 - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.05) {
        state.bobber = null;
        state.line = null;
        addNotification('Recast');
      } else {
        b.x += dx * 0.05;
        b.y += dy * 0.05;
        updateLine();
      }
    }
  }

  function landFish() {
    const f = state.fish;
    const fs = FISH_SPECIES[f.species];
    money += f.value;
    totalCaught++;
    log.unshift({ species: f.species, name: fs.name, weight: f.weight, value: f.value, spot: spot.id, day, hour, minute });
    if (log.length > 50) log.pop();
    if (f.weight > bestFish.weight) bestFish = { weight: f.weight, species: f.species, spot: spot.id };
    checkUnlocks();
    state.catchResult = { species: f.species, name: fs.name, weight: f.weight, value: f.value, trophy: f.weight > fs.maxW * 0.8 };
    state.fish = null;
    state.fight = null;
    state.bobber = null;
    state.line = null;
    addNotification(`Landed ${fs.name} ${f.weight.toFixed(1)}kg - $${f.value}!`);
    saveGame();
    return EVENT.LANDED;
  }

  function loseFish(reason) {
    state.fish = null;
    state.fight = null;
    state.bobber = null;
    state.line = null;
    addNotification(reason);
    return EVENT.LOST;
  }

  function checkUnlocks() {
    for (let i = 0; i < SPOTS.length; i++) {
      if (!unlockedSpots.includes(i) && totalCaught >= SPOTS[i].unlock) {
        unlockedSpots.push(i);
        addNotification(`New spot unlocked: ${SPOTS[i].name}!`);
      }
    }
  }

  function buyRod(index) {
    const rod = RODS[index];
    if (index <= rodIndex || money < rod.price) return false;
    money -= rod.price;
    rodIndex = index;
    saveGame();
    addNotification(`Bought ${rod.name}!`);
    return true;
  }

  function buyLine(index) {
    const line = LINES[index];
    if (index <= lineIndex || money < line.price) return false;
    money -= line.price;
    lineIndex = index;
    saveGame();
    addNotification(`Bought ${line.name}!`);
    return true;
  }

  function buyLure(index) {
    const lure = LURES[index];
    if (money < lure.price) return false;
    money -= lure.price;
    lureIndex = index;
    saveGame();
    addNotification(`Bought ${lure.name}!`);
    return true;
  }

  function selectSpot(index) {
    if (!unlockedSpots.includes(index)) return false;
    spotIndex = index;
    saveGame();
    addNotification(`Traveling to ${SPOTS[index].name}...`);
    return true;
  }

  function step(dt, inputDir, isTitle) {
    if (isTitle) {
      // Ambient particles on title
      if (random.next() < 0.02) {
        state.particles.push({ x: random.next(), y: random.next(), vx: (random.next()-0.5)*0.1, vy: -0.05, life: 5, color: '#4488aa' });
      }
      updateParticles(dt);
      return 0;
    }

    advanceTime(dt * 60 * 0.5); // 30 min per game second

    updateParticles(dt);
    updateFish(dt);
    updateBobber(dt);

    // Handle input
    if (inputDir & ACTION.CAST && !state.casting && !state.bobber && !state.fish) {
      const angle = (random.next() - 0.5) * 0.5; // slight randomness
      cast(angle, 0.5 + random.next() * 0.5);
    }
    if (inputDir & ACTION.REEL) {
      reelIn();
      if (state.fight) applyPlayerPull(1);
    }
    if (inputDir & ACTION.LEFT && state.fight) applyPlayerPull(0.5);
    if (inputDir & ACTION.RIGHT && state.fight) applyPlayerPull(0.5);

    // Notifications
    for (let i = state.notifications.length - 1; i >= 0; i--) {
      state.notifications[i].time -= dt * 1000;
      if (state.notifications[i].time <= 0) state.notifications.splice(i, 1);
    }

    // UI state for menus
    if (state.screen === SCREENS.SHOP) {
      if (inputDir & ACTION.UP) state.ui.selected = Math.max(0, state.ui.selected - 1);
      if (inputDir & ACTION.DOWN) state.ui.selected = Math.min(8, state.ui.selected + 1);
      if (inputDir & ACTION.CONFIRM) handleShopBuy();
      if (inputDir & ACTION.BACK) state.screen = SCREENS.PLAY;
    } else if (state.screen === SCREENS.LOG) {
      if (inputDir & ACTION.UP) state.ui.scroll = Math.max(0, state.ui.scroll - 1);
      if (inputDir & ACTION.DOWN) state.ui.scroll = Math.min(Math.max(0, log.length - 5), state.ui.scroll + 1);
      if (inputDir & ACTION.BACK) state.screen = SCREENS.PLAY;
    } else if (state.screen === SCREENS.SPOT_SELECT) {
      if (inputDir & ACTION.UP) state.ui.selected = Math.max(0, state.ui.selected - 1);
      if (inputDir & ACTION.DOWN) state.ui.selected = Math.min(SPOTS.length - 1, state.ui.selected + 1);
      if (inputDir & ACTION.CONFIRM) { selectSpot(state.ui.selected); state.screen = SCREENS.PLAY; }
      if (inputDir & ACTION.BACK) state.screen = SCREENS.PLAY;
    }

    return 0;
  }

  function handleShopBuy() {
    const sel = state.ui.selected;
    if (sel < RODS.length) buyRod(sel);
    else if (sel < RODS.length + LINES.length) buyLine(sel - RODS.length);
    else buyLure(sel - RODS.length - LINES.length);
  }

  function reset() {
    state.casting = false;
    state.castPower = 0;
    state.castAngle = 0;
    state.bobber = null;
    state.line = null;
    state.fish = null;
    state.fight = null;
    state.catchResult = null;
    state.particles = [];
    state.ripples = [];
    state.notifications = [];
  }

  function getState() {
    return {
      ...state,
      money,
      totalCaught,
      bestFish,
      rod: RODS[rodIndex],
      line: LINES[lineIndex],
      lure: LURES[lureIndex],
      spot: SPOTS[spotIndex],
      spotIndex,
      unlockedSpots,
      log,
      day,
      hour,
      minute,
      tod: getTOD(),
    };
  }

  return { step, getState, reset, saveGame };
}