// Renderer: water, sky, fish, line, UI, particles

import { CANVAS_W, CANVAS_H, SCREENS, SPOTS, FISH_SPECIES, RODS, LINES, LURES, TIME_OF_DAY } from './config.js';

const SKY_COLORS = {
  Dawn:    { top: '#1a2a4a', horizon: '#ff6b35', water: '#2a3a5a' },
  Morning: { top: '#2a4a7a', horizon: '#ffaa44', water: '#3a5a8a' },
  Midday:  { top: '#3a7aca', horizon: '#88ccee', water: '#4a8acc' },
  Afternoon:{ top: '#4a8ad4', horizon: '#ffcc66', water: '#5a9add' },
  Evening: { top: '#5a6a9a', horizon: '#ff8844', water: '#4a5a8a' },
  Night:   { top: '#0a1a3a', horizon: '#224466', water: '#1a2a4a' },
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  let time = 0;

  function draw(state, screen, best) {
    time += 1/60;
    const s = state;
    const spot = SPOTS[s.spotIndex];
    const todColors = SKY_COLORS[s.tod];

    // Clear
    ctx.fillStyle = '#0a0f1a';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Sky gradient
    drawSky(todColors, s.hour);

    // Sun/moon
    drawCelestial(todColors, s.hour);

    // Distant terrain
    drawTerrain(spot, todColors);

    // Water
    drawWater(todColors, time, spot);

    // Bobber and line
    if (s.bobber) drawBobberAndLine(s.bobber, s.line);

    // Fish
    if (s.fish) drawFish(s.fish, s.fight);

    // Particles and ripples
    drawParticles(s.particles);
    drawRipples(s.ripples);

    // UI
    drawHUD(s, spot, todColors);
    drawNotifications(s.notifications);

    // Screens
    if (screen === SCREENS.TITLE) drawTitleScreen(s, best);
    else if (screen === SCREENS.PAUSED) drawPaused();
    else if (screen === SCREENS.OVER) drawGameOver(s);
    else if (screen === SCREENS.SHOP) drawShop(s);
    else if (screen === SCREENS.LOG) drawLog(s);
    else if (screen === SCREENS.SPOT_SELECT) drawSpotSelect(s);

    // Catch result popup
    if (s.catchResult) drawCatchResult(s.catchResult);
  }

  function drawSky(colors, hour) {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H * 0.6);
    grad.addColorStop(0, colors.top);
    grad.addColorStop(0.5, colors.horizon);
    grad.addColorStop(1, colors.water);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H * 0.6);
  }

  function drawCelestial(colors, hour) {
    const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
    const x = CANVAS_W * 0.85 + Math.cos(angle) * 100;
    const y = CANVAS_H * 0.3 - Math.sin(angle) * 150;
    const isDay = hour >= 6 && hour < 20;

    ctx.save();
    if (isDay) {
      // Sun
      const grad = ctx.createRadialGradient(x, y, 0, x, y, 60);
      grad.addColorStop(0, '#fff8cc');
      grad.addColorStop(0.5, '#ffcc00');
      grad.addColorStop(1, 'rgba(255,200,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, 60, 0, Math.PI * 2);
      ctx.fill();
      // Glare on water
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#fff8cc';
      ctx.fillRect(0, CANVAS_H * 0.5, CANVAS_W, 100);
    } else {
      // Moon
      ctx.fillStyle = '#eef';
      ctx.beginPath();
      ctx.arc(x, y, 40, 0, Math.PI * 2);
      ctx.fill();
      // Stars
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 50; i++) {
        const sx = (i * 127) % CANVAS_W;
        const sy = (i * 211) % (CANVAS_H * 0.5);
        ctx.globalAlpha = 0.3 + (i % 7) * 0.1;
        ctx.beginPath();
        ctx.arc(sx, sy, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawTerrain(spot, colors) {
    ctx.fillStyle = spot.id === 'ocean' ? '#1a2a3a' : '#1a3a2a';
    ctx.beginPath();
    ctx.moveTo(0, CANVAS_H * 0.5);
    for (let x = 0; x <= CANVAS_W; x += 20) {
      const h = Math.sin(x * 0.01 + time * 0.1) * 10 + Math.sin(x * 0.03) * 5;
      ctx.lineTo(x, CANVAS_H * 0.5 - 50 - h);
    }
    ctx.lineTo(CANVAS_W, CANVAS_H);
    ctx.lineTo(0, CANVAS_H);
    ctx.fill();
  }

  function drawWater(colors, time, spot) {
    const waterTop = CANVAS_H * 0.5;
    const waterH = CANVAS_H * 0.5;

    // Base water
    const grad = ctx.createLinearGradient(0, waterTop, 0, CANVAS_H);
    grad.addColorStop(0, colors.water);
    grad.addColorStop(1, '#0a1a2a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, waterTop, CANVAS_W, waterH);

    // Waves
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 15; i++) {
      const y = waterTop + i * 30 + Math.sin(time * 2 + i) * 5;
      ctx.beginPath();
      for (let x = 0; x <= CANVAS_W; x += 10) {
        const wave = Math.sin(x * 0.02 + time * 3 + i) * 8;
        ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }

    // Foam lines
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const y = waterTop + 30 + i * 60 + Math.sin(time * 1.5 + i * 2) * 10;
      ctx.beginPath();
      for (let x = 0; x <= CANVAS_W; x += 20) {
        const foam = Math.sin(x * 0.05 + time * 2 + i) * 3;
        if (foam > 0) ctx.lineTo(x, y + foam);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }

    // Underwater haze
    ctx.fillStyle = 'rgba(0,20,40,0.3)';
    ctx.fillRect(0, waterTop, CANVAS_W, waterH);
  }

  function drawBobberAndLine(bobber, line) {
    if (!line) return;
    ctx.save();
    ctx.translate(0, CANVAS_H * 0.5);

    // Line
    ctx.strokeStyle = 'rgba(200,200,200,0.6)';
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    line.points.forEach((p, i) => {
      const px = p.x * CANVAS_W;
      const py = p.y * CANVAS_H * 0.5;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Bobber
    if (bobber) {
      const bx = bobber.x * CANVAS_W;
      const by = bobber.y * CANVAS_H * 0.5;
      ctx.fillStyle = '#ff4444';
      ctx.beginPath();
      ctx.arc(bx, by, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(bx, by, 3, 0, Math.PI * 2);
      ctx.fill();
      // Bobber stem
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by + 8);
      ctx.lineTo(bx, by + 20);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFish(fish, fight) {
    if (!fish) return;
    const fs = FISH_SPECIES[fish.species];
    const x = fish.x * CANVAS_W;
    const y = CANVAS_H * 0.5 + fish.y * CANVAS_H * 0.5;
    const size = 20 + (fish.weight / fs.maxW) * 60;
    const angle = fight ? Math.sin(time * 5) * 0.3 * fight.tension : Math.sin(time * 2 + fish.x * 10) * 0.2;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    // Body
    const grad = ctx.createLinearGradient(-size/2, -size/4, size/2, size/4);
    grad.addColorStop(0, lightenColor(fs.color, 0.3));
    grad.addColorStop(0.5, fs.color);
    grad.addColorStop(1, darkenColor(fs.color, 0.3));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, size/2, size/4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pattern
    if (fs.pattern === 'stripes') {
      ctx.fillStyle = darkenColor(fs.color, 0.5);
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * size * 0.25, 0, size * 0.08, size * 0.3, Math.PI/4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fs.pattern === 'spots') {
      ctx.fillStyle = darkenColor(fs.color, 0.5);
      for (let i = 0; i < 6; i++) {
        const sx = (i * 17) % size - size/2;
        const sy = (i * 23) % (size/2) - size/4;
        ctx.beginPath();
        ctx.arc(sx, sy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(size * 0.3, -size * 0.1, size * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(size * 0.32, -size * 0.1, size * 0.04, 0, Math.PI * 2);
    ctx.fill();

    // Fins
    ctx.fillStyle = 'rgba(100,100,100,0.6)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, -size * 0.15);
    ctx.lineTo(-size * 0.4, -size * 0.4);
    ctx.lineTo(-size * 0.2, -size * 0.1);
    ctx.fill();

    // Tail
    ctx.beginPath();
    ctx.moveTo(-size * 0.5, 0);
    ctx.lineTo(-size * 0.8, -size * 0.25);
    ctx.lineTo(-size * 0.8, size * 0.25);
    ctx.fill();

    // Tension indicator during fight
    if (fight) {
      ctx.fillStyle = fight.tension > 0.7 ? '#ff4444' : fight.tension > 0.4 ? '#ffaa00' : '#44ff44';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`TENSION ${Math.round(fight.tension * 100)}%`, 0, -size - 10);
    }

    ctx.restore();
  }

  function drawParticles(particles) {
    ctx.save();
    ctx.translate(0, CANVAS_H * 0.5);
    particles.forEach(p => {
      ctx.globalAlpha = p.life / 5;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x * CANVAS_W, p.y * CANVAS_H * 0.5, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawRipples(ripples) {
    ctx.save();
    ctx.translate(0, CANVAS_H * 0.5);
    ripples.forEach(r => {
      ctx.globalAlpha = r.life * 0.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x * CANVAS_W, r.y * CANVAS_H * 0.5, r.size * CANVAS_W, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawHUD(s, spot, colors) {
    ctx.save();
    ctx.font = '14px monospace';
    ctx.fillStyle = '#eee';
    ctx.textAlign = 'left';

    // Top bar
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, CANVAS_W, 40);
    ctx.fillStyle = '#fff';
    ctx.fillText(`$${s.money}`, 20, 26);
    ctx.fillText(`${spot.name}`, 200, 26);
    ctx.fillText(`${s.tod} ${String(s.hour).padStart(2,'0')}:${String(s.minute).padStart(2,'0')}`, 450, 26);
    ctx.fillText(`Day ${s.day}`, 700, 26);
    ctx.fillText(`Rod: ${s.rod.name}`, 850, 26);
    ctx.fillText(`Line: ${s.line.name}`, 1050, 26);

    // Bottom hints
    if (s.screen === SCREENS.PLAY) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, CANVAS_H - 60, CANVAS_W, 60);
      ctx.fillStyle = '#aaa';
      ctx.font = '12px monospace';
      ctx.textAlign = 'center';
      if (!s.bobber && !s.fish) {
        ctx.fillText('Click water to cast  |  S: Shop  |  L: Log  |  T: Travel  |  P: Pause', CANVAS_W/2, CANVAS_H - 30);
      } else if (s.bobber && !s.fish) {
        ctx.fillText('Waiting for bite...  |  R: Reel in  |  Click to recast', CANVAS_W/2, CANVAS_H - 30);
      } else if (s.fish && s.fight) {
        ctx.fillText('REEL (R/hold) to tire fish  |  LEFT/RIGHT to steer  |  Tension: ' + Math.round(s.fight.tension * 100) + '%', CANVAS_W/2, CANVAS_H - 30);
      }
    }
    ctx.restore();
  }

  function drawNotifications(notifications) {
    ctx.save();
    ctx.font = '16px monospace';
    ctx.textAlign = 'center';
    notifications.forEach((n, i) => {
      const alpha = Math.min(1, n.time / 1000);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = n.text.includes('snapped') || n.text.includes('free') ? '#ff6666' : '#66ff66';
      ctx.fillRect(CANVAS_W/2 - 200, 80 + i * 40, 400, 35);
      ctx.fillStyle = '#000';
      ctx.fillText(n.text, CANVAS_W/2, 105 + i * 40);
    });
    ctx.restore();
  }

  function drawTitleScreen(s, best) {
    ctx.save();
    // Overlay
    ctx.fillStyle = 'rgba(10,15,26,0.9)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px monospace';
    ctx.fillText('HOOK & DRIFT', CANVAS_W/2, CANVAS_H/2 - 100);
    ctx.font = '20px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText('A Fishing Game', CANVAS_W/2, CANVAS_H/2 - 60);

    ctx.font = '16px monospace';
    ctx.fillStyle = '#888';
    ctx.fillText('Click or press SPACE to start', CANVAS_W/2, CANVAS_H/2 + 20);
    ctx.fillText('S: Shop  |  L: Catch Log  |  T: Travel', CANVAS_W/2, CANVAS_H/2 + 50);

    if (best.weight > 0) {
      const fs = FISH_SPECIES[best.species];
      ctx.font = '14px monospace';
      ctx.fillStyle = '#66ff66';
      ctx.fillText(`Best: ${fs.name} ${best.weight.toFixed(1)}kg at ${SPOTS.find(sp=>sp.id===best.spot)?.name}`, CANVAS_W/2, CANVAS_H/2 + 90);
    }

    ctx.font = '12px monospace';
    ctx.fillStyle = '#555';
    ctx.fillText('Original game by @sunny-condor-76  |  make.fun best-fishing-game', CANVAS_W/2, CANVAS_H - 30);
    ctx.restore();
  }

  function drawPaused() {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#fff';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', CANVAS_W/2, CANVAS_H/2);
    ctx.font = '16px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText('Press P or ESC to resume', CANVAS_W/2, CANVAS_H/2 + 40);
    ctx.restore();
  }

  function drawGameOver(s) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.8)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#ff6666';
    ctx.font = '32px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', CANVAS_W/2, CANVAS_H/2 - 40);
    ctx.fillStyle = '#fff';
    ctx.font = '18px monospace';
    ctx.fillText(`Total Caught: ${s.totalCaught}  |  Money: $${s.money}`, CANVAS_W/2, CANVAS_H/2 + 20);
    ctx.fillStyle = '#aaa';
    ctx.font = '14px monospace';
    ctx.fillText('Press SPACE to continue', CANVAS_W/2, CANVAS_H/2 + 60);
    ctx.restore();
  }

  function drawShop(s) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,15,26,0.95)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TACKLE SHOP', CANVAS_W/2, 60);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText(`Money: $${s.money}`, CANVAS_W/2, 90);

    const items = [...RODS, ...LINES, ...LURES];
    ctx.textAlign = 'left';
    ctx.font = '14px monospace';
    items.forEach((item, i) => {
      const y = 130 + i * 45;
      const owned = (item.id === s.rod.id) || (item.id === s.line.id) || (item.id === s.lure.id);
      const canAfford = s.money >= item.price;
      const selected = i === s.ui.selected;

      ctx.fillStyle = selected ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)';
      ctx.fillRect(100, y - 5, CANVAS_W - 200, 40);

      ctx.fillStyle = owned ? '#66ff66' : canAfford ? '#fff' : '#666';
      if (selected) ctx.fillStyle = '#ffff00';

      let text = `${item.name} - $${item.price}`;
      if (item.power !== undefined) text += `  Power: ${Math.round(item.power*100)}%`;
      if (item.strength !== undefined) text += `  Strength: ${item.strength}lb`;
      if (item.attract) text += `  (${Object.keys(item.attract).join(', ')})`;
      if (owned) text = '✓ ' + text;

      ctx.fillText(text, 120, y + 20);
    });

    ctx.fillStyle = '#888';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('UP/DOWN to select  |  SPACE to buy  |  B/ESC to exit', CANVAS_W/2, CANVAS_H - 30);
    ctx.restore();
  }

  function drawLog(s) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,15,26,0.95)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CATCH LOG', CANVAS_W/2, 60);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText(`Total: ${s.totalCaught} fish  |  Best: ${s.bestFish.weight ? FISH_SPECIES[s.bestFish.species].name + ' ' + s.bestFish.weight.toFixed(1) + 'kg' : 'None'}`, CANVAS_W/2, 90);

    ctx.textAlign = 'left';
    ctx.font = '13px monospace';
    const start = s.ui.scroll;
    for (let i = 0; i < 5 && start + i < s.log.length; i++) {
      const entry = s.log[start + i];
      const y = 140 + i * 40;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'transparent';
      ctx.fillRect(100, y - 5, CANVAS_W - 200, 35);
      ctx.fillStyle = '#ddd';
      ctx.fillText(`${entry.name}  ${entry.weight.toFixed(1)}kg  $${entry.value}  ${SPOTS.find(sp=>sp.id===entry.spot)?.name}  Day ${entry.day} ${String(entry.hour).padStart(2,'0')}:${String(entry.minute).padStart(2,'0')}`, 120, y + 18);
    }

    if (s.log.length === 0) {
      ctx.fillStyle = '#888';
      ctx.textAlign = 'center';
      ctx.fillText('No catches yet. Cast a line!', CANVAS_W/2, CANVAS_H/2);
    }

    ctx.fillStyle = '#888';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('UP/DOWN to scroll  |  B/ESC to exit', CANVAS_W/2, CANVAS_H - 30);
    ctx.restore();
  }

  function drawSpotSelect(s) {
    ctx.save();
    ctx.fillStyle = 'rgba(10,15,26,0.95)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SELECT FISHING SPOT', CANVAS_W/2, 60);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText(`Current: ${SPOTS[s.spotIndex].name}`, CANVAS_W/2, 90);

    ctx.textAlign = 'left';
    ctx.font = '16px monospace';
    SPOTS.forEach((spot, i) => {
      const y = 140 + i * 60;
      const unlocked = s.unlockedSpots.includes(i);
      const current = i === s.spotIndex;
      const selected = i === s.ui.selected;

      ctx.fillStyle = selected ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.02)';
      ctx.fillRect(100, y - 10, CANVAS_W - 200, 50);

      ctx.fillStyle = unlocked ? (current ? '#66ff66' : '#fff') : '#555';
      if (selected) ctx.fillStyle = '#ffff00';

      let text = `${spot.name}`;
      if (!unlocked) text += `  (Unlock: ${spot.unlock} catches)`;
      if (current) text = '► ' + text;

      ctx.fillText(text, 120, y + 15);

      if (unlocked) {
        ctx.font = '12px monospace';
        ctx.fillStyle = '#888';
        ctx.fillText(`Depth: ${spot.depth}m  |  Flow: ${spot.flow}  |  Fish: ${spot.fishPop.map(id=>FISH_SPECIES[id].name).join(', ')}`, 120, y + 35);
        ctx.font = '16px monospace';
      }
    });

    ctx.fillStyle = '#888';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('UP/DOWN to select  |  SPACE to travel  |  B/ESC to exit', CANVAS_W/2, CANVAS_H - 30);
    ctx.restore();
  }

  function drawCatchResult(result) {
    ctx.save();
    const fs = FISH_SPECIES[result.species];
    const y = CANVAS_H/2 - 100;

    // Background
    ctx.fillStyle = 'rgba(0,0,0,0.9)';
    ctx.fillRect(CANVAS_W/2 - 250, y, 500, 200);

    // Fish icon
    ctx.fillStyle = fs.color;
    ctx.beginPath();
    ctx.ellipse(CANVAS_W/2, y + 50, 40, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = result.trophy ? '#ffdd00' : '#fff';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(result.name, CANVAS_W/2, y + 110);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#aaa';
    ctx.fillText(`${result.weight.toFixed(1)} kg`, CANVAS_W/2, y + 135);
    ctx.fillStyle = '#66ff66';
    ctx.fillText(`+$${result.value}`, CANVAS_W/2, y + 160);

    if (result.trophy) {
      ctx.fillStyle = '#ffdd00';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('★ TROPHY FISH! ★', CANVAS_W/2, y + 185);
    }

    ctx.restore();
  }

  function lightenColor(hex, amt) {
    const num = parseInt(hex.slice(1), 16);
    const r = Math.min(255, (num >> 16) + amt * 255);
    const g = Math.min(255, ((num >> 8) & 0xFF) + amt * 255);
    const b = Math.min(255, (num & 0xFF) + amt * 255);
    return `rgb(${r|0},${g|0},${b|0})`;
  }

  function darkenColor(hex, amt) {
    const num = parseInt(hex.slice(1), 16);
    const r = Math.max(0, (num >> 16) - amt * 255);
    const g = Math.max(0, ((num >> 8) & 0xFF) - amt * 255);
    const b = Math.max(0, (num & 0xFF) - amt * 255);
    return `rgb(${r|0},${g|0},${b|0})`;
  }

  return { draw };
}