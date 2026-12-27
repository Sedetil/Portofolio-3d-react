import effectsUrl from "../assets/sounds/effects.mp3";
import { CAMP, coastRatio } from "./layout";
import { CLIPS, LOOPS } from "./soundClips";

// Real recordings, all CC0: BigSoundBank (Joseph Sardin), Kenney and
// Wikimedia Commons ("Elephant voice - trumpeting").
const STORAGE_KEY = "sound-effects";
// The file opens with a click at this time. Browsers add a little silence when
// they decode an MP3, and finding the click shows exactly how much.
const MARKER_TIME = 0.1;

let context;
let master;
let recording;
let loading;
let shift = 0;
let loops;
let isOn = true;
try {
  isOn = localStorage.getItem(STORAGE_KEY) !== "off";
} catch {
  // Storage can be blocked; the effects then simply start switched on
}

export const areEffectsOn = () => isOn;

// One small file holds everything. It can be decoded before audio is allowed.
export const loadEffects = () => {
  const OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (loading || !isOn || !OfflineContext) return;
  loading = fetch(effectsUrl)
    .then((response) => {
      if (!response.ok) throw new Error("Sound file not available");
      return response.arrayBuffer();
    })
    // Older Safari versions only answer through callbacks
    .then((data) => new Promise((resolve, reject) => {
      new OfflineContext(1, 1, 44100).decodeAudioData(data, resolve, reject);
    }))
    .then((buffer) => {
      const start = buffer.getChannelData(0).subarray(0, Math.round(buffer.sampleRate * 0.24));
      let loudest = 0;
      for (let i = 0; i < start.length; i++) if (Math.abs(start[i]) > Math.abs(start[loudest])) loudest = i;
      shift = loudest / buffer.sampleRate - MARKER_TIME;
      recording = buffer;
    })
    .catch(() => {
      // The island works without sound; the next key press tries again
      loading = undefined;
    });
};

export const setEffectsOn = (value) => {
  isOn = value;
  if (master) master.gain.setTargetAtTime(isOn ? 1 : 0, context.currentTime, 0.03);
  loadEffects();
  try {
    localStorage.setItem(STORAGE_KEY, isOn ? "on" : "off");
  } catch {
    // Only the choice for the next visit is lost
  }
};

// Browsers allow audio only after a key press or tap, so this runs on those
export const unlockAudio = () => {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  loadEffects();
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = isOn ? 1 : 0;
    // Keeps many sounds at once from distorting
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 12;
    master.connect(limiter).connect(context.destination);
  }
  if (context.state !== "running" && !document.hidden) context.resume().catch(() => {});
};

// What each event plays: which recordings, how loud, and how fast.
// `every` is the shortest time between two of them.
const EFFECTS = {
  horn: { clip: "horn", gain: 0.9, times: [0, 0.23] },
  coin: { clip: "coin", gain: 0.8, spread: 0.04 },
  win: { clip: "win", gain: 0.7 },
  note: { clip: "note", gain: 0.6 },
  arrive: { clip: "arrive", gain: 0.4 },
  open: { clip: "open", gain: 0.45 },
  close: { clip: "close", gain: 0.45 },

  letter: { clip: "woodSolid", gain: 0.9, rate: 0.9 },
  crate: { clip: "plank", gain: 0.9 },
  coconut: { clip: "woodLight", gain: 0.75, rate: 0.85 },
  pin: { clip: "woodLight", gain: 0.85, rate: 1.2, spread: 0.12 },
  egg: { clip: "plastic", gain: 0.6, rate: 1.25 },
  cone: { clip: "plastic", gain: 0.8, rate: 0.85 },
  metal: { clip: "metal", gain: 0.45 },
  football: { clip: "kick", gain: 1 },
  bowling: { clip: "woodDeep", gain: 1 },

  bump: { clip: "thud", gain: 0.7 },
  land: { clip: "soft", gain: 1 },
  splash: { clip: "splash", gain: 0.7, every: 0.6 },
  chicken: { clip: "hen", gain: 0.5, every: 0.8 },
  // Waits for the horn to finish before answering
  elephant: { clip: "elephant", gain: 0.9, spread: 0.05, every: 1.4, times: [0.5] },
};

const lastPlayed = {};
const lastClip = {};

