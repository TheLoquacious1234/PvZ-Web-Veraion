(() => {
  const GRID_COLS = 9;
  const PLANT_RADIUS = 28;
  const ZOMBIE_W = 48;
  const ZOMBIE_H = 74;

  const PLANT_DATA = {
    Peashooter:      { cost: 100, recharge: 7.5, hp: 300, damage: 20, behavior: 'shoot' },
    Sunflower:       { cost: 50, recharge: 5, hp: 300, behavior: 'sun' },
    CherryBomb:      { cost: 150, recharge: 20, hp: 1, behavior: 'explode' },
    WallNut:         { cost: 50, recharge: 15, hp: 4000, behavior: 'wall' },
    PotatoMine:      { cost: 25, recharge: 15, hp: 300, behavior: 'mine' },
    SnowPea:         { cost: 175, recharge: 7.5, hp: 300, damage: 20, behavior: 'slowShot' },
    Chomper:         { cost: 150, recharge: 7.5, hp: 300, behavior: 'chomp' },
    Repeater:        { cost: 200, recharge: 7.5, hp: 300, damage: 20, behavior: 'doubleShot' },
    PuffShroom:      { cost: 0, recharge: 5, hp: 100, damage: 15, behavior: 'shortShot' },
    SunShroom:       { cost: 25, recharge: 5, hp: 100, behavior: 'growingSun' },
    FumeShroom:      { cost: 75, recharge: 7.5, hp: 100, damage: 40, behavior: 'pierceShot' },
    GraveBuster:     { cost: 75, recharge: 15, hp: 300, behavior: 'graveBuster' },
    HypnoShroom:     { cost: 75, recharge: 50, hp: 100, behavior: 'hypno' },
    ScaredyShroom:   { cost: 25, recharge: 7.5, hp: 100, damage: 20, behavior: 'scaredShot' },
    IceShroom:       { cost: 75, recharge: 50, hp: 100, behavior: 'freezeAll' },
    DoomShroom:      { cost: 125, recharge: 80, hp: 100, behavior: 'doom' },
    LilyPad:         { cost: 25, recharge: 5, hp: 300, behavior: 'platform' },
    Squash:          { cost: 50, recharge: 30, hp: 300, behavior: 'squash' },
    Threepeater:     { cost: 325, recharge: 7.5, hp: 300, damage: 20, behavior: 'tripleShot' },
    TangleKelp:      { cost: 25, recharge: 30, hp: 1, behavior: 'waterKill' },
    Jalapeno:        { cost: 125, recharge: 30, hp: 300, behavior: 'rowClear' },
    Spikeweed:       { cost: 100, recharge: 7.5, hp: 300, behavior: 'groundSpikes' },
    Torchwood:       { cost: 175, recharge: 7.5, hp: 300, behavior: 'torch' },
    TallNut:         { cost: 125, recharge: 30, hp: 8000, behavior: 'tallWall' },
    SeaShroom:       { cost: 0, recharge: 5, hp: 100, damage: 15, behavior: 'waterShot' },
    Plantern:        { cost: 25, recharge: 7.5, hp: 300, behavior: 'revealFog' },
    Cactus:          { cost: 125, recharge: 7.5, hp: 300, damage: 20, behavior: 'pierceShot' },
    Blover:          { cost: 100, recharge: 15, hp: 300, behavior: 'clearFog' },
    SplitPea:        { cost: 125, recharge: 7.5, hp: 300, damage: 20, behavior: 'splitShot' },
    Starfruit:       { cost: 125, recharge: 7.5, hp: 300, damage: 20, behavior: 'starShot' },
    Pumpkin:         { cost: 125, recharge: 30, hp: 4000, behavior: 'shell' },
    MagnetShroom:    { cost: 100, recharge: 15, hp: 100, behavior: 'magnet' },
    CabbagePult:     { cost: 100, recharge: 7.5, hp: 300, damage: 20, behavior: 'lobShot' },
    FlowerPot:       { cost: 25, recharge: 5, hp: 300, behavior: 'roofPot' },
    KernelPult:      { cost: 100, recharge: 7.5, hp: 300, damage: 20, behavior: 'butterShot' },
    CoffeeBean:      { cost: 75, recharge: 30, hp: 300, behavior: 'wakeUp' },
    Garlic:          { cost: 50, recharge: 30, hp: 300, behavior: 'redirect' },
    UmbrellaLeaf:    { cost: 100, recharge: 7.5, hp: 300, behavior: 'protect' },
    Marigold:        { cost: 50, recharge: 5, hp: 300, behavior: 'coin' },
    MelonPult:       { cost: 300, recharge: 7.5, hp: 300, damage: 80, behavior: 'splashLob' },
    GatlingPea:      { cost: 250, recharge: 7.5, hp: 300, damage: 20, behavior: 'quadShot' },
    TwinSunflower:   { cost: 150, recharge: 7.5, hp: 300, behavior: 'doubleSun' },
    GloomShroom:     { cost: 150, recharge: 7.5, hp: 300, damage: 30, behavior: 'radialFume' },
    Cattail:         { cost: 225, recharge: 7.5, hp: 300, damage: 20, behavior: 'homing' },
    Spikerock:       { cost: 150, recharge: 7.5, hp: 4000, behavior: 'strongSpikes' },
    CobCannon:       { cost: 500, recharge: 35, hp: 800, damage: 9999, behavior: 'cannon' },
    GoldMagnet:      { cost: 50, recharge: 15, hp: 300, behavior: 'coinMagnet' },
  };

  const PLANT_ORDER = Object.keys(PLANT_DATA);

  class Entity {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.dead = false;
    }
  }

  class Plant extends Entity {
    constructor(type, row, col, x, y) {
      super(x, y);
      this.type = type;
      this.row = row;
      this.col = col;
      this.data = PLANT_DATA[type];
      this.hp = this.data.hp;
      this.cooldown = 0;
      this.age = 0;
      this.state = {};
      if (type === 'PotatoMine') this.state.armed = false;
      if (type === 'SunShroom') this.state.growth = 0;
      if (type === 'Sunflower' || type === 'TwinSunflower') this.state.sunTimer = 8;
      if (type === 'Marigold') this.state.coinTimer = 10;
      if (type === 'CoffeeBean') this.state.used = false;
    }

    takeDamage(amount) {
      this.hp -= amount;
      if (this.hp <= 0) this.dead = true;
    }

    update(game, dt) {
      this.age += dt;
      const level = game.level;
      const zombies = game.zombies.filter(z => z.row === this.row && !z.dead && z.x > this.x - 40 && z.x < this.x + 140);
      const nearestZombie = zombies.sort((a,b) => a.x - b.x)[0] || null;
      this.cooldown = Math.max(0, this.cooldown - dt);

      if (this.type === 'Sunflower' || this.type === 'TwinSunflower') {
        this.state.sunTimer -= dt;
        if (this.state.sunTimer <= 0) {
          this.state.sunTimer = this.type === 'TwinSunflower' ? 10 : 12;
          game.spawnSun(this.x + 12, this.y - 18, 25);
          if (this.type === 'TwinSunflower') game.spawnSun(this.x + 32, this.y - 18, 25);
        }
      }

      if (this.type === 'SunShroom') {
        this.state.growth = Math.min(1, this.age / 90);
        if (!this.state.sunTimer) this.state.sunTimer = 5;
        this.state.sunTimer -= dt;
        if (this.state.sunTimer <= 0) {
          this.state.sunTimer = 10 + (1 - this.state.growth) * 5;
          const sunValue = this.state.growth < 1 ? 15 : 25;
          game.spawnSun(this.x + 10, this.y - 12, sunValue);
        }
      }

      if (this.type === 'Marigold') {
        this.state.coinTimer -= dt;
        if (this.state.coinTimer <= 0) {
          this.state.coinTimer = 12;
          game.spawnSun(this.x, this.y - 10, 10);
        }
      }

      if (this.type === 'PotatoMine') {
        if (!this.state.armed && this.age >= 14) this.state.armed = true;
        if (this.state.armed && nearestZombie && Math.abs(nearestZombie.x - this.x) < 35) {
          nearestZombie.takeDamage(9999);
          this.dead = true;
        }
      }

      if (this.type === 'CherryBomb' && this.age < 0.25) {
        game.zombies.forEach(z => {
          if (Math.abs(z.row - this.row) <= 1 && Math.abs(z.x - this.x) < 150) z.takeDamage(9999);
        });
        this.dead = true;
      }

      if (this.type === 'Squash' && nearestZombie && nearestZombie.x < this.x + 110) {
        nearestZombie.takeDamage(9999);
        this.dead = true;
      }

      if (this.type === 'Jalapeno') {
        game.zombies.forEach(z => { if (z.row === this.row) z.takeDamage(9999); });
        this.dead = true;
      }

      if (this.type === 'IceShroom') {
        game.zombies.forEach(z => { z.slowTimer = Math.max(z.slowTimer, 8); z.frozenTimer = Math.max(z.frozenTimer, 4); });
        this.dead = true;
      }

      if (this.type === 'DoomShroom' && this.age < 0.25) {
        game.zombies.forEach(z => { if (Math.abs(z.row - this.row) <= 1 && Math.abs(z.x - this.x) < 220) z.takeDamage(9999); });
        this.dead = true;
      }

      if (this.type === 'GraveBuster' && level.environment === 'night') {
        const grave = game.graves.find(g => g.row === this.row && g.col === this.col);
        if (grave) {
          grave.hp -= dt * 120;
          if (grave.hp <= 0) {
            grave.dead = true;
            this.dead = true;
          }
        }
      }

      if (this.type === 'HypnoShroom' && nearestZombie && Math.abs(nearestZombie.x - this.x) < 20) {
        nearestZombie.hypnotized = true;
        nearestZombie.direction = 1;
        this.dead = true;
      }

      if (this.type === 'TangleKelp' && level.environment === 'pool' && nearestZombie && Math.abs(nearestZombie.x - this.x) < 25) {
        nearestZombie.takeDamage(9999);
        this.dead = true;
      }

      if (this.type === 'CoffeeBean' && !this.state.used) {
        if (game.sleepingPlants && game.sleepingPlants.includes(this)) {
          this.state.used = true;
          this.dead = true;
        }
      }

      if (this.data.behavior.includes('shoot') || this.data.behavior.includes('Shot') || this.data.behavior.includes('Lob') || this.data.behavior === 'fume' || this.data.behavior === 'homing' || this.data.behavior === 'shroom') {
        this.handleShooting(game, dt, nearestZombie);
      }

      if (this.type === 'Chomper') {
        if (!this.state.chewing && nearestZombie && nearestZombie.x < this.x + 55) {
          nearestZombie.takeDamage(9999);
          this.state.chewing = 16;
        }
        if (this.state.chewing) this.state.chewing -= dt;
      }

      if (this.type === 'FumeShroom') {
        // handled by generic shooting
      }

      if (this.type === 'LilyPad' || this.type === 'FlowerPot' || this.type === 'Pumpkin') {
        // support plants
      }
    }

    handleShooting(game, dt, nearestZombie) {
      this.state.fireTimer = (this.state.fireTimer ?? 2.5);
      const shortRange = this.type === 'PuffShroom' || this.type === 'ScaredyShroom';
      const rangeOk = nearestZombie && (nearestZombie.x > this.x || shortRange ? Math.abs(nearestZombie.x - this.x) < 180 : true);
      if (this.type === 'ScaredyShroom' && nearestZombie && nearestZombie.x < this.x + 120) return;
      this.state.fireTimer -= dt;
      const fireDelay = this.type === 'Repeater' ? 1.5 : this.type === 'Sunflower' ? 999 : this.type === 'GatlingPea' ? 1.1 : this.type === 'Starfruit' ? 1.1 : this.type === 'Threepeater' ? 1.7 : this.type === 'Cattail' ? 1.0 : this.type === 'FumeShroom' ? 1.9 : this.type === 'PuffShroom' ? 2.0 : this.type === 'SnowPea' ? 1.5 : this.type === 'Peashooter' ? 1.6 : 1.8;
      if (this.state.fireTimer <= 0 && rangeOk) {
        this.state.fireTimer = fireDelay;
        const baseDamage = this.data.damage || 20;
        if (this.type === 'Repeater' || this.type === 'GatlingPea') {
          game.spawnProjectile(this.x + 30, this.y - 8, this.row, 380, baseDamage, { slow: this.type === 'Repeater' ? 0 : 0, pierce: false, kind: 'pea' });
          game.spawnProjectile(this.x + 34, this.y - 4, this.row, 380, baseDamage, { slow: 0, pierce: false, kind: 'pea' });
        } else if (this.type === 'Threepeater') {
          [-1, 0, 1].forEach(dr => game.spawnProjectile(this.x + 28, this.y - 8, this.row + dr, 360, baseDamage, { kind: 'pea' }));
        } else if (this.type === 'SplitPea') {
          game.spawnProjectile(this.x + 28, this.y - 8, this.row, 360, baseDamage, { kind: 'pea' });
          if (this.row > 0) game.spawnProjectile(this.x + 28, this.y - 8, this.row - 1, 360, baseDamage, { kind: 'pea' });
          if (this.row < game.rows - 1) game.spawnProjectile(this.x + 28, this.y - 8, this.row + 1, 360, baseDamage, { kind: 'pea' });
        } else if (this.type === 'Starfruit') {
          const dirs = [
            [1, 0], [1, -1], [1, 1], [-1, 0], [1, 2]
          ];
          dirs.forEach(([dx, dy]) => game.spawnStar(this.x + 18, this.y - 8, this.row + dy, dx * 280, baseDamage));
        } else if (this.type === 'Cattail') {
          const target = game.zombies.filter(z => !z.dead).sort((a,b) => Math.abs(a.x - (this.x+40)) - Math.abs(b.x - (this.x+40)))[0];
          const targetRow = target ? target.row : this.row;
          game.spawnProjectile(this.x + 26, this.y - 20, targetRow, 420, baseDamage, { kind: 'cat', homing: true });
        } else if (this.type === 'FumeShroom' || this.type === 'GloomShroom') {
          game.spawnProjectile(this.x + 18, this.y - 12, this.row, 260, baseDamage, { kind: 'fume', pierce: true, cloud: true });
        } else if (this.type === 'MelonPult') {
          game.spawnProjectile(this.x + 20, this.y - 18, this.row, 230, baseDamage, { kind: 'melon', lob: true, splash: 50 });
        } else if (this.type === 'KernelPult') {
          game.spawnProjectile(this.x + 20, this.y - 18, this.row, 220, baseDamage, { kind: 'kernel', lob: true });
        } else if (this.type === 'CabbagePult' || this.type === 'PuffShroom' || this.type === 'Peashooter' || this.type === 'SnowPea' || this.type === 'SunShroom' || this.type === 'ScaredyShroom') {
          game.spawnProjectile(this.x + 28, this.y - 10, this.row, this.type === 'PuffShroom' ? 290 : 360, baseDamage, { kind: this.type === 'SnowPea' ? 'snow' : 'pea', slow: this.type === 'SnowPea' ? 4 : 0 });
        }
      }
    }

    draw(ctx, game) {
      const d = this.data;
      ctx.save();
      ctx.translate(this.x, this.y);
      const colors = {
        Peashooter: '#58b65f', Sunflower: '#f2d34f', CherryBomb: '#cf4343', WallNut: '#8a5a36', PotatoMine: '#b49d4e', SnowPea: '#9fd9f2', Chomper: '#7b6ed8', Repeater: '#46a84d', PuffShroom: '#9968d6', SunShroom: '#b6a53b', FumeShroom: '#9d8ad6', GraveBuster: '#525252', HypnoShroom: '#c171b6', ScaredyShroom: '#9abf68', IceShroom: '#7ed5ff', DoomShroom: '#5f2b7b', LilyPad: '#71b36c', Squash: '#8ebf6f', Threepeater: '#59bf67', TangleKelp: '#3b8f78', Jalapeno: '#dc5b2b', Spikeweed: '#6c8158', Torchwood: '#cf6d2d', TallNut: '#7e5738', SeaShroom: '#6587d4', Plantern: '#8ebf49', Cactus: '#65a34a', Blover: '#d0e5ff', SplitPea: '#71c55b', Starfruit: '#f0be54', Pumpkin: '#cb964f', MagnetShroom: '#6475b5', CabbagePult: '#6ab25f', FlowerPot: '#a97e55', KernelPult: '#d4c477', CoffeeBean: '#7b5237', Garlic: '#ddd27b', UmbrellaLeaf: '#5ab06c', Marigold: '#e0cd55', MelonPult: '#58a95d', GatlingPea: '#3e9d49', TwinSunflower: '#ffcf4f', GloomShroom: '#5b4e8d', Cattail: '#78d4a7', Spikerock: '#7c8b74', CobCannon: '#a86b45', GoldMagnet: '#d8bd4f'
      };
      ctx.fillStyle = colors[this.type] || '#7ccc73';
      ctx.beginPath();
      ctx.arc(0, 0, PLANT_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.beginPath();
      ctx.arc(-10, -10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15210e';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.type.replace(/([A-Z])/g, ' $1').trim(), 0, 42);
      if (this.type === 'WallNut' || this.type === 'TallNut' || this.type === 'Pumpkin') {
        ctx.fillStyle = '#3a2417';
        ctx.fillRect(-18, 10, 36, 8);
      }
      if (this.type === 'PotatoMine') {
        ctx.fillStyle = this.state.armed ? '#ff8c4a' : '#6f5c2b';
        ctx.fillText(this.state.armed ? 'ARMED' : 'MINE', 0, -34);
      }
      if (this.type === 'SunShroom') {
        ctx.fillStyle = '#fff';
        ctx.fillText(Math.round(this.state.growth * 100) + '%', 0, -34);
      }
      ctx.restore();
    }
  }

  class Zombie extends Entity {
    constructor(type, row, x) {
      super(x, 0);
      this.type = type;
      this.row = row;
      this.hp = 100;
      this.speed = 18;
      this.damage = 12;
      this.armor = 0;
      this.direction = -1;
      this.attackTimer = 0;
      this.slowTimer = 0;
      this.frozenTimer = 0;
      this.hypnotized = false;
      this.state = {};
      if (type === 'FlagZombie') this.speed = 22;
      if (type === 'ConeheadZombie') { this.hp = 220; this.armor = 1; }
      if (type === 'BucketheadZombie') { this.hp = 420; this.armor = 2; }
      if (type === 'PoleVaultingZombie') { this.hp = 200; this.speed = 40; this.state.vault = true; }
      if (type === 'NewspaperZombie') { this.hp = 180; this.speed = 14; this.state.rage = false; }
      if (type === 'ScreenDoorZombie') { this.hp = 260; this.armor = 2; }
      if (type === 'FootballZombie') { this.hp = 650; this.speed = 42; this.armor = 1; }
      if (type === 'DuckyTubeZombie') { this.hp = 160; this.speed = 18; }
      if (type === 'SnorkelZombie') { this.hp = 170; this.speed = 16; this.state.submerged = true; }
      if (type === 'BungeeZombie') { this.hp = 90; this.speed = 0; this.state.airborne = true; this.state.dropTimer = 1.2; }
    }

    takeDamage(amount, kind = 'pea') {
      if (this.dead) return;
      if (this.type === 'ScreenDoorZombie' && kind === 'pea') amount *= 0.2;
      if (this.type === 'NewspaperZombie' && this.state.rage === false) {
        this.hp -= amount;
        if (this.hp <= 80) {
          this.state.rage = true;
          this.speed = 35;
          this.damage = 18;
        }
      } else {
        this.hp -= amount;
      }
      if (this.hp <= 0) this.dead = true;
    }

    update(game, dt) {
      if (this.dead) return;
      if (this.frozenTimer > 0) this.frozenTimer -= dt;
      if (this.slowTimer > 0) this.slowTimer -= dt;
      const speedMult = this.frozenTimer > 0 ? 0 : this.slowTimer > 0 ? 0.5 : 1;
      if (this.type === 'BungeeZombie') {
        this.state.dropTimer -= dt;
        if (this.state.dropTimer <= 0) {
          this.state.airborne = false;
          const col = Math.max(0, Math.min(game.boardRight - game.boardLeft, Math.floor((this.x - game.boardLeft) / game.colW)));
          const plant = game.getPlantAt(this.row, col);
          if (plant) { plant.dead = true; game.spawnSun(plant.x, plant.y, 0); }
          this.speed = 26;
        }
        return;
      }
      if (this.type === 'SnorkelZombie' && game.level.environment !== 'pool') this.state.submerged = false;
      const plant = game.getBlockingPlantAhead(this.row, this.x);
      if (plant && Math.abs(this.x - plant.x) < 42) {
        this.attackTimer -= dt;
        if (this.attackTimer <= 0) {
          this.attackTimer = 0.9;
          plant.takeDamage(this.damage * dt * 3.2);
        }
        if (this.type === 'PoleVaultingZombie' && this.state.vault) {
          this.x -= 78;
          this.state.vault = false;
        }
      } else {
        const move = this.speed * speedMult * dt;
        this.x += this.hypnotized ? move : -move;
      }
      if (this.type === 'PoleVaultingZombie' && this.state.vault && !plant) {
        this.state.vault = false;
      }
      if (this.type === 'NewspaperZombie' && !this.state.rage) this.speed = 14;
      if (this.type === 'FootballZombie') this.speed = this.hypnotized ? 42 : 42;
      if (this.hypnotized && this.x > game.boardRight + 60) this.dead = true;
      if (!this.hypnotized && this.x < game.boardLeft - 20) game.handleZombieReachedLeft(this);
    }

    draw(ctx) {
      if (this.dead) return;
      ctx.save();
      const x = this.x, y = this.y;
      ctx.translate(x, y);
      let body = '#8a9a65';
      if (this.type === 'ConeheadZombie') body = '#7b6d4b';
      if (this.type === 'BucketheadZombie') body = '#7f8c99';
      if (this.type === 'FootballZombie') body = '#4c3d8a';
      if (this.type === 'NewspaperZombie') body = '#cfc8b1';
      if (this.hypnotized) body = '#d16bd9';
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.ellipse(0, -10, 20, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2d9b2';
      ctx.beginPath(); ctx.arc(0, -38, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#201500';
      ctx.beginPath(); ctx.arc(-5, -42, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(5, -42, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-8, -30, 16, 4);
      if (this.type === 'ConeheadZombie') {
        ctx.fillStyle = '#c77f28'; ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(-18, -36); ctx.lineTo(18, -36); ctx.closePath(); ctx.fill();
      }
      if (this.type === 'BucketheadZombie') {
        ctx.fillStyle = '#8f9aa7'; ctx.fillRect(-14, -63, 28, 16);
      }
      if (this.type === 'ScreenDoorZombie') {
        ctx.fillStyle = '#82909a'; ctx.fillRect(12, -40, 18, 48);
      }
      if (this.type === 'NewspaperZombie') {
        ctx.fillStyle = '#ede8d0'; ctx.fillRect(-28, -20, 20, 26);
      }
      if (this.type === 'PoleVaultingZombie') {
        ctx.strokeStyle = '#6b4d2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-20, -10); ctx.lineTo(22, 32); ctx.stroke();
      }
      if (this.type === 'FootballZombie') {
        ctx.fillStyle = '#b5442e'; ctx.beginPath(); ctx.ellipse(0, -70, 18, 10, 0.3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.font = '10px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(this.type.replace(/Zombie$/, ''), 0, 52);
      ctx.restore();
    }
  }

  class Projectile extends Entity {
    constructor(x, y, row, speed, damage, opts = {}) {
      super(x, y);
      this.row = row;
      this.speed = speed;
      this.damage = damage;
      this.opts = opts;
      this.kind = opts.kind || 'pea';
      this.life = 12;
    }

    update(game, dt) {
      this.life -= dt;
      if (this.life <= 0) this.dead = true;
      this.x += this.speed * dt;
      if (this.row < 0 || this.row >= game.rowCount) this.dead = true;
      const zombies = game.zombies.filter(z => !z.dead && z.row === this.row);
      for (const z of zombies) {
        if (Math.abs(z.x - this.x) < 18) {
          z.takeDamage(this.damage, this.kind);
          if (this.opts.slow) z.slowTimer = Math.max(z.slowTimer, this.opts.slow);
          if (!this.opts.pierce) { this.dead = true; break; }
        }
      }
      if (this.x > game.boardRight + 40) this.dead = true;
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.fillStyle = this.kind === 'snow' ? '#daf8ff' : this.kind === 'fume' ? 'rgba(171,232,137,.75)' : '#5be14c';
      ctx.beginPath();
      if (this.kind === 'fume') ctx.arc(0, 0, 12, 0, Math.PI * 2);
      else ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  class SunToken extends Entity {
    constructor(x, y, value = 25, auto = false) {
      super(x, y);
      this.value = value;
      this.vy = auto ? 0 : 20;
      this.life = 12;
      this.auto = auto;
    }
    update(game, dt) {
      this.life -= dt;
      if (this.life <= 0) this.dead = true;
      if (!this.auto) {
        this.y += this.vy * dt;
        if (this.y > game.sunLineY) this.y = game.sunLineY;
      }
    }
    contains(px, py) { return Math.hypot(px - this.x, py - this.y) < 24; }
    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.fillStyle = '#ffd84d';
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffeaa1';
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate((Math.PI * 2 * i) / 8); ctx.fillRect(14, -4, 8, 8); ctx.restore();
      }
      ctx.restore();
    }
  }

  class LawnMower extends Entity {
    constructor(row, x) {
      super(x, 0);
      this.row = row;
      this.used = false;
      this.active = false;
      this.speed = 280;
    }
    update(game, dt) {
      if (!this.active || this.used) return;
      this.x += this.speed * dt;
      for (const z of game.zombies) {
        if (!z.dead && z.row === this.row && Math.abs(z.x - this.x) < 30) z.takeDamage(9999);
      }
      if (this.x > game.boardRight + 60) this.used = true;
    }
    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.fillStyle = this.used ? '#666' : '#d94b2b';
      ctx.fillRect(-20, -16, 34, 32);
      ctx.fillStyle = '#444'; ctx.fillRect(0, -24, 10, 8);
      ctx.fillStyle = '#ddd'; ctx.fillRect(8, -20, 18, 14);
      ctx.restore();
    }
  }

  class Grave {
    constructor(row, col, x, y) {
      this.row = row;
      this.col = col;
      this.x = x;
      this.y = y;
      this.hp = 180;
      this.dead = false;
    }
    draw(ctx) {
      if (this.dead) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.fillStyle = '#8b8b8b';
      ctx.fillRect(-12, -28, 24, 42);
      ctx.fillRect(-18, -18, 36, 8);
      ctx.fillStyle = '#5a5a5a';
      ctx.font = '12px Arial'; ctx.textAlign = 'center';
      ctx.fillText('RIP', 0, -6);
      ctx.restore();
    }
  }

  window.PVZ = {
    GRID_COLS,
    ZOMBIE_W,
    ZOMBIE_H,
    PLANT_DATA,
    PLANT_ORDER,
    Plant,
    Zombie,
    Projectile,
    SunToken,
    LawnMower,
    Grave,
  };
})();
