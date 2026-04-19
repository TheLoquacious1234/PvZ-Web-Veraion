(() => {
  const worlds = [
    { start: 1, end: 10, environment: 'day', title: 'Daytime Lawn' },
    { start: 11, end: 20, environment: 'night', title: 'Backyard at Night' },
    { start: 21, end: 30, environment: 'pool', title: 'Pool Party' },
    { start: 31, end: 40, environment: 'fog', title: 'Foggy Night' },
    { start: 41, end: 50, environment: 'roof', title: 'Roof Run' },
  ];

  const unlockByLevel = {
    1: ['Peashooter'],
    2: ['Sunflower'],
    3: ['CherryBomb'],
    4: ['WallNut'],
    5: ['PotatoMine'],
    6: ['SnowPea'],
    7: ['Chomper'],
    8: ['Repeater'],
    11: ['PuffShroom'],
    12: ['SunShroom'],
    13: ['FumeShroom'],
    14: ['GraveBuster'],
    15: ['HypnoShroom'],
    21: ['LilyPad'],
    22: ['Squash'],
    23: ['Threepeater'],
    24: ['TangleKelp'],
    25: ['Jalapeno'],
    31: ['Spikeweed'],
    32: ['Torchwood'],
    33: ['TallNut'],
    34: ['Plantern'],
    35: ['CabbagePult'],
    41: ['FlowerPot'],
    42: ['KernelPult'],
    43: ['CoffeeBean'],
    44: ['Garlic'],
    45: ['UmbrellaLeaf'],
    46: ['Marigold'],
    47: ['MelonPult'],
    48: ['GatlingPea'],
    49: ['TwinSunflower'],
    50: ['GloomShroom'],
  };

  const zombiePool = {
    day: ['NormalZombie', 'FlagZombie', 'ConeheadZombie', 'PoleVaultingZombie'],
    night: ['NormalZombie', 'FlagZombie', 'ConeheadZombie', 'BucketheadZombie', 'NewspaperZombie'],
    pool: ['NormalZombie', 'FlagZombie', 'ConeheadZombie', 'BucketheadZombie', 'DuckyTubeZombie', 'SnorkelZombie'],
    fog: ['NormalZombie', 'FlagZombie', 'ConeheadZombie', 'BucketheadZombie', 'DuckyTubeZombie', 'SnorkelZombie', 'ScreenDoorZombie'],
    roof: ['NormalZombie', 'FlagZombie', 'ConeheadZombie', 'BucketheadZombie', 'FootballZombie', 'BungeeZombie'],
  };

  function createLevel(n) {
    const world = worlds.find(w => n >= w.start && n <= w.end);
    const index = n - world.start;
    const unlocks = unlockByLevel[n] || [];
    const rowCount = world.environment === 'pool' || world.environment === 'fog' ? 6 : 5;
    const waveCount = 3 + Math.floor(index / 3);
    const baseDuration = 65 + index * 3;
    const waves = [];
    for (let i = 0; i < waveCount; i++) {
      const progress = i / Math.max(1, waveCount - 1);
      const time = 8 + progress * (baseDuration - 16);
      const types = zombiePool[world.environment];
      const pool = [types[0]];
      if (progress > 0.15) pool.push(types[1]);
      if (progress > 0.35) pool.push(types[2]);
      if (progress > 0.55) pool.push(types[3] || types[2]);
      if (progress > 0.72 && types[4]) pool.push(types[4]);
      if (progress > 0.82 && types[5]) pool.push(types[5]);
      const huge = i === waveCount - 1;
      waves.push({
        time,
        huge,
        zombies: pool.map(type => ({
          type,
          count: huge ? 5 + index : 2 + Math.floor(index / 2),
          spacing: huge ? 2.6 : 4.4,
        })),
      });
    }
    return {
      id: n,
      key: `Level ${Math.floor((n - 1) / 10) + 1}-${(n - 1) % 10 + 1}`,
      label: world.title,
      environment: world.environment,
      rows: rowCount,
      slotLimit: n < 6 ? 6 : n < 16 ? 7 : 8,
      unlocks,
      waves,
      totalWaves: waveCount,
    };
  }

  const LEVELS = Array.from({ length: 50 }, (_, i) => createLevel(i + 1));

  window.Levels = {
    LEVELS,
    createLevel,
    getLevel(n) { return LEVELS[n - 1]; },
    getWorlds() { return worlds; },
  };
})();