const startClip = (name, { gain, rate, pan, delay }) => {
  // Never the same recording twice in a row when there are several
  const clips = CLIPS[name];
  let index = Math.floor(Math.random() * clips.length);
  if (clips.length > 1 && index === lastClip[name]) index = (index + 1) % clips.length;
  lastClip[name] = index;
  const [start, length] = clips[index];

  const source = context.createBufferSource();
  const volume = context.createGain();
  source.buffer = recording;
  source.playbackRate.value = rate;
  volume.gain.value = gain;
  source.connect(volume);
  if (pan && context.createStereoPanner) {
    const panner = context.createStereoPanner();
    panner.pan.value = Math.max(-0.7, Math.min(0.7, pan));
    volume.connect(panner).connect(master);
  } else volume.connect(master);
  source.start(context.currentTime + delay, start + shift, length);
};

export const playEffect = (name, { volume = 1, pan = 0, askedAt = performance.now() } = {}) => {
  const effect = EFFECTS[name];
  if (!isOn || !effect || !context || volume < 0.04 || document.hidden) return;
  // The first key press also switches audio on, which takes a moment
  if (context.state !== "running" || !recording) {
    if (performance.now() - askedAt < 600) setTimeout(() => playEffect(name, { volume, pan, askedAt }), 30);
    return;
  }
  const { clip, gain, rate = 1, spread = 0.07, every = 0.05, times = [0] } = effect;
  const now = context.currentTime;
  if (now - (lastPlayed[name] ?? -10) < every) return;
  lastPlayed[name] = now;
  const pitch = name === "horn" ? 1 : rate * (1 + (Math.random() * 2 - 1) * spread);
  for (const delay of times) startClip(clip, { gain: gain * Math.min(1, volume), rate: pitch, pan, delay });
};

const createLoops = () =>
  Object.fromEntries(Object.entries(LOOPS).map(([name, [start, length]]) => {
    const source = context.createBufferSource();
    const volume = context.createGain();
    source.buffer = recording;
    source.loop = true;
    source.loopStart = start + shift;
    source.loopEnd = start + shift + length;
    volume.gain.value = 0;
    source.connect(volume).connect(master);
    source.start(0, start + shift);
    return [name, { gain: volume.gain, rate: source.playbackRate }];
  }));

let updatedAt = 0;

// Called on every frame, but 15 updates a second sound just as smooth
export const updateAmbience = (game) => {
  if (!isOn || !recording || context?.state !== "running" || !game.hasStarted) return;
  const now = context.currentTime;
  if (now - updatedAt < 0.066) return;
  updatedAt = now;
  loops ??= createLoops();
  const { car } = game;
  const speed = Math.abs(car.speed);
  const isInAir = car.y > game.ground + 0.15;
  const set = (param, value, time = 0.1) => param.setTargetAtTime(value, now, time);

  // Silent while parked, so nobody has to read a project over a running engine
  set(loops.engine.rate, 0.95 + Math.min(speed, 25) * 0.04 + (isInAir ? 0.25 : 0), 0.12);
  set(loops.engine.gain, speed > 0.4 ? 0.28 + Math.min(speed, 17) * 0.012 : 0, 0.15);

  const slip = Math.abs(car.vx * Math.cos(car.heading) - car.vz * Math.sin(car.heading));
  set(loops.skid.gain, !isInAir && slip > 3.5 ? Math.min(0.3, (slip - 3.5) * 0.09) : 0, 0.06);

  const shore = Math.max(0, Math.min(1, (coastRatio(car.x, car.z) - 0.45) / 0.5));
  set(loops.sea.gain, 0.16 + shore * 0.5, 0.4);

  const fire = Math.max(0, 1 - Math.hypot(car.x - CAMP.x, car.z - CAMP.z) / 16);
  set(loops.fire.gain, fire * 0.9, 0.3);
};

// Silences the loops when the visitor opens another page
export const stopAmbience = () => {
  if (!loops) return;
  for (const { gain } of Object.values(loops)) {
    gain.cancelScheduledValues(context.currentTime);
    gain.setTargetAtTime(0, context.currentTime, 0.08);
  }
};

// Phones and laptops should not keep playing in the background
document.addEventListener("visibilitychange", () => {
  if (!context) return;
  if (document.hidden) context.suspend().catch(() => {});
  else context.resume().catch(() => {});
});
