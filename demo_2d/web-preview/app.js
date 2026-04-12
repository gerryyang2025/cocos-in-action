(function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const startButton = document.getElementById('startButton');
  const retryButton = document.getElementById('retryButton');
  const introOverlay = document.getElementById('introOverlay');
  const resultOverlay = document.getElementById('resultOverlay');
  const touchZones = document.getElementById('touchZones');
  const touchLeft = document.getElementById('touchLeft');
  const touchRight = document.getElementById('touchRight');
  const stepBadge = document.getElementById('stepBadge');
  const bestBadge = document.getElementById('bestBadge');
  const introBest = document.getElementById('introBest');
  const resultReason = document.getElementById('resultReason');
  const resultStats = document.getElementById('resultStats');

  const BEST_SCORE_KEY = 'demo_2d_web_preview_best';
  const STATE = {
    INTRO: 'intro',
    PLAYING: 'playing',
    RESULT: 'result',
  };

  const config = {
    roadLength: 30,
    baseBlockWidth: 88,
    roofHeight: 54,
    facadeMinHeight: 46,
    facadeMaxHeight: 116,
    spawnPaddingRatio: 0.18,
    viewportMarginRatio: 0.34,
    cameraLerp: 8,
    playerBaseY: 126,
    jumpShortDuration: 0.24,
    jumpLongDuration: 0.34,
    jumpBaseHeight: 112,
  };

  const game = {
    state: STATE.INTRO,
    roundIndex: 0,
    bestScore: loadBestScore(),
    currentScore: 0,
    width: 1280,
    height: 720,
    dpr: 1,
    blockWidth: config.baseBlockWidth,
    roofHeight: config.roofHeight,
    startOffset: 0,
    road: [],
    blocks: [],
    skylineLayers: [],
    stars: [],
    cameraOffset: 0,
    groundY: 0,
    player: createPlayer(),
    lastTime: performance.now(),
    inputEnabled: false,
    touchMode: isTouchDevice(),
  };

  function createPlayer() {
    return {
      x: 0,
      y: config.playerBaseY,
      moveIndex: 0,
      step: 0,
      jumping: false,
      elapsed: 0,
      duration: config.jumpShortDuration,
      jumpHeight: config.jumpBaseHeight,
      startX: 0,
      targetX: 0,
      idleTime: 0,
      landingPulse: 0,
    };
  }

  function loadBestScore() {
    const value = Number(localStorage.getItem(BEST_SCORE_KEY) || 0);
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  }

  function saveBestScore(value) {
    localStorage.setItem(BEST_SCORE_KEY, String(value));
  }

  function seededValue(seed, index) {
    const value = Math.sin(seed * 97.31 + index * 12.9898) * 43758.5453;
    return value - Math.floor(value);
  }

  function isTouchDevice() {
    return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || navigator.maxTouchPoints > 0;
  }

  function getLandingX(index) {
    return game.startOffset + index * game.blockWidth;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    game.dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    game.width = Math.max(320, Math.round(rect.width));
    game.height = Math.max(480, Math.round(rect.height));
    canvas.width = Math.round(game.width * game.dpr);
    canvas.height = Math.round(game.height * game.dpr);
    ctx.setTransform(game.dpr, 0, 0, game.dpr, 0, 0);

    game.blockWidth = Math.max(76, Math.min(96, Math.round(game.width / 14)));
    game.roofHeight = Math.max(48, Math.min(60, Math.round(game.height / 12.8)));
    game.groundY = Math.round(game.height * 0.76);
    game.startOffset = Math.max(game.blockWidth * 0.9, Math.min(game.width * config.spawnPaddingRatio, 180));
    game.touchMode = isTouchDevice();

    buildSkyline();
    positionPlayerAtCurrentX();
    syncTouchZones();
  }

  function buildSkyline() {
    game.stars = [];
    for (let i = 0; i < 22; i++) {
      game.stars.push({
        x: seededValue(2, i) * game.width,
        y: 60 + seededValue(4, i) * (game.height * 0.34),
        radius: 1.2 + seededValue(8, i) * 2.2,
        alpha: 0.45 + seededValue(13, i) * 0.55,
      });
    }

    game.skylineLayers = [
      createSkylineLayer(1, game.height * 0.18, 12, 'rgba(18, 28, 46, 0.76)', 'rgba(255, 196, 124, 0.72)'),
      createSkylineLayer(2, game.height * 0.26, 10, 'rgba(22, 38, 63, 0.84)', 'rgba(105, 235, 255, 0.74)'),
      createSkylineLayer(3, game.height * 0.34, 8, 'rgba(10, 19, 35, 0.98)', 'rgba(255, 188, 112, 0.72)'),
    ];
  }

  function createSkylineLayer(seed, maxHeight, count, bodyColor, windowColor) {
    const layer = [];
    let x = -game.width * 0.08;
    for (let i = 0; i < count; i++) {
      const width = 54 + seededValue(seed, i * 2 + 1) * 92;
      const height = maxHeight * (0.38 + seededValue(seed + 4, i * 2 + 3) * 0.62);
      layer.push({
        x,
        width,
        height,
        bodyColor,
        windowColor,
        seed: seed + i,
      });
      x += width + 8 + seededValue(seed + 9, i) * 18;
    }
    return layer;
  }

  function generateRoad(difficultyLevel) {
    game.road = [1];
    game.blocks = [];

    const holeChance = Math.min(0.24 + difficultyLevel * 0.03, 0.42);
    for (let i = 1; i < config.roadLength; i++) {
      if (game.road[i - 1] === 0) {
        game.road.push(1);
      } else {
        game.road.push(Math.random() < holeChance ? 0 : 1);
      }
    }

    for (let i = 0; i < game.road.length; i++) {
      if (game.road[i] !== 1) {
        continue;
      }

      game.blocks.push({
        index: i,
        x: getLandingX(i),
        facadeHeight: config.facadeMinHeight + ((i * 17) % (config.facadeMaxHeight - config.facadeMinHeight)),
        warm: i % 2 === 1,
      });
    }
  }

  function positionPlayerAtCurrentX() {
    game.player.x = getLandingX(game.player.moveIndex);
    game.player.y = config.playerBaseY;
  }

  function updateHud() {
    stepBadge.textContent = `STEP ${game.currentScore}`;
    bestBadge.textContent = `BEST ${game.bestScore}`;
    introBest.textContent = `BEST ${game.bestScore}`;
  }

  function syncTouchZones() {
    touchZones.classList.toggle('hidden', !game.touchMode || game.state !== STATE.PLAYING);
  }

  function startRound() {
    game.roundIndex += 1;
    game.state = STATE.PLAYING;
    game.currentScore = 0;
    game.cameraOffset = 0;
    game.player = createPlayer();
    generateRoad(Math.min(Math.floor(game.roundIndex / 3), 5));
    positionPlayerAtCurrentX();
    updateHud();
    setInputEnabled(false);
    introOverlay.classList.add('hidden');
    resultOverlay.classList.add('hidden');
    syncTouchZones();
    window.setTimeout(() => setInputEnabled(true), 60);
  }

  function showIntro() {
    game.state = STATE.INTRO;
    setInputEnabled(false);
    introOverlay.classList.remove('hidden');
    resultOverlay.classList.add('hidden');
    syncTouchZones();
    updateHud();
  }

  function finishRound(reason) {
    game.state = STATE.RESULT;
    setInputEnabled(false);
    syncTouchZones();
    resultReason.textContent = reason.toUpperCase();
    resultStats.textContent = `STEP ${game.currentScore}   BEST ${game.bestScore}`;
    resultOverlay.classList.remove('hidden');
  }

  function setInputEnabled(active) {
    game.inputEnabled = active;
  }

  function tryJump(step) {
    if (!game.inputEnabled || game.state !== STATE.PLAYING || game.player.jumping) {
      return;
    }

    if (step !== 1 && step !== 2) {
      return;
    }

    const player = game.player;
    player.jumping = true;
    player.step = step;
    player.elapsed = 0;
    player.duration = step === 1 ? config.jumpShortDuration : config.jumpLongDuration;
    player.jumpHeight = config.jumpBaseHeight + (step - 1) * 26;
    player.startX = player.x;
    player.targetX = getLandingX(player.moveIndex + step);
    player.moveIndex += step;
    player.landingPulse = 0;
  }

  function handleJumpEnd() {
    const moveIndex = game.player.moveIndex;
    const roadLength = config.roadLength;
    game.currentScore = Math.min(moveIndex, roadLength);

    if (game.currentScore > game.bestScore) {
      game.bestScore = game.currentScore;
      saveBestScore(game.bestScore);
    }
    updateHud();

    if (moveIndex >= roadLength) {
      finishRound('You outran the final landing.');
      return;
    }

    if (game.road[moveIndex] !== 1) {
      finishRound('You missed the rooftop gap.');
    }
  }

  function update(deltaTime) {
    game.player.idleTime += deltaTime;

    if (game.state === STATE.PLAYING && game.player.jumping) {
      const player = game.player;
      player.elapsed += deltaTime;
      const ratio = Math.min(player.elapsed / player.duration, 1);
      const arc = Math.sin(ratio * Math.PI);
      player.x = player.startX + (player.targetX - player.startX) * ratio;
      player.y = config.playerBaseY + player.jumpHeight * arc;

      if (ratio >= 1) {
        player.jumping = false;
        player.x = player.targetX;
        player.y = config.playerBaseY;
        player.landingPulse = 0.24;
        handleJumpEnd();
      }
    }

    if (!game.player.jumping && game.player.landingPulse > 0) {
      game.player.landingPulse = Math.max(0, game.player.landingPulse - deltaTime);
    }

    const threshold = game.width * config.viewportMarginRatio;
    const desiredOffset = Math.max(0, game.player.x - threshold);
    const lerp = Math.min(1, deltaTime * config.cameraLerp);
    game.cameraOffset += (desiredOffset - game.cameraOffset) * lerp;
  }

  function render() {
    ctx.clearRect(0, 0, game.width, game.height);
    drawBackground();
    drawTrackGlow();
    drawRoad();
    drawPlayer();
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, game.height);
    gradient.addColorStop(0, '#091120');
    gradient.addColorStop(0.48, '#111d37');
    gradient.addColorStop(1, '#050914');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, game.width, game.height);

    const moonGlow = ctx.createRadialGradient(game.width * 0.76, game.height * 0.14, 12, game.width * 0.76, game.height * 0.14, 140);
    moonGlow.addColorStop(0, 'rgba(255,250,232,0.98)');
    moonGlow.addColorStop(0.32, 'rgba(192,244,255,0.85)');
    moonGlow.addColorStop(1, 'rgba(113,236,255,0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(game.width * 0.76, game.height * 0.14, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,249,235,0.95)';
    ctx.beginPath();
    ctx.arc(game.width * 0.76, game.height * 0.14, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(82, 213, 219, 0.14)';
    ctx.fillRect(0, game.height * 0.6, game.width, game.height * 0.08);

    ctx.fillStyle = 'rgba(255, 142, 90, 0.18)';
    ctx.beginPath();
    ctx.moveTo(game.width * 0.12, game.height * 0.24);
    ctx.lineTo(game.width * 0.18, game.height * 0.24);
    ctx.lineTo(game.width * 0.58, game.height * 0.72);
    ctx.lineTo(game.width * 0.52, game.height * 0.72);
    ctx.closePath();
    ctx.fill();

    for (const star of game.stars) {
      ctx.fillStyle = `rgba(241, 248, 255, ${star.alpha})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSkylineLayer(game.skylineLayers[0], game.height * 0.66);
    drawSkylineLayer(game.skylineLayers[1], game.height * 0.73);
    drawSkylineLayer(game.skylineLayers[2], game.height * 0.81);
  }

  function drawSkylineLayer(layer, baseY) {
    for (const building of layer) {
      ctx.fillStyle = building.bodyColor;
      ctx.fillRect(building.x, baseY - building.height, building.width, building.height);

      ctx.fillStyle = 'rgba(250, 255, 255, 0.06)';
      ctx.fillRect(building.x, baseY - building.height, building.width, 6);

      const columns = Math.max(1, Math.floor(building.width / 22));
      const rows = Math.max(2, Math.floor(building.height / 24));
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          const chance = seededValue(building.seed + row, col * 7 + row);
          if (chance < 0.44) {
            continue;
          }

          const x = building.x + 8 + col * ((building.width - 16) / Math.max(1, columns));
          const y = baseY - building.height + 12 + row * ((building.height - 24) / Math.max(1, rows));
          ctx.fillStyle = building.windowColor;
          ctx.fillRect(x, y, 6 + (col % 2), 9 + (row % 2));
        }
      }
    }
  }

  function drawTrackGlow() {
    const startX = game.startOffset - game.cameraOffset - game.blockWidth * 0.62;
    const width = config.roadLength * game.blockWidth + game.width * 0.12;

    ctx.fillStyle = 'rgba(63, 210, 224, 0.12)';
    ctx.fillRect(startX, game.groundY + 22, width, 42);

    ctx.fillStyle = 'rgba(242, 104, 92, 0.14)';
    ctx.fillRect(startX, game.groundY + 30, width, 14);

    ctx.fillStyle = 'rgba(214, 252, 255, 0.22)';
    const gap = width / 28;
    for (let i = 0; i < 28; i++) {
      ctx.fillRect(startX + gap * i + 4, game.groundY + 36, 16, 4);
    }
  }

  function drawRoad() {
    for (const block of game.blocks) {
      const x = block.x - game.cameraOffset;
      if (x < -game.blockWidth * 2 || x > game.width + game.blockWidth * 2) {
        continue;
      }

      const roofY = game.groundY;
      const facadeHeight = block.facadeHeight;
      const warm = block.warm;

      ctx.save();
      ctx.translate(x, roofY);

      ctx.fillStyle = warm ? 'rgba(255, 161, 96, 0.18)' : 'rgba(93, 231, 255, 0.16)';
      drawCutPolygon(ctx, 0, 10, game.blockWidth + 12, game.roofHeight + 10, 12);
      ctx.fill();

      ctx.fillStyle = warm ? '#1f2b43' : '#192438';
      ctx.fillRect(-(game.blockWidth - 12) / 2, 24, game.blockWidth - 12, facadeHeight);

      ctx.fillStyle = '#0b121e';
      ctx.fillRect((game.blockWidth - 12) / 2 - 8, 24, 8, facadeHeight);

      const windowColor = block.index % 3 === 0 ? 'rgba(255, 193, 116, 0.82)' : 'rgba(103, 232, 255, 0.82)';
      const columns = 2 + (block.index % 2);
      const rows = Math.max(2, Math.floor(facadeHeight / 20));
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
          if ((row + col + block.index) % 3 === 0) {
            continue;
          }
          const span = columns > 1 ? (game.blockWidth - 26) / (columns - 1) : 0;
          const wx = -(game.blockWidth - 26) / 2 + col * span - 4;
          const wy = 28 + facadeHeight - 18 - row * 18 - 10;
          ctx.fillStyle = windowColor;
          ctx.fillRect(wx, wy, 8, 10);
        }
      }

      ctx.fillStyle = warm ? '#597294' : '#4a607f';
      drawCutPolygon(ctx, 0, 10, game.blockWidth - 4, game.roofHeight - 10, 10);
      ctx.fill();

      ctx.fillStyle = '#b7c7db';
      ctx.fillRect(-(game.blockWidth - 12) / 2, -game.roofHeight / 2 + 10, game.blockWidth - 12, 8);

      ctx.fillStyle = warm ? '#ffa160' : '#5de7ff';
      ctx.fillRect(-(game.blockWidth - 18) / 2, -game.roofHeight / 2 + 2, game.blockWidth - 18, 3);

      ctx.fillStyle = '#2c3a51';
      ctx.fillRect(-(game.blockWidth - 24) / 2, 6, game.blockWidth - 24, 6);

      const stripeCount = 2 + (block.index % 3);
      ctx.fillStyle = 'rgba(221, 231, 245, 0.32)';
      for (let i = 0; i < stripeCount; i++) {
        ctx.fillRect(-(game.blockWidth - 30) / 2 + i * 18, -10, 8, 18);
      }

      if (block.index === 0) {
        ctx.fillStyle = '#ff7866';
        ctx.fillRect(-17, -22, 34, 18);
      }

      ctx.restore();
    }
  }

  function drawPlayer() {
    const player = game.player;
    const x = player.x - game.cameraOffset;
    const jumpRatio = player.jumping ? Math.min(player.elapsed / player.duration, 1) : 0;
    const arc = player.jumping ? Math.sin(jumpRatio * Math.PI) : 0;
    const idleLift = !player.jumping ? Math.sin(player.idleTime * 4.6) * 1.2 : 0;

    const shadowAlpha = 0.4 - arc * 0.18;
    ctx.save();
    ctx.translate(x, game.groundY + 10);
    ctx.scale(1.42 - arc * 0.3, 0.4 - arc * 0.1);
    ctx.fillStyle = `rgba(4, 6, 12, ${Math.max(0.16, shadowAlpha)})`;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (player.landingPulse > 0) {
      const progress = 1 - player.landingPulse / 0.24;
      ctx.save();
      ctx.translate(x, game.groundY + 10);
      ctx.scale(0.55 + progress * 1.6, 0.18 + progress * 0.08);
      ctx.strokeStyle = `rgba(140, 244, 255, ${1 - progress})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const bodyY = game.groundY - player.y + 8 + arc * 8 + idleLift;
    const bodyScaleX = player.jumping ? 1 + arc * 0.14 : 1;
    const bodyScaleY = player.jumping ? 1 - arc * 0.2 : 1;
    const tilt = player.jumping ? (player.step === 1 ? -6 + jumpRatio * 12 : -10 + jumpRatio * 18) : 0;

    ctx.save();
    ctx.translate(x, bodyY + 2);
    const glowScale = player.jumping ? 0.94 + arc * 0.28 : 0.98 + Math.sin(player.idleTime * 4.6) * 0.04;
    ctx.scale(glowScale, glowScale);
    ctx.fillStyle = `rgba(113, 236, 255, ${player.jumping ? 0.48 + arc * 0.26 : 0.36})`;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (player.jumping) {
      ctx.save();
      ctx.translate(x - 24 - player.step * 6, bodyY);
      ctx.scale(0.9 + arc * 0.42 + player.step * 0.06, 0.8 + arc * 0.18);
      ctx.fillStyle = `rgba(255, 142, 84, ${0.3 + arc * 0.38})`;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(6, 9);
      ctx.lineTo(18, 5);
      ctx.lineTo(6, 0);
      ctx.lineTo(18, -5);
      ctx.lineTo(6, -9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, bodyY);
    ctx.rotate((tilt * Math.PI) / 180);
    ctx.scale(bodyScaleX, bodyScaleY);

    ctx.fillStyle = '#ff9c44';
    ctx.fillRect(-10, 16, 20, 12);

    ctx.fillStyle = '#e84e52';
    ctx.fillRect(-18, -8, 36, 28);

    ctx.fillStyle = '#ff7c62';
    ctx.fillRect(-18, 12, 36, 8);

    ctx.fillStyle = '#f1f8ff';
    ctx.fillRect(-12, 8, 24, 10);

    ctx.fillStyle = '#60f2ff';
    ctx.fillRect(-10, 10, 20, 6);

    ctx.fillStyle = '#283046';
    ctx.fillRect(-18, 18, 8, 6);
    ctx.fillRect(10, 18, 8, 6);

    ctx.fillStyle = '#ffddb6';
    ctx.fillRect(-6, -24, 12, 6);
    ctx.restore();
  }

  function drawCutPolygon(context, cx, cy, width, height, cut) {
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    context.beginPath();
    context.moveTo(cx - halfWidth + cut, cy - halfHeight);
    context.lineTo(cx + halfWidth - cut, cy - halfHeight);
    context.lineTo(cx + halfWidth, cy - halfHeight + cut);
    context.lineTo(cx + halfWidth, cy + halfHeight - cut);
    context.lineTo(cx + halfWidth - cut, cy + halfHeight);
    context.lineTo(cx - halfWidth + cut, cy + halfHeight);
    context.lineTo(cx - halfWidth, cy + halfHeight - cut);
    context.lineTo(cx - halfWidth, cy - halfHeight + cut);
    context.closePath();
  }

  function loop(now) {
    const deltaTime = Math.min(0.032, (now - game.lastTime) / 1000);
    game.lastTime = now;
    update(deltaTime);
    render();
    requestAnimationFrame(loop);
  }

  function bindEvents() {
    startButton.addEventListener('click', startRound);
    retryButton.addEventListener('click', startRound);

    touchLeft.addEventListener('pointerdown', function (event) {
      event.preventDefault();
      tryJump(1);
    });

    touchRight.addEventListener('pointerdown', function (event) {
      event.preventDefault();
      tryJump(2);
    });

    canvas.addEventListener('contextmenu', function (event) {
      event.preventDefault();
      tryJump(2);
    });

    canvas.addEventListener('pointerdown', function (event) {
      if (event.button === 0) {
        tryJump(1);
      }
    });

    window.addEventListener('keydown', function (event) {
      if (!game.inputEnabled || game.state !== STATE.PLAYING) {
        return;
      }

      if (['a', 'j', ' '].includes(event.key.toLowerCase()) || event.code === 'Space' || event.key === 'ArrowLeft') {
        event.preventDefault();
        tryJump(1);
        return;
      }

      if (['d', 'k'].includes(event.key.toLowerCase()) || event.key === 'ArrowRight' || event.key === 'Enter') {
        event.preventDefault();
        tryJump(2);
      }
    });

    window.addEventListener('resize', resize);
  }

  function init() {
    resize();
    buildSkyline();
    generateRoad(0);
    updateHud();
    showIntro();
    bindEvents();
    requestAnimationFrame(loop);
  }

  init();
}());
