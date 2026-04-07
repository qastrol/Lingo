(function initLingoAudio(global) {
  // Richtlijn per event: vul 1 of meerdere audiobestanden in.
  // Bij meerdere bestanden rouleert de manager automatisch tussen de opties.
  const DEFAULT_CONFIG = {
    // Letter goed op juiste plek (groen): korte positieve tik/beep.
    sequenceCorrect: ['./sounds/goed.mp3'],
    // Letter zit in woord maar op verkeerde plek (oranje): neutrale "bijna" cue.
    sequencePresent: ['./sounds/oranje.mp3'],
    // Letter komt niet voor (grijs): korte afwijzende/mute cue.
    sequenceAbsent: ['./sounds/fout.mp3'],

    // Start van een nieuw woord: korte start-jingle of opbouwende stinger.
    beginWord: ['./sounds/begin.mp3'],
    // Woord volledig geraden: duidelijke win-jingle.
    wordCorrect: ['./sounds/gewonnen.mp3'],
    // Woord niet geraden (na laatste poging): verlies/fout-jingle.
    wordMissed: ['./sounds/verloren.mp3'],
    // Woord afgekeurd omdat het niet in de woordenlijst staat.
    invalidWord: [
      './sounds/jp1.mp3',
      './sounds/jp2.mp3',
      './sounds/jp3.mp3',
      './sounds/geengoedwoord.mp3'
    ],
    // Onthullen van een letter in het tienletterwoord: korte reveal/plop cue.
    tenLetterReveal: ['./sounds/tienletterwoord.mp3'],

    // Teamwissel tijdens woordronde: korte "jij bent" cue (optioneel).
    turnSwitch: [],
    // Bal getrokken in grabbelfase/finale kaartfase: trek-/loting-geluid.
    grabDraw: ['./sounds/bal.mp3'],
    // Rode bal in grabbelfase.
    grabRedBall: ['./sounds/rodebal.mp3'],
    // Groene bal in grabbelfase.
    grabGreenBall: ['./sounds/groenebal.mp3'],
    // Handmatige soundboard-knop (groen).
    soundboardGreen: ['./sounds/groen.mp3'],
    // Getal wordt afgestreept op kaart: subtiele "markeer" klik/plop.
    cardMarked: [],

    // Lingo of 3x groen gehaald: grotere beloningsjingle (mag hetzelfde als win).
    lingoOrThreeGreen: ['./sounds/gewonnen.mp3'],
    // Rode bal: opvallende fout/alert cue.
    redBall: ['./sounds/verloren.mp3'],

    // Achtergrondmuziek per poging.
    // mode: 'single' = altijd zelfde track, 'perAttempt' = aparte track per beurt 1..6.
    attemptMusic: {
      mode: 'single',
      // Gebruik bij mode 'single': 1 rustige spanningsloop voor alle pogingen.
      single: '',
      perAttempt: {
        // Oplopende spanning: poging 1 (laag) -> poging 6 (hoog).
        1: '',
        2: '',
        3: '',
        4: '',
        5: '',
        6: ''
      },
      // Achtergrondvolume (0-1). 0.35 is meestal goed onder voice-over.
      volume: 0.35,
      // true = loop track tot volgende poging/fasewissel.
      loop: true
    },

    // Vrije extra events, bv. { jackpot: ['...'], revealBonus: ['...'] }.
    extras: {}
  };

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function mergeConfig(target, patch) {
    if (!patch || typeof patch !== 'object') return target;
    Object.keys(patch).forEach((key) => {
      const nextValue = patch[key];
      const currentValue = target[key];
      if (nextValue && typeof nextValue === 'object' && !Array.isArray(nextValue) && currentValue && typeof currentValue === 'object' && !Array.isArray(currentValue)) {
        mergeConfig(currentValue, nextValue);
      } else {
        target[key] = nextValue;
      }
    });
    return target;
  }

  function asArray(value) {
    if (!value) return [];
    if (Array.isArray(value)) return value.filter(Boolean).map((item) => String(item));
    return [String(value)];
  }

  function createLingoAudioManager() {
    const config = deepClone(DEFAULT_CONFIG);
    const rotationIndexes = {};
    const channelPlayers = new Map();
    let currentMusic = null;
    let currentMusicKey = '';

    function getEventList(eventName) {
      const named = config[eventName];
      if (named != null) return asArray(named);
      return asArray(config.extras?.[eventName]);
    }

    function pickRotatingSource(eventName) {
      const list = getEventList(eventName);
      if (!list.length) return '';
      const index = rotationIndexes[eventName] || 0;
      const source = list[index % list.length];
      rotationIndexes[eventName] = (index + 1) % list.length;
      return source;
    }

    function pickRandomSource(eventName) {
      const list = getEventList(eventName);
      if (!list.length) return '';
      const index = Math.floor(Math.random() * list.length);
      return list[index] || '';
    }

    function playSource(source, options = {}) {
      const src = String(source || '').trim();
      if (!src) return Promise.resolve();
      const fallbackMs = options.fallbackMs == null ? 500 : Number(options.fallbackMs);
      const volume = options.volume == null ? 1 : Number(options.volume);
      const loop = !!options.loop;
      return new Promise((resolve) => {
        const audio = new Audio(src);
        audio.volume = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 1;
        audio.loop = loop;

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          resolve(audio);
        };

        audio.addEventListener('ended', finish, { once: true });
        audio.addEventListener('error', finish, { once: true });
        audio.play().catch(finish);

        if (!loop && Number.isFinite(fallbackMs) && fallbackMs > 0) {
          setTimeout(finish, fallbackMs);
        }
      });
    }

    function stopChannel(channelName) {
      const key = String(channelName || '').trim();
      if (!key) return;
      const active = channelPlayers.get(key);
      if (!active) return;
      try {
        active.pause();
        active.currentTime = 0;
      } catch {
        // noop
      }
      channelPlayers.delete(key);
    }

    function playEventOnChannel(eventName, channelName, options = {}) {
      const source = options.random ? pickRandomSource(eventName) : pickRotatingSource(eventName);
      if (!source) return Promise.resolve();

      const key = String(channelName || '').trim();
      if (key) stopChannel(key);

      const src = String(source || '').trim();
      const fallbackMs = options.fallbackMs == null ? 500 : Number(options.fallbackMs);
      const volume = options.volume == null ? 1 : Number(options.volume);
      const loop = !!options.loop;

      return new Promise((resolve) => {
        const audio = new Audio(src);
        audio.volume = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 1;
        audio.loop = loop;
        if (key) channelPlayers.set(key, audio);

        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          if (key && channelPlayers.get(key) === audio) {
            channelPlayers.delete(key);
          }
          resolve(audio);
        };

        audio.addEventListener('ended', finish, { once: true });
        audio.addEventListener('error', finish, { once: true });
        audio.play().catch(finish);

        if (!loop && Number.isFinite(fallbackMs) && fallbackMs > 0) {
          setTimeout(finish, fallbackMs);
        }
      });
    }

    async function playEvent(eventName, options = {}) {
      const useRandom = !!options.random;
      const source = useRandom ? pickRandomSource(eventName) : pickRotatingSource(eventName);
      if (!source) return;
      await playSource(source, options);
    }

    function stopMusic() {
      if (!currentMusic) return;
      try {
        currentMusic.pause();
        currentMusic.currentTime = 0;
      } catch {
        // noop
      }
      currentMusic = null;
      currentMusicKey = '';
    }

    async function playAttemptMusic(attemptNumber) {
      const musicCfg = config.attemptMusic || {};
      const mode = musicCfg.mode === 'perAttempt' ? 'perAttempt' : 'single';
      const key = String(Math.max(1, Math.min(6, Number(attemptNumber || 1))));
      const source = mode === 'perAttempt'
        ? String(musicCfg.perAttempt?.[key] || '')
        : String(musicCfg.single || '');

      if (!source) {
        stopMusic();
        return;
      }

      if (currentMusicKey === source && currentMusic) return;
      stopMusic();

      const loop = musicCfg.loop !== false;
      const volume = musicCfg.volume == null ? 0.35 : Number(musicCfg.volume);
      const audio = await playSource(source, { loop, volume, fallbackMs: 0 });
      if (audio) {
        currentMusic = audio;
        currentMusicKey = source;
      }
    }

    function configure(nextConfig) {
      mergeConfig(config, nextConfig || {});
      return getConfig();
    }

    function getConfig() {
      return deepClone(config);
    }

    return {
      configure,
      getConfig,
      playEvent,
      playEventOnChannel,
      stopChannel,
      playAttemptMusic,
      stopMusic,
      playMapped(name, options = {}) {
        const mapping = {
          begin: 'beginWord',
          gewonnen: 'wordCorrect',
          verloren: 'wordMissed',
          goed: 'sequenceCorrect',
          oranje: 'sequencePresent',
          fout: 'sequenceAbsent'
        };
        const mapped = mapping[name] || name;
        return playEvent(mapped, options);
      }
    };
  }

  const manager = createLingoAudioManager();
  global.createLingoAudioManager = createLingoAudioManager;
  global.lingoAudioManager = manager;
  global.configureLingoAudio = (nextConfig) => manager.configure(nextConfig);
})(window);
