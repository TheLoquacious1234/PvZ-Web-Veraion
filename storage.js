(() => {
  const STORAGE_KEY = 'pvz_profiles_v1';
  const ACTIVE_KEY = 'pvz_active_profile_v1';

  const DEFAULT_UNLOCKS = ['Peashooter', 'Sunflower', 'WallNut'];

  function readProfiles() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.map(profile => ({
        ...profile,
        unlockedPlants: (Array.isArray(profile.unlockedPlants) ? profile.unlockedPlants : DEFAULT_UNLOCKS).map(name => name === 'Wall-nut' ? 'WallNut' : name),
        selectedSeeds: (Array.isArray(profile.selectedSeeds) ? profile.selectedSeeds : DEFAULT_UNLOCKS).map(name => name === 'Wall-nut' ? 'WallNut' : name),
        slotLimit: Number.isFinite(profile.slotLimit) ? profile.slotLimit : 8,
        highestLevel: Number.isFinite(profile.highestLevel) ? profile.highestLevel : 1,
      })) : [];
    } catch {
      return [];
    }
  }

  function writeProfiles(profiles) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles)); }
    catch (error) { console.error('Unable to save PvZ profiles:', error); throw new Error('Profile storage is unavailable or full.'); }
  }

  function seedProfile(name) {
    return {
      id: (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') ? globalThis.crypto.randomUUID() : `profile-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name,
      createdAt: Date.now(),
      highestLevel: 1,
      totalSun: 0,
      unlockedPlants: [...DEFAULT_UNLOCKS],
      selectedSeeds: [...DEFAULT_UNLOCKS],
      slotLimit: 8,
    };
  }

  const Storage = {
    getProfiles: readProfiles,
    getActiveProfile() {
      const id = localStorage.getItem(ACTIVE_KEY);
      const profiles = readProfiles();
      return profiles.find(p => p.id === id) || profiles[0] || null;
    },
    setActiveProfile(id) {
      localStorage.setItem(ACTIVE_KEY, id);
    },
    createProfile(name) {
      const profiles = readProfiles();
      const profile = seedProfile(name.trim() || `Player ${profiles.length + 1}`);
      profiles.push(profile);
      writeProfiles(profiles);
      localStorage.setItem(ACTIVE_KEY, profile.id);
      return profile;
    },
    renameProfile(id, newName) {
      const profiles = readProfiles();
      const p = profiles.find(x => x.id === id);
      if (p) p.name = newName.trim() || p.name;
      writeProfiles(profiles);
      return p || null;
    },
    deleteProfile(id) {
      let profiles = readProfiles().filter(x => x.id !== id);
      writeProfiles(profiles);
      if (localStorage.getItem(ACTIVE_KEY) === id) {
        if (profiles[0]) localStorage.setItem(ACTIVE_KEY, profiles[0].id);
        else localStorage.removeItem(ACTIVE_KEY);
      }
      return profiles;
    },
    saveProfile(profile) {
      const profiles = readProfiles();
      const idx = profiles.findIndex(x => x.id === profile.id);
      if (idx >= 0) profiles[idx] = profile;
      else profiles.push(profile);
      writeProfiles(profiles);
    },
    ensureProfile() {
      let profile = Storage.getActiveProfile();
      if (!profile) {
        const profiles = readProfiles();
        if (profiles.length) {
          profile = profiles[0];
          localStorage.setItem(ACTIVE_KEY, profile.id);
        }
      }
      return profile;
    },
    saveProgress(profile, progress) {
      profile.highestLevel = Math.max(profile.highestLevel || 1, progress.highestLevel || 1);
      profile.totalSun = (profile.totalSun || 0) + (progress.totalSun || 0);
      if (progress.unlockedPlants) {
        const set = new Set(profile.unlockedPlants || []);
        progress.unlockedPlants.forEach(p => set.add(p));
        profile.unlockedPlants = [...set];
      }
      if (progress.selectedSeeds) profile.selectedSeeds = [...progress.selectedSeeds];
      if (typeof progress.slotLimit === 'number') profile.slotLimit = progress.slotLimit;
      Storage.saveProfile(profile);
      return profile;
    },
    unlockPlant(profile, plantName) {
      if (!profile.unlockedPlants.includes(plantName)) {
        profile.unlockedPlants.push(plantName);
        Storage.saveProfile(profile);
      }
    },
    initIfEmpty() {
      const profiles = readProfiles();
      if (!profiles.length) {
        const profile = seedProfile('Player 1');
        writeProfiles([profile]);
        localStorage.setItem(ACTIVE_KEY, profile.id);
        return profile;
      }
      return Storage.ensureProfile();
    },
  };

  window.Storage = Storage;
})();
