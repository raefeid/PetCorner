// ============================================================
// PetCorner - Full Game Engine
// ============================================================

(function () {
  'use strict';

  // ========== AUDIO ENGINE ==========
  const Audio = (() => {
    let ctx = null;
    let muted = false;

    function getCtx() {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    function play(type) {
      if (muted) return;
      try {
        const c = getCtx();
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.connect(gain);
        gain.connect(c.destination);

        const now = c.currentTime;
        switch (type) {
          case 'collect':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(1320, now + 0.08);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
            break;
          case 'combo':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(660, now);
            osc.frequency.exponentialRampToValueAtTime(1320, now + 0.05);
            osc.frequency.exponentialRampToValueAtTime(1760, now + 0.12);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
            osc.start(now);
            osc.stop(now + 0.2);
            break;
          case 'hit':
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(200, now);
            osc.frequency.exponentialRampToValueAtTime(80, now + 0.2);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
            break;
          case 'powerup':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
            osc.frequency.exponentialRampToValueAtTime(1320, now + 0.2);
            osc.frequency.exponentialRampToValueAtTime(1760, now + 0.3);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            osc.start(now);
            osc.stop(now + 0.4);
            break;
          case 'mystery':
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
            osc.frequency.setValueAtTime(500, now + 0.15);
            osc.frequency.exponentialRampToValueAtTime(900, now + 0.25);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.35);
            break;
          case 'gameover':
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(220, now + 0.2);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.5);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            osc.start(now);
            osc.stop(now + 0.6);
            break;
          case 'jump':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.exponentialRampToValueAtTime(600, now + 0.1);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.12);
            break;
          case 'lane':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(500, now);
            gain.gain.setValueAtTime(0.05, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
            osc.start(now);
            osc.stop(now + 0.06);
            break;
          case 'reward':
            osc.type = 'sine';
            [523, 659, 784, 1047].forEach((f, i) => {
              const t = now + i * 0.12;
              osc.frequency.setValueAtTime(f, t);
            });
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.setValueAtTime(0.12, now + 0.4);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            osc.start(now);
            osc.stop(now + 0.6);
            break;
          case 'click':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, now);
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            osc.start(now);
            osc.stop(now + 0.05);
            break;
        }
      } catch (e) { /* silent fail */ }
    }

    return { play, toggleMute() { muted = !muted; return muted; } };
  })();

  // ========== STATE MANAGEMENT ==========
  const SAVE_KEY = 'petcorner_v2';

  const defaultState = {
    totalTreats: 0,
    highScore: 0,
    highDistance: 0,
    gamesPlayed: 0,
    selectedChar: 'dog',
    tutorialDone: false,
    transactions: [],
    leaderboard: [],
    missions: [],
    missionsDate: null,
    dailyBonusDate: null,
  };

  let state = { ...defaultState };

  function loadState() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s) Object.assign(state, s);
    } catch (e) { /* use defaults */ }
  }

  function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  loadState();

  // ========== CHARACTER CONFIGS ==========
  const CHARS = {
    dog:    { emoji: '🐕', name: 'Buddy',    lives: 3, speed: 1.1,  jump: 1,    luck: 1,   magnet: 1 },
    cat:    { emoji: '🐈', name: 'Whiskers', lives: 4, speed: 1,    jump: 1,    luck: 1,   magnet: 1 },
    rabbit: { emoji: '🐇', name: 'Hoppy',    lives: 3, speed: 1,    jump: 1.25, luck: 1,   magnet: 1 },
    parrot: { emoji: '🦜', name: 'Rio',      lives: 3, speed: 1,    jump: 1,    luck: 1.5, magnet: 1 },
  };

  // ========== REWARD TIERS ==========
  const REWARD_TIERS = [
    { treats: 100,  reward: '5% Discount',      icon: '🏷️', desc: 'Save on your next order' },
    { treats: 250,  reward: '10% Discount',      icon: '🎟️', desc: 'Double the savings!' },
    { treats: 500,  reward: 'Free Pet Toy',      icon: '🧸', desc: 'A surprise toy for your pet' },
    { treats: 1000, reward: 'Premium Gift Box',  icon: '🎁', desc: 'Curated premium pet items' },
  ];

  // ========== OBSTACLE / ITEM TYPES ==========
  const OBSTACLE_TYPES = [
    { emoji: '🪨', name: 'rock',    size: 38 },
    { emoji: '🌵', name: 'cactus',  size: 40 },
    { emoji: '📦', name: 'crate',   size: 36 },
    { emoji: '🔥', name: 'fire',    size: 36 },
    { emoji: '🚧', name: 'barrier', size: 42 },
  ];

  const POWERUP_TYPES = [
    { emoji: '🛡️', name: 'shield',  duration: 300, color: '#4ECDC4', desc: 'Shield Active!' },
    { emoji: '🧲', name: 'magnet',  duration: 400, color: '#8B5CF6', desc: 'Magnet Active!' },
    { emoji: '⭐', name: 'double',  duration: 350, color: '#F59E0B', desc: '2x Points!' },
    { emoji: '🚀', name: 'speed',   duration: 250, color: '#EC4899', desc: 'Speed Boost!' },
  ];

  // ========== MISSION SYSTEM ==========
  function generateMissions() {
    const today = new Date().toDateString();
    if (state.missionsDate === today && state.missions.length > 0) return;

    state.missions = [
      { id: 'm1', icon: '🦴', name: 'Treat Hunter',     desc: 'Collect 50 treats in one game',  type: 'treats',   target: 50,  progress: 0, reward: 25, done: false },
      { id: 'm2', icon: '📏', name: 'Marathon Runner',   desc: 'Run 500m in one game',           type: 'distance', target: 500, progress: 0, reward: 30, done: false },
      { id: 'm3', icon: '⚡', name: 'Combo Master',      desc: 'Reach a x5 combo',               type: 'combo',    target: 5,   progress: 0, reward: 20, done: false },
      { id: 'm4', icon: '🎮', name: 'Dedicated Player',  desc: 'Play 3 games today',             type: 'games',    target: 3,   progress: 0, reward: 35, done: false },
      { id: 'm5', icon: '🎁', name: 'Lucky Find',        desc: 'Open 3 mystery boxes',           type: 'mystery',  target: 3,   progress: 0, reward: 40, done: false },
    ];
    state.missionsDate = today;
    saveState();
  }

  function updateMission(type, value) {
    let bonusEarned = 0;
    state.missions.forEach(m => {
      if (m.done || m.type !== type) return;
      if (type === 'combo' || type === 'treats' || type === 'distance') {
        m.progress = Math.max(m.progress, value);
      } else {
        m.progress += value;
      }
      if (m.progress >= m.target && !m.done) {
        m.done = true;
        bonusEarned += m.reward;
        showToast(`🎯 Mission Complete: ${m.name}! +${m.reward} treats`, 'success');
      }
    });
    if (bonusEarned > 0) {
      state.totalTreats += bonusEarned;
      addTransaction(`Mission Rewards`, bonusEarned);
    }
    saveState();
  }

  // ========== LEADERBOARD ==========
  function addLeaderboardEntry(score, distance, treats, char) {
    state.leaderboard.push({
      score, distance: Math.floor(distance), treats, char,
      date: new Date().toLocaleDateString(),
      name: CHARS[char].name,
    });
    state.leaderboard.sort((a, b) => b.score - a.score);
    state.leaderboard = state.leaderboard.slice(0, 20);
    saveState();
  }

  // ========== TRANSACTIONS ==========
  function addTransaction(desc, amount) {
    state.transactions.unshift({
      desc, amount,
      date: new Date().toLocaleDateString(),
    });
    if (state.transactions.length > 20) state.transactions = state.transactions.slice(0, 20);
  }

  // ========== DAILY BONUS ==========
  function isDailyBonus() {
    const today = new Date().toDateString();
    return state.dailyBonusDate !== today;
  }

  function claimDailyBonus() {
    state.dailyBonusDate = new Date().toDateString();
    saveState();
  }

  // ========== SCREEN MANAGER ==========
  let currentScreen = 'homepage';

  function showScreen(id) {
    const transition = document.getElementById('screen-transition');
    transition.classList.add('active');

    setTimeout(() => {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById(id).classList.add('active');
      currentScreen = id;

      // Screen-specific init
      switch (id) {
        case 'homepage': updateHomepage(); break;
        case 'wallet-screen': updateWallet(); break;
        case 'end-screen': updateEndScreen(); break;
        case 'leaderboard-screen': updateLeaderboard(); break;
        case 'missions-screen': updateMissions(); break;
      }

      setTimeout(() => transition.classList.remove('active'), 50);
    }, 200);
  }

  function showToast(msg, type) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast show' + (type ? ' ' + type : '');
    clearTimeout(t._timeout);
    t._timeout = setTimeout(() => t.className = 'toast', 2500);
  }

  // ========== HOMEPAGE ==========
  function updateHomepage() {
    generateMissions();
    document.getElementById('home-total-treats').textContent = state.totalTreats;
    document.getElementById('home-high-score').textContent = state.highScore;
    document.getElementById('home-games-played').textContent = state.gamesPlayed;
    document.getElementById('home-mascot').textContent = CHARS[state.selectedChar].emoji;

    const badge = document.getElementById('daily-bonus-badge');
    if (isDailyBonus()) {
      badge.style.display = 'inline-flex';
    } else {
      badge.innerHTML = '<span class="pulse-dot"></span> ✅ Daily Bonus Claimed!';
    }
  }

  // ========== CHARACTER SELECT ==========
  function initCharSelect() {
    document.querySelectorAll('.char-card').forEach(card => {
      card.addEventListener('click', () => {
        Audio.play('click');
        document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        state.selectedChar = card.dataset.char;
        saveState();
      });
      // Restore selection
      if (card.dataset.char === state.selectedChar) {
        card.classList.add('selected');
      } else {
        card.classList.remove('selected');
      }
    });
  }

  // ========== TUTORIAL ==========
  let tutorialStep = 0;

  function showTutorial() {
    if (state.tutorialDone) {
      initGame();
      return;
    }
    tutorialStep = 0;
    updateTutorialStep();
    document.getElementById('tutorial-screen').classList.add('active');
  }

  function updateTutorialStep() {
    document.querySelectorAll('.tutorial-step').forEach(s => s.style.display = 'none');
    document.querySelector(`.tutorial-step[data-step="${tutorialStep}"]`).style.display = 'block';
    document.querySelectorAll('.dot').forEach(d => {
      d.classList.toggle('active', parseInt(d.dataset.dot) === tutorialStep);
    });
    const nextBtn = document.getElementById('btn-tutorial-next');
    nextBtn.textContent = tutorialStep === 4 ? "Let's Play! 🎮" : 'Next →';
  }

  function nextTutorial() {
    Audio.play('click');
    tutorialStep++;
    if (tutorialStep > 4) {
      skipTutorial();
    } else {
      updateTutorialStep();
    }
  }

  function skipTutorial() {
    Audio.play('click');
    state.tutorialDone = true;
    saveState();
    document.getElementById('tutorial-screen').classList.remove('active');
    initGame();
  }

  // ========== GAME ENGINE ==========
  let canvas, ctx;
  let gameRunning = false, paused = false, gameOver = false;
  let animFrame;

  // Game objects
  let player, lanes, groundY;
  let obstacles = [], treats = [], powerups = [], mysteryBoxes = [];
  let particles = [], floatingTexts = [], bgStars = [];

  // Game stats
  let gameTreats, gameDistance, currentCombo, bestCombo, comboTimer;
  let gameSpeed, frameCount, spawnTimer, difficultyLevel;
  let mysteryCount;
  let lives, maxLives;

  // Active power-up timers
  let activePowerups = { shield: 0, magnet: 0, double: 0, speed: 0 };

  // Parallax layers
  let bgOffset = 0;

  // Screen shake
  let shakeX = 0, shakeY = 0, shakeIntensity = 0;

  const charEmojis = { dog: '🐕', cat: '🐈', rabbit: '🐇', parrot: '🦜' };

  function initGame() {
    showScreen('game-screen');

    // Wait for screen transition to fully complete
    setTimeout(() => {
      canvas = document.getElementById('gameCanvas');
      const container = document.getElementById('game-canvas-container');
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      ctx = canvas.getContext('2d');

      const charConfig = CHARS[state.selectedChar];

      lanes = [canvas.width * 0.2, canvas.width * 0.5, canvas.width * 0.8];
      groundY = canvas.height - 160;
      gameSpeed = 2.5;
      frameCount = 0;
      spawnTimer = 0;
      difficultyLevel = 1;
      gameTreats = 0;
      gameDistance = 0;
      currentCombo = 1;
      bestCombo = 1;
      comboTimer = 0;
      mysteryCount = 0;
      paused = false;
      gameOver = false;
      gameRunning = true;

      maxLives = charConfig.lives;
      lives = maxLives;

      activePowerups = { shield: 0, magnet: 0, double: 0, speed: 0 };

      player = {
        lane: 1,
        x: lanes[1],
        targetX: lanes[1],
        y: groundY,
        baseY: groundY,
        jumping: false,
        jumpVel: 0,
        size: 44,
        invincible: 0,
        squash: 1,
        stretch: 1,
        charConfig,
      };

      obstacles = [];
      treats = [];
      powerups = [];
      mysteryBoxes = [];
      particles = [];
      floatingTexts = [];

      // Generate bg stars
      bgStars = [];
      for (let i = 0; i < 60; i++) {
        bgStars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * (groundY - 30),
          size: Math.random() * 2 + 0.5,
          speed: Math.random() * 0.3 + 0.1,
          twinkle: Math.random() * Math.PI * 2,
        });
      }

      updateHUD();
      updateLivesHUD();

      if (isDailyBonus()) {
        claimDailyBonus();
        showToast('🔥 Daily x2 Bonus activated!', 'success');
      }

      if (animFrame) cancelAnimationFrame(animFrame);
      animFrame = requestAnimationFrame(gameLoop);
    }, 500);
  }

  function gameLoop(timestamp) {
    if (!gameRunning) return;
    if (paused) {
      animFrame = requestAnimationFrame(gameLoop);
      return;
    }

    frameCount++;
    update();
    render();

    animFrame = requestAnimationFrame(gameLoop);
  }

  function update() {
    const charConfig = player.charConfig;

    // Progressive difficulty
    difficultyLevel = 1 + Math.floor(gameDistance / 150) * 0.3;
    const speedMult = activePowerups.speed > 0 ? 1.4 : 1;
    gameSpeed = (5 + difficultyLevel * 0.6) * speedMult;
    gameDistance += gameSpeed * 0.15;

    // Background scroll
    bgOffset = (bgOffset + gameSpeed * 0.5) % 40;

    // Combo decay
    if (comboTimer > 0) {
      comboTimer--;
      if (comboTimer <= 0 && currentCombo > 1) {
        currentCombo = 1;
        updateHUD();
      }
    }

    // Power-up timers
    Object.keys(activePowerups).forEach(key => {
      if (activePowerups[key] > 0) {
        activePowerups[key]--;
        if (activePowerups[key] <= 0) {
          showToast(`${POWERUP_TYPES.find(p => p.name === key).emoji} ${key} expired`);
        }
      }
    });
    updatePowerupHUD();

    // Spawn objects
    spawnTimer++;
    const spawnRate = Math.max(15, 35 - difficultyLevel * 3);
    if (spawnTimer >= spawnRate) {
      spawnTimer = 0;
      spawnObjects();
    }

    // Update player position (smooth lane switching)
    player.x += (player.targetX - player.x) * 0.18;

    // Jump physics
    if (player.jumping) {
      player.jumpVel += 0.7;
      player.y += player.jumpVel;
      if (player.y >= player.baseY) {
        player.y = player.baseY;
        player.jumping = false;
        player.jumpVel = 0;
        player.squash = 0.7;
        player.stretch = 1.3;
      }
    }

    // Squash/stretch recovery
    player.squash += (1 - player.squash) * 0.15;
    player.stretch += (1 - player.stretch) * 0.15;

    if (player.invincible > 0) player.invincible--;

    // Screen shake decay
    if (shakeIntensity > 0) {
      shakeX = (Math.random() - 0.5) * shakeIntensity;
      shakeY = (Math.random() - 0.5) * shakeIntensity;
      shakeIntensity *= 0.85;
      if (shakeIntensity < 0.5) {
        shakeIntensity = 0;
        shakeX = 0;
        shakeY = 0;
      }
    }

    // Magnet effect
    const magnetRange = activePowerups.magnet > 0 ? 150 * charConfig.magnet : 0;

    // Move & check treats
    treats = treats.filter(t => {
      t.y += gameSpeed;
      t.bobOffset = (t.bobOffset || 0) + 0.08;

      // Magnet attraction
      if (magnetRange > 0) {
        const dx = player.x - t.x;
        const dy = player.y - t.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < magnetRange) {
          t.x += dx * 0.12;
          t.y += dy * 0.12;
        }
      }

      if (t.y > canvas.height + 50) {
        // Missed treat — reset combo
        if (comboTimer > 0) {
          comboTimer = Math.max(0, comboTimer - 30);
        }
        return false;
      }
      if (checkCollision(player, t, 0.65)) {
        collectTreat(t);
        return false;
      }
      return true;
    });

    // Move & check mystery boxes
    mysteryBoxes = mysteryBoxes.filter(m => {
      m.y += gameSpeed;
      m.bobOffset = (m.bobOffset || 0) + 0.06;
      m.sparkle = (m.sparkle || 0) + 0.1;

      if (magnetRange > 0) {
        const dx = player.x - m.x;
        const dy = player.y - m.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < magnetRange) {
          m.x += dx * 0.08;
          m.y += dy * 0.08;
        }
      }

      if (m.y > canvas.height + 50) return false;
      if (checkCollision(player, m, 0.6)) {
        collectMystery(m);
        return false;
      }
      return true;
    });

    // Move & check power-ups
    powerups = powerups.filter(p => {
      p.y += gameSpeed;
      p.glow = (p.glow || 0) + 0.08;

      if (magnetRange > 0) {
        const dx = player.x - p.x;
        const dy = player.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < magnetRange * 0.8) {
          p.x += dx * 0.08;
          p.y += dy * 0.08;
        }
      }

      if (p.y > canvas.height + 50) return false;
      if (checkCollision(player, p, 0.6)) {
        collectPowerup(p);
        return false;
      }
      return true;
    });

    // Move & check obstacles
    obstacles = obstacles.filter(o => {
      o.y += gameSpeed;
      if (o.y > canvas.height + 50) return false;

      if (checkCollision(player, o, 0.5) && player.invincible <= 0) {
        if (activePowerups.shield > 0) {
          // Shield absorbs hit
          activePowerups.shield = 0;
          showToast('🛡️ Shield blocked the hit!');
          Audio.play('powerup');
          createParticles(o.x, o.y, '#4ECDC4', 10);
          return false;
        }
        hitObstacle(o);
        return false;
      }
      return true;
    });

    // Update particles
    particles = particles.filter(p => {
      p.life--;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.size *= 0.97;
      return p.life > 0;
    });

    // Update floating texts
    floatingTexts = floatingTexts.filter(ft => {
      ft.life--;
      ft.y -= 1.5;
      ft.opacity = ft.life / ft.maxLife;
      ft.scale = 1 + (1 - ft.life / ft.maxLife) * 0.3;
      return ft.life > 0;
    });

    // Update HUD periodically
    if (frameCount % 5 === 0) {
      document.getElementById('hud-distance').textContent = Math.floor(gameDistance);
    }

    // Update missions in real-time
    if (frameCount % 60 === 0) {
      updateMission('distance', Math.floor(gameDistance));
      updateMission('treats', gameTreats);
    }
  }

  function spawnObjects() {
    const charConfig = player.charConfig;
    const laneIdx = Math.floor(Math.random() * 3);
    const r = Math.random();
    const airborne = Math.random() < 0.25; // 25% chance treat is in the air

    if (r < 0.40) {
      // Treat
      treats.push({
        x: lanes[laneIdx],
        y: -30,
        size: 30,
        emoji: '🦴',
        airborne,
        baseY: airborne ? -80 : -30,
        bobOffset: Math.random() * Math.PI * 2,
      });
      // Sometimes spawn a line of treats
      if (Math.random() < 0.3) {
        for (let i = 1; i <= 2; i++) {
          treats.push({
            x: lanes[laneIdx],
            y: -30 - i * 50,
            size: 30,
            emoji: '🦴',
            airborne: false,
            bobOffset: Math.random() * Math.PI * 2,
          });
        }
      }
    } else if (r < 0.75) {
      // Obstacle
      const type = OBSTACLE_TYPES[Math.floor(Math.random() * Math.min(OBSTACLE_TYPES.length, Math.ceil(difficultyLevel + 1)))];
      obstacles.push({
        x: lanes[laneIdx],
        y: -30,
        size: type.size,
        emoji: type.emoji,
        name: type.name,
      });
      // At higher difficulty, spawn double obstacles
      if (difficultyLevel > 3 && Math.random() < 0.3) {
        const otherLane = (laneIdx + (Math.random() < 0.5 ? 1 : 2)) % 3;
        obstacles.push({
          x: lanes[otherLane],
          y: -30,
          size: type.size,
          emoji: type.emoji,
          name: type.name,
        });
      }
    } else if (r < 0.88) {
      // Mystery box
      const luckMult = charConfig.luck;
      if (Math.random() < 0.5 * luckMult) {
        mysteryBoxes.push({
          x: lanes[laneIdx],
          y: -30,
          size: 34,
          emoji: '🎁',
          bobOffset: 0,
          sparkle: 0,
        });
      }
    } else {
      // Power-up
      const type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
      powerups.push({
        x: lanes[laneIdx],
        y: -30,
        size: 32,
        emoji: type.emoji,
        type: type.name,
        color: type.color,
        duration: type.duration,
        desc: type.desc,
        glow: 0,
      });
    }
  }

  function checkCollision(a, b, factor) {
    const dist = Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
    return dist < (a.size + b.size) * factor;
  }

  function collectTreat(t) {
    const multiplier = (activePowerups.double > 0 ? 2 : 1) * currentCombo;
    const bonus = isDailyBonus() ? 1 : 0; // extra point on daily
    const points = 1 * multiplier + bonus;
    gameTreats += points;

    currentCombo = Math.min(currentCombo + 1, 15);
    comboTimer = 120; // frames until combo resets
    bestCombo = Math.max(bestCombo, currentCombo);

    if (currentCombo >= 3) {
      Audio.play('combo');
      const comboEl = document.getElementById('combo-display');
      comboEl.classList.add('active');
      setTimeout(() => comboEl.classList.remove('active'), 300);
    } else {
      Audio.play('collect');
    }

    createParticles(t.x, t.y, '#FFD700', 6);
    addFloatingText(t.x, t.y, `+${points}`, '#FFD700');
    updateHUD();
  }

  function collectMystery(m) {
    const bonus = Math.floor(Math.random() * 25) + 10;
    gameTreats += bonus;
    mysteryCount++;
    Audio.play('mystery');
    createParticles(m.x, m.y, '#FF6B35', 12);
    addFloatingText(m.x, m.y, `🎁 +${bonus}`, '#FF6B35');
    showToast(`🎁 Mystery Box: +${bonus} treats!`);
    updateMission('mystery', 1);
    updateHUD();
  }

  function collectPowerup(p) {
    activePowerups[p.type] = p.duration;
    Audio.play('powerup');
    createParticles(p.x, p.y, p.color, 15);
    addFloatingText(p.x, p.y, p.desc, p.color);
    showToast(`${p.emoji} ${p.desc}`, 'success');
  }

  function hitObstacle(o) {
    lives--;
    currentCombo = 1;
    comboTimer = 0;
    player.invincible = 90; // 1.5 seconds invincibility
    shakeIntensity = 12;

    Audio.play('hit');
    createParticles(o.x, o.y, '#FF4444', 10);
    addFloatingText(player.x, player.y - 30, '-1 ❤️', '#FF4444');

    // Flash
    const flash = document.getElementById('hit-flash');
    flash.classList.remove('active');
    void flash.offsetWidth;
    flash.classList.add('active');

    updateLivesHUD();
    updateHUD();

    if (lives <= 0) {
      triggerGameOver();
    }
  }

  function triggerGameOver() {
    gameOver = true;
    gameRunning = false;
    Audio.play('gameover');

    // Calculate final score
    const score = gameTreats + Math.floor(gameDistance / 10);
    const isNewRecord = score > state.highScore;

    // Update state
    state.totalTreats += gameTreats;
    state.gamesPlayed++;
    if (score > state.highScore) state.highScore = score;
    if (gameDistance > state.highDistance) state.highDistance = Math.floor(gameDistance);

    addTransaction(`Game: ${charEmojis[state.selectedChar]} ${CHARS[state.selectedChar].name}`, gameTreats);
    addLeaderboardEntry(score, gameDistance, gameTreats, state.selectedChar);

    // Update missions
    updateMission('treats', gameTreats);
    updateMission('distance', Math.floor(gameDistance));
    updateMission('combo', bestCombo);
    updateMission('games', 1);

    saveState();

    // Delay transition for dramatic effect
    setTimeout(() => showScreen('end-screen'), 800);
  }

  // ========== PLAYER INPUT ==========
  function gameInput(dir) {
    if (!gameRunning || paused || gameOver) return;

    if (dir === 'left' && player.lane > 0) {
      player.lane--;
      player.targetX = lanes[player.lane];
      Audio.play('lane');
    } else if (dir === 'right' && player.lane < 2) {
      player.lane++;
      player.targetX = lanes[player.lane];
      Audio.play('lane');
    } else if (dir === 'jump' && !player.jumping) {
      const jumpPower = -13 * player.charConfig.jump;
      player.jumping = true;
      player.jumpVel = jumpPower;
      player.squash = 1.2;
      player.stretch = 0.8;
      Audio.play('jump');
    }
  }

  function togglePause() {
    if (!gameRunning || gameOver) return;
    paused = !paused;
    document.getElementById('pause-overlay').classList.toggle('active', paused);
    if (paused) {
      document.getElementById('pause-treats').textContent = gameTreats;
      document.getElementById('pause-distance').textContent = Math.floor(gameDistance);
    }
  }

  // ========== PARTICLES & EFFECTS ==========
  function createParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i + Math.random() * 0.5;
      const speed = Math.random() * 4 + 2;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: Math.floor(Math.random() * 20) + 20,
        color,
        size: Math.random() * 4 + 2,
      });
    }
  }

  function addFloatingText(x, y, text, color) {
    const life = 60;
    floatingTexts.push({ x, y, text, color, life, maxLife: life, opacity: 1, scale: 1 });
  }

  // ========== HUD UPDATES ==========
  function updateHUD() {
    document.getElementById('hud-treats').textContent = gameTreats;
    document.getElementById('hud-combo').textContent = currentCombo;
  }

  function updateLivesHUD() {
    const container = document.getElementById('hud-lives');
    container.innerHTML = '';
    for (let i = 0; i < maxLives; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart' + (i >= lives ? ' lost' : '');
      heart.textContent = '❤️';
      if (i === lives) {
        heart.classList.add('hit');
      }
      container.appendChild(heart);
    }
  }

  function updatePowerupHUD() {
    const container = document.getElementById('active-powerups');
    container.innerHTML = '';
    Object.entries(activePowerups).forEach(([key, remaining]) => {
      if (remaining <= 0) return;
      const type = POWERUP_TYPES.find(p => p.name === key);
      const pct = (remaining / type.duration) * 100;
      const el = document.createElement('div');
      el.className = 'powerup-indicator';
      el.innerHTML = `${type.emoji} <div class="timer-bar"><div class="timer-fill" style="width:${pct}%;background:${type.color}"></div></div>`;
      container.appendChild(el);
    });
  }

  // ========== RENDERER ==========
  function render() {
    ctx.save();
    ctx.translate(shakeX, shakeY);

    // Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    skyGrad.addColorStop(0, '#0a0a1e');
    skyGrad.addColorStop(0.3, '#121230');
    skyGrad.addColorStop(0.6, '#1a1a40');
    skyGrad.addColorStop(1, '#0d1f3c');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(-10, -10, canvas.width + 20, canvas.height + 20);

    // Stars with twinkling
    bgStars.forEach(s => {
      s.twinkle += 0.02;
      const brightness = 0.3 + Math.sin(s.twinkle) * 0.3;
      ctx.globalAlpha = brightness;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Moon
    ctx.fillStyle = 'rgba(255,255,230,0.9)';
    ctx.beginPath();
    ctx.arc(canvas.width - 60, 80, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,230,0.15)';
    ctx.beginPath();
    ctx.arc(canvas.width - 60, 80, 40, 0, Math.PI * 2);
    ctx.fill();

    // Distant hills (parallax layer 1)
    drawHills(groundY + 20, 0.2, 'rgba(15,20,50,0.8)', 80);

    // Nearer hills (parallax layer 2)
    drawHills(groundY + 25, 0.5, 'rgba(20,30,60,0.9)', 50);

    // Ground
    const groundGrad = ctx.createLinearGradient(0, groundY + 30, 0, canvas.height);
    groundGrad.addColorStop(0, '#1a3a1a');
    groundGrad.addColorStop(0.3, '#15301a');
    groundGrad.addColorStop(1, '#0d200d');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, groundY + 30, canvas.width, canvas.height - groundY);

    // Ground line
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 30);
    ctx.lineTo(canvas.width, groundY + 30);
    ctx.stroke();

    // Road surface
    const roadLeft = lanes[0] - 55;
    const roadRight = lanes[2] + 55;
    ctx.fillStyle = 'rgba(40,40,60,0.6)';
    ctx.fillRect(roadLeft, 0, roadRight - roadLeft, canvas.height);

    // Road edges
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(roadLeft, 0);
    ctx.lineTo(roadLeft, canvas.height);
    ctx.moveTo(roadRight, 0);
    ctx.lineTo(roadRight, canvas.height);
    ctx.stroke();

    // Lane dividers (animated)
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.setLineDash([20, 25]);
    ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const mx = (lanes[i] + lanes[i + 1]) / 2;
      ctx.beginPath();
      ctx.moveTo(mx, -40 + bgOffset);
      ctx.lineTo(mx, canvas.height + 40);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Lane glow under player
    ctx.fillStyle = 'rgba(255,107,53,0.04)';
    ctx.fillRect(player.x - 40, 0, 80, canvas.height);

    // Draw game objects
    drawTreats();
    drawMysteryBoxes();
    drawPowerups();
    drawObstacles();
    drawPlayer();
    drawParticles();
    drawFloatingTexts();

    // Shield visual
    if (activePowerups.shield > 0) {
      ctx.strokeStyle = `rgba(78,205,196,${0.3 + Math.sin(frameCount * 0.1) * 0.15})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(player.x, player.y - 5, player.size + 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `rgba(78,205,196,0.05)`;
      ctx.fill();
    }

    // Magnet field visual
    if (activePowerups.magnet > 0) {
      const magnetR = 150 * player.charConfig.magnet;
      ctx.strokeStyle = `rgba(139,92,246,${0.1 + Math.sin(frameCount * 0.05) * 0.05})`;
      ctx.setLineDash([5, 10]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(player.x, player.y, magnetR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Speed lines
    if (activePowerups.speed > 0) {
      ctx.strokeStyle = 'rgba(236,72,153,0.2)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const sx = Math.random() * canvas.width;
        const sy = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 30 + Math.random() * 20);
        ctx.stroke();
      }
    }

    // Vignette
    const vignette = ctx.createRadialGradient(
      canvas.width / 2, canvas.height / 2, canvas.height * 0.3,
      canvas.width / 2, canvas.height / 2, canvas.height * 0.8
    );
    vignette.addColorStop(0, 'transparent');
    vignette.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.restore();
  }

  function drawHills(baseY, speed, color, amplitude) {
    const offset = bgOffset * speed;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let x = 0; x <= canvas.width; x += 5) {
      const y = baseY - Math.sin((x + offset * 50) * 0.005) * amplitude - Math.sin((x + offset * 30) * 0.012) * (amplitude * 0.4);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();
  }

  function drawEmoji(emoji, x, y, size) {
    ctx.font = `${size}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, x, y);
  }

  function drawTreats() {
    treats.forEach(t => {
      const bob = Math.sin(t.bobOffset) * 4;
      ctx.globalAlpha = 1;

      // Glow
      ctx.fillStyle = 'rgba(255,215,0,0.15)';
      ctx.beginPath();
      ctx.arc(t.x, t.y + bob, t.size * 0.8, 0, Math.PI * 2);
      ctx.fill();

      drawEmoji(t.emoji, t.x, t.y + bob, t.size);
    });
    ctx.globalAlpha = 1;
  }

  function drawMysteryBoxes() {
    mysteryBoxes.forEach(m => {
      const bob = Math.sin(m.bobOffset) * 5;

      // Sparkle glow
      const glowSize = 25 + Math.sin(m.sparkle) * 8;
      ctx.fillStyle = `rgba(255,107,53,${0.1 + Math.sin(m.sparkle) * 0.05})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, glowSize, 0, Math.PI * 2);
      ctx.fill();

      // Sparkle particles
      for (let i = 0; i < 3; i++) {
        const angle = m.sparkle * 2 + i * (Math.PI * 2 / 3);
        const sx = m.x + Math.cos(angle) * 18;
        const sy = m.y + bob + Math.sin(angle) * 18;
        ctx.fillStyle = 'rgba(255,230,109,0.6)';
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      drawEmoji(m.emoji, m.x, m.y + bob, m.size);
    });
  }

  function drawPowerups() {
    powerups.forEach(p => {
      const glow = Math.sin(p.glow) * 0.15 + 0.2;
      const pulseSize = 22 + Math.sin(p.glow * 2) * 5;

      // Colored glow ring
      ctx.strokeStyle = p.color + Math.floor(glow * 255).toString(16).padStart(2, '0');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, pulseSize, 0, Math.PI * 2);
      ctx.stroke();

      // Inner glow
      ctx.fillStyle = p.color + '15';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
      ctx.fill();

      drawEmoji(p.emoji, p.x, p.y, p.size);
    });
  }

  function drawObstacles() {
    obstacles.forEach(o => {
      // Danger shadow
      ctx.fillStyle = 'rgba(231,76,60,0.08)';
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.size * 0.9, 0, Math.PI * 2);
      ctx.fill();

      drawEmoji(o.emoji, o.x, o.y, o.size);
    });
  }

  function drawPlayer() {
    if (player.invincible > 0 && Math.floor(frameCount / 3) % 2 === 0) return;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(player.x, player.baseY + 30, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Player with squash/stretch
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.scale(player.squash, player.stretch);
    drawEmoji(charEmojis[state.selectedChar], 0, 0, player.size);
    ctx.restore();

    // Double points indicator
    if (activePowerups.double > 0) {
      ctx.font = '10px Fredoka';
      ctx.fillStyle = '#F59E0B';
      ctx.textAlign = 'center';
      ctx.fillText('x2', player.x, player.y - player.size - 5);
    }
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.globalAlpha = p.life / 40;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawFloatingTexts() {
    floatingTexts.forEach(ft => {
      ctx.globalAlpha = ft.opacity;
      ctx.font = `${Math.floor(14 * ft.scale)}px Fredoka`;
      ctx.fillStyle = ft.color;
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 3;
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;
  }

  // ========== END SCREEN ==========
  function updateEndScreen() {
    const score = gameTreats + Math.floor(gameDistance / 10);
    const isNewRecord = score >= state.highScore && score > 0;

    // Trophy based on performance
    const trophyEl = document.getElementById('end-trophy');
    const titleEl = document.getElementById('end-title');
    const subtitleEl = document.getElementById('end-subtitle');

    if (gameTreats >= 100) {
      trophyEl.textContent = '🏆';
      titleEl.textContent = 'Amazing Run!';
    } else if (gameTreats >= 50) {
      trophyEl.textContent = '🥈';
      titleEl.textContent = 'Great Job!';
    } else if (gameTreats >= 20) {
      trophyEl.textContent = '🥉';
      titleEl.textContent = 'Nice Try!';
    } else {
      trophyEl.textContent = '💪';
      titleEl.textContent = 'Keep Going!';
    }

    subtitleEl.textContent = `You played as ${CHARS[state.selectedChar].name} ${charEmojis[state.selectedChar]}`;

    document.getElementById('end-treats').textContent = `+${gameTreats}`;
    document.getElementById('end-distance').textContent = `${Math.floor(gameDistance)}m`;
    document.getElementById('end-combo').textContent = `x${bestCombo}`;
    document.getElementById('end-total').textContent = state.totalTreats;

    // New record
    const recordEl = document.getElementById('new-record');
    recordEl.style.display = isNewRecord ? 'inline-block' : 'none';

    // Reward unlock check
    const box = document.getElementById('reward-unlock-box');
    const highestTier = [...REWARD_TIERS].reverse().find(t => state.totalTreats >= t.treats);
    if (highestTier) {
      box.style.display = 'block';
      document.getElementById('reward-icon').textContent = highestTier.icon;
      document.getElementById('reward-text').textContent = 'Reward Available!';
      document.getElementById('reward-desc').textContent = highestTier.reward;
      Audio.play('reward');
    } else {
      box.style.display = 'none';
    }

    // Mission progress summary
    const mpEl = document.getElementById('mission-progress-end');
    mpEl.innerHTML = '';
    state.missions.filter(m => !m.done).slice(0, 3).forEach(m => {
      const pct = Math.min((m.progress / m.target) * 100, 100);
      mpEl.innerHTML += `
        <div class="mission-progress-item">
          ${m.icon} ${m.name}
          <div class="mp-bar"><div class="mp-fill" style="width:${pct}%"></div></div>
          ${Math.floor(pct)}%
        </div>
      `;
    });

    // Confetti
    spawnConfetti();
  }

  function spawnConfetti() {
    const container = document.getElementById('confetti-container');
    container.innerHTML = '';
    const colors = ['#FF6B35', '#4ECDC4', '#FFE66D', '#8B5CF6', '#EC4899', '#27AE60', '#F59E0B'];
    for (let i = 0; i < 60; i++) {
      const c = document.createElement('div');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + '%';
      c.style.background = colors[Math.floor(Math.random() * colors.length)];
      c.style.animationDuration = (Math.random() * 2 + 2) + 's';
      c.style.animationDelay = Math.random() * 1.5 + 's';
      c.style.width = (Math.random() * 8 + 5) + 'px';
      c.style.height = (Math.random() * 8 + 5) + 'px';
      if (Math.random() > 0.5) c.style.borderRadius = '50%';
      container.appendChild(c);
    }
  }

  // ========== WALLET ==========
  function updateWallet() {
    document.getElementById('wallet-amount').textContent = state.totalTreats;

    const tiersEl = document.getElementById('reward-tiers');
    tiersEl.innerHTML = REWARD_TIERS.map(t => {
      const unlocked = state.totalTreats >= t.treats;
      const pct = Math.min(state.totalTreats / t.treats * 100, 100);
      return `
        <div class="tier-card ${unlocked ? 'unlocked' : 'locked'}">
          <div class="tier-icon">${t.icon}</div>
          <div class="tier-info">
            <div class="tier-name">${t.reward}</div>
            <div class="tier-cost">${t.treats} treats required</div>
            ${!unlocked ? `<div class="progress-bar-container"><div class="progress-bar-fill" style="width:${pct}%"></div></div>` : ''}
          </div>
          <button class="tier-action ${unlocked ? 'redeem-btn' : 'locked-btn'}"
            ${unlocked ? `data-redeem="${t.treats}" data-reward="${t.reward}"` : 'disabled'}>
            ${unlocked ? 'Redeem' : '🔒'}
          </button>
        </div>
      `;
    }).join('');

    // Redeem handlers
    tiersEl.querySelectorAll('[data-redeem]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cost = parseInt(btn.dataset.redeem);
        const reward = btn.dataset.reward;
        if (state.totalTreats >= cost) {
          state.totalTreats -= cost;
          addTransaction(`Redeemed: ${reward}`, -cost);
          saveState();
          updateWallet();
          Audio.play('reward');
          showToast(`✅ ${reward} redeemed! Check your email.`, 'success');
        }
      });
    });

    // Transactions
    const txEl = document.getElementById('tx-list');
    if (state.transactions.length === 0) {
      txEl.innerHTML = '<div style="text-align:center;color:#aaa;padding:1.5rem;font-size:0.85rem">No activity yet. Play a game!</div>';
    } else {
      txEl.innerHTML = state.transactions.slice(0, 10).map(tx => `
        <div class="tx-item">
          <div>
            <div class="tx-desc">${tx.desc}</div>
            <div class="tx-date">${tx.date}</div>
          </div>
          <div class="tx-amount ${tx.amount >= 0 ? 'positive' : 'negative'}">
            ${tx.amount >= 0 ? '+' : ''}${tx.amount} 🦴
          </div>
        </div>
      `).join('');
    }
  }

  // ========== LEADERBOARD ==========
  let currentLbTab = 'score';

  function updateLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    let entries = [...state.leaderboard];

    // Add some AI opponents for fun
    const aiPlayers = [
      { name: 'PawMaster', char: 'dog', score: 420, distance: 890, treats: 280 },
      { name: 'FelineFury', char: 'cat', score: 380, distance: 750, treats: 220 },
      { name: 'HopKing', char: 'rabbit', score: 310, distance: 620, treats: 180 },
      { name: 'SkyWing', char: 'parrot', score: 275, distance: 580, treats: 150 },
      { name: 'TreatSeeker', char: 'dog', score: 220, distance: 450, treats: 120 },
    ];

    // Merge AI with real entries
    const allEntries = [...entries, ...aiPlayers.map(ai => ({
      ...ai,
      date: 'Today',
      isAI: true,
    }))];

    // Sort by current tab
    allEntries.sort((a, b) => b[currentLbTab] - a[currentLbTab]);

    if (allEntries.length === 0) {
      list.innerHTML = '<div style="text-align:center;color:#aaa;padding:2rem">Play a game to appear here!</div>';
      return;
    }

    list.innerHTML = allEntries.slice(0, 10).map((e, i) => {
      const rank = i + 1;
      const rankClass = rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : '';
      const medals = ['👑', '🥈', '🥉'];
      const rankDisplay = rank <= 3 ? medals[rank - 1] : rank;
      const isYou = !e.isAI;

      return `
        <div class="lb-entry ${rank <= 3 ? 'top-3' : ''}">
          <div class="lb-rank ${rankClass}">${rankDisplay}</div>
          <div class="lb-avatar">${CHARS[e.char]?.emoji || '🐕'}</div>
          <div class="lb-info">
            <div class="lb-name">${e.name || CHARS[e.char]?.name || 'Player'}${isYou ? ' (You)' : ''}</div>
            <div class="lb-detail">${e.date}</div>
          </div>
          <div class="lb-score">${e[currentLbTab]}${currentLbTab === 'distance' ? 'm' : ''}</div>
        </div>
      `;
    }).join('');
  }

  // ========== MISSIONS ==========
  function updateMissions() {
    generateMissions();

    const list = document.getElementById('missions-list');
    list.innerHTML = state.missions.map(m => {
      const pct = Math.min((m.progress / m.target) * 100, 100);
      return `
        <div class="mission-card ${m.done ? 'completed' : ''}">
          <div class="mission-icon">${m.icon}</div>
          <div class="mission-info">
            <div class="mission-name">${m.name}</div>
            <div class="mission-desc">${m.desc}</div>
            <div class="mission-bar"><div class="mission-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <div class="mission-reward">
            <span>+${m.reward}</span>🦴
          </div>
          <div class="mission-check">${m.done ? '✅' : '⬜'}</div>
        </div>
      `;
    }).join('');

    // Timer until midnight
    updateMissionTimer();
  }

  function updateMissionTimer() {
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = midnight - now;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    document.getElementById('missions-timer').textContent =
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  setInterval(updateMissionTimer, 1000);

  // ========== EVENT LISTENERS ==========
  function initEventListeners() {
    // Homepage buttons
    document.getElementById('btn-main-play').addEventListener('click', () => {
      Audio.play('click');
      showScreen('char-select');
    });
    document.getElementById('btn-wallet').addEventListener('click', () => {
      Audio.play('click');
      showScreen('wallet-screen');
    });
    document.getElementById('btn-leaderboard').addEventListener('click', () => {
      Audio.play('click');
      showScreen('leaderboard-screen');
    });
    document.getElementById('btn-missions').addEventListener('click', () => {
      Audio.play('click');
      showScreen('missions-screen');
    });

    // Character select
    document.getElementById('btn-start-game').addEventListener('click', () => {
      Audio.play('click');
      showTutorial();
    });

    // Tutorial
    document.getElementById('btn-tutorial-next').addEventListener('click', nextTutorial);
    document.getElementById('btn-tutorial-skip').addEventListener('click', skipTutorial);

    // Game controls
    document.getElementById('btn-pause').addEventListener('click', togglePause);
    document.getElementById('btn-resume').addEventListener('click', togglePause);
    document.getElementById('btn-quit-game').addEventListener('click', () => {
      Audio.play('click');
      triggerGameOver();
    });

    // Mobile control buttons
    document.querySelectorAll('.ctrl-btn').forEach(btn => {
      const dir = btn.dataset.dir;
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        gameInput(dir);
      });
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        gameInput(dir);
      });
    });

    // End screen buttons
    document.getElementById('btn-end-redeem').addEventListener('click', () => {
      Audio.play('click');
      showScreen('wallet-screen');
    });
    document.getElementById('btn-end-replay').addEventListener('click', () => {
      Audio.play('click');
      showScreen('char-select');
    });
    document.getElementById('btn-end-home').addEventListener('click', () => {
      Audio.play('click');
      showScreen('homepage');
    });

    // Shop button
    document.getElementById('btn-shop').addEventListener('click', () => {
      showToast('🛒 Opening PetCorner UAE Shop...');
    });

    // Back buttons
    document.querySelectorAll('.back-btn[data-to]').forEach(btn => {
      btn.addEventListener('click', () => {
        Audio.play('click');
        showScreen(btn.dataset.to);
      });
    });

    // Nav bar buttons
    document.querySelectorAll('.nav-item[data-to]').forEach(btn => {
      btn.addEventListener('click', () => {
        Audio.play('click');
        showScreen(btn.dataset.to);
      });
    });

    // Leaderboard tabs
    document.querySelectorAll('.lb-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentLbTab = tab.dataset.lb;
        updateLeaderboard();
      });
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      if (currentScreen !== 'game-screen') return;
      switch (e.key) {
        case 'ArrowLeft': case 'a': case 'A': gameInput('left'); break;
        case 'ArrowRight': case 'd': case 'D': gameInput('right'); break;
        case 'ArrowUp': case 'w': case 'W': case ' ': e.preventDefault(); gameInput('jump'); break;
        case 'Escape': case 'p': case 'P': togglePause(); break;
      }
    });

    // Touch swipe on canvas
    let touchStartX = null, touchStartY = null, touchStartTime = null;
    const canvasEl = document.getElementById('gameCanvas');

    canvasEl.addEventListener('touchstart', (e) => {
      e.preventDefault();
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    }, { passive: false });

    canvasEl.addEventListener('touchend', (e) => {
      if (!touchStartX) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const dt = Date.now() - touchStartTime;

      // Quick tap = jump
      if (dt < 200 && Math.abs(dx) < 20 && Math.abs(dy) < 20) {
        gameInput('jump');
      } else if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 25) {
        gameInput(dx > 0 ? 'right' : 'left');
      } else if (dy < -25) {
        gameInput('jump');
      }

      touchStartX = null;
      touchStartY = null;
    });

    // Window resize
    window.addEventListener('resize', () => {
      if (currentScreen === 'game-screen' && canvas) {
        const container = document.getElementById('game-canvas-container');
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        lanes = [canvas.width * 0.2, canvas.width * 0.5, canvas.width * 0.8];
        groundY = canvas.height - 160;
        player.baseY = groundY;
        if (!player.jumping) player.y = groundY;
        player.targetX = lanes[player.lane];
      }
    });
  }

  // ========== INIT ==========
  initEventListeners();
  initCharSelect();
  updateHomepage();
  generateMissions();

})();
