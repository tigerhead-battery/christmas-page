const scene = document.getElementById("scene");
const giftButton = document.getElementById("giftButton");
const replayButton = document.getElementById("replayButton");
const soundToggle = document.getElementById("soundToggle");
const introCopy = document.getElementById("introCopy");
const finalCopy = document.getElementById("finalCopy");
const logoReveal = document.getElementById("logoReveal");
const mascot = document.getElementById("mascot");
const productEnsemble = document.getElementById("productEnsemble");
const liveStatus = document.getElementById("liveStatus");
const confetti = document.getElementById("confetti");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let phase = "arriving";
let timers = [];

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function buildWinterDetails() {
  const snow = document.getElementById("snow");
  const snowFragment = document.createDocumentFragment();
  for (let index = 0; index < 52; index += 1) {
    const flake = document.createElement("i");
    flake.style.setProperty("--snow-x", `${randomBetween(0, 100).toFixed(2)}%`);
    flake.style.setProperty("--snow-size", `${randomBetween(3, 8).toFixed(1)}px`);
    flake.style.setProperty("--snow-opacity", randomBetween(0.42, 0.92).toFixed(2));
    flake.style.setProperty("--snow-duration", `${randomBetween(8, 17).toFixed(2)}s`);
    flake.style.setProperty("--snow-delay", `${randomBetween(-17, 0).toFixed(2)}s`);
    flake.style.setProperty("--snow-drift", `${randomBetween(-8, 8).toFixed(2)}vw`);
    snowFragment.appendChild(flake);
  }
  snow.appendChild(snowFragment);

  const garland = document.getElementById("garland");
  const garlandFragment = document.createDocumentFragment();
  const bulbColors = ["#fc736d", "#f7cd67", "#19c8b9", "#f8a6b2"];
  for (let index = 0; index < 17; index += 1) {
    const progress = index / 16;
    const bulb = document.createElement("span");
    bulb.style.setProperty("--bulb-left", `${1 + progress * 98}%`);
    bulb.style.setProperty("--bulb-top", `${55 + Math.sin(progress * Math.PI) * 24}px`);
    bulb.style.setProperty("--bulb-color", bulbColors[index % bulbColors.length]);
    bulb.style.setProperty("--bulb-delay", `${randomBetween(-2.8, 0).toFixed(2)}s`);
    garlandFragment.appendChild(bulb);
  }
  garland.appendChild(garlandFragment);

  const sparkles = document.getElementById("sparkles");
  const sparkleFragment = document.createDocumentFragment();
  const sparkleColors = ["#f7cd67", "#fc736d", "#19c8b9", "#fffbe7"];
  for (let index = 0; index < 20; index += 1) {
    const sparkle = document.createElement("i");
    sparkle.style.setProperty("--spark-x", `${randomBetween(24, 76).toFixed(1)}%`);
    sparkle.style.setProperty("--spark-y", `${randomBetween(4, 72).toFixed(1)}%`);
    sparkle.style.setProperty("--spark-size", `${randomBetween(10, 25).toFixed(1)}px`);
    sparkle.style.setProperty("--spark-color", sparkleColors[index % sparkleColors.length]);
    sparkle.style.setProperty("--spark-delay", `${randomBetween(0.45, 1.15).toFixed(2)}s`);
    sparkleFragment.appendChild(sparkle);
  }
  sparkles.appendChild(sparkleFragment);
}

function schedule(callback, delay) {
  const timer = window.setTimeout(callback, delay);
  timers.push(timer);
  return timer;
}

function clearTimers() {
  timers.forEach((timer) => window.clearTimeout(timer));
  timers = [];
}

function setReady() {
  if (phase !== "arriving") return;
  phase = "ready";
  scene.dataset.phase = "ready";
  liveStatus.textContent = "Your Christmas gift has arrived. Tap the gift to open it.";
}

function startExperience() {
  clearTimers();
  phase = "reset";
  scene.classList.remove("is-open");
  scene.dataset.phase = "reset";
  giftButton.disabled = false;
  introCopy.setAttribute("aria-hidden", "false");
  finalCopy.setAttribute("aria-hidden", "true");
  logoReveal.setAttribute("aria-hidden", "true");
  mascot.setAttribute("aria-hidden", "true");
  productEnsemble.setAttribute("aria-hidden", "true");
  confetti.replaceChildren();
  liveStatus.textContent = "Your Christmas gift is arriving.";
  void scene.offsetWidth;
  window.requestAnimationFrame(() => {
    phase = "arriving";
    scene.dataset.phase = "arriving";
    schedule(setReady, reducedMotion.matches ? 60 : 1850);
  });
}

function releaseConfetti() {
  if (reducedMotion.matches) return;
  const fragment = document.createDocumentFragment();
  const colors = ["#fc736d", "#f7cd67", "#19c8b9", "#82d5bb", "#f8a6b2", "#e59266"];
  for (let index = 0; index < 68; index += 1) {
    const piece = document.createElement("i");
    piece.style.setProperty("--confetti-color", colors[index % colors.length]);
    piece.style.setProperty("--confetti-w", `${randomBetween(6, 11).toFixed(1)}px`);
    piece.style.setProperty("--confetti-h", `${randomBetween(9, 17).toFixed(1)}px`);
    piece.style.setProperty("--confetti-x", `${randomBetween(-46, 46).toFixed(1)}vw`);
    piece.style.setProperty("--confetti-y", `${randomBetween(-44, 40).toFixed(1)}vh`);
    piece.style.setProperty("--confetti-r", `${randomBetween(-900, 900).toFixed(0)}deg`);
    piece.style.setProperty("--confetti-duration", `${randomBetween(1.45, 2.25).toFixed(2)}s`);
    piece.style.setProperty("--confetti-delay", `${randomBetween(0, 0.2).toFixed(2)}s`);
    fragment.appendChild(piece);
  }
  confetti.replaceChildren(fragment);
}

function revealGreeting() {
  phase = "revealed";
  scene.dataset.phase = "revealed";
  finalCopy.setAttribute("aria-hidden", "false");
  logoReveal.setAttribute("aria-hidden", "false");
  mascot.setAttribute("aria-hidden", "false");
  productEnsemble.setAttribute("aria-hidden", "false");
  liveStatus.textContent = "Merry Christmas! May your holidays be filled with joy, warmth, and bright moments. Thank you for being part of our journey.";
  releaseConfetti();
}

function openGift() {
  if (phase === "opening" || phase === "revealed") return;
  clearTimers();
  phase = "opening";
  scene.dataset.phase = "opening";
  scene.classList.add("is-open");
  giftButton.disabled = true;
  introCopy.setAttribute("aria-hidden", "true");
  liveStatus.textContent = "Opening your Christmas surprise.";
  playOpeningSound();
  schedule(revealGreeting, reducedMotion.matches ? 30 : 760);
}

giftButton.addEventListener("click", openGift);
replayButton.addEventListener("click", () => {
  startExperience();
  giftButton.focus({ preventScroll: true });
});

// Original Web Audio chimes keep the page self-contained; sound stays off until requested.
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
let audioContext = null;
let soundEnabled = false;
let melodyTimer = null;
let melodyStep = 0;

function ensureAudio() {
  if (!AudioContextClass) return null;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playNote(frequency, offset = 0, duration = 0.55, volume = 0.025, type = "sine") {
  const context = ensureAudio();
  if (!context || !soundEnabled) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + offset;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playBell(frequency, offset, duration, volume = 0.018) {
  playNote(frequency, offset, duration, volume, "sine");
  playNote(frequency * 2, offset, duration * 0.62, volume * 0.28, "sine");
}

function playMelodyPhrase() {
  if (!soundEnabled) return;
  const E5 = 659.25;
  const F5 = 698.46;
  const G5 = 783.99;
  const C5 = 523.25;
  const D5 = 587.33;
  const mainTheme = [
    [E5, 1], [E5, 1], [E5, 2],
    [E5, 1], [E5, 1], [E5, 2],
    [E5, 1], [G5, 1], [C5, 1.5], [D5, 0.5], [E5, 2],
    [F5, 1], [F5, 1], [F5, 1.5], [F5, 0.5],
    [F5, 1], [E5, 1], [E5, 1], [E5, 0.5], [E5, 0.5]
  ];
  const endings = [
    [[E5, 1], [D5, 1], [D5, 1], [E5, 1], [D5, 2], [G5, 2]],
    [[G5, 1], [F5, 1], [D5, 1], [C5, 3]]
  ];
  const beat = 0.32;
  let cursor = 0;
  [...mainTheme, ...endings[melodyStep % endings.length]].forEach(([frequency, beats]) => {
    playBell(frequency, cursor * beat, Math.min(beats * beat * 0.92, 0.95));
    cursor += beats;
  });
  [261.63, 196.0, 261.63, 174.61, 196.0].forEach((frequency, index) => {
    playNote(frequency, index * beat * 4, beat * 1.4, 0.006, "triangle");
  });
  melodyStep += 1;
}

function playOpeningSound() {
  if (!soundEnabled) return;
  playNote(130.81, 0, 0.18, 0.045, "triangle");
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    playNote(frequency, 0.16 + index * 0.12, 0.7, 0.035, "sine");
  });
}

soundToggle.addEventListener("click", () => {
  if (!AudioContextClass) return;
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.textContent = soundEnabled ? "Sound on" : "Sound off";
  window.clearInterval(melodyTimer);
  if (soundEnabled) {
    ensureAudio();
    playMelodyPhrase();
    melodyTimer = window.setInterval(playMelodyPhrase, 10800);
  } else if (audioContext) {
    audioContext.suspend();
  }
});

document.addEventListener("visibilitychange", () => {
  if (!audioContext || !soundEnabled) return;
  if (document.hidden) audioContext.suspend();
  else audioContext.resume();
});

if (!AudioContextClass) soundToggle.hidden = true;

buildWinterDetails();
startExperience();
