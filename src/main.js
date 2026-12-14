/*
 * Christmas experience — directed edition.
 * One GSAP master timeline (arrival -> anticipation -> celebration),
 * canvas FX (3-layer parallax snow, confetti, landing puffs),
 * and a procedural Web Audio carol unlocked by the first gesture.
 */
(function () {
  "use strict";

  const scene = document.getElementById("scene");
  const giftButton = document.getElementById("giftButton");
  const giftDrop = document.querySelector(".gift-drop");
  const replayButton = document.getElementById("replayButton");
  const soundToggle = document.getElementById("soundToggle");
  const introCopy = document.getElementById("introCopy");
  const finalCopy = document.getElementById("finalCopy");
  const logoReveal = document.getElementById("logoReveal");
  const mascot = document.getElementById("mascot");
  const productEnsemble = document.getElementById("productEnsemble");
  const liveStatus = document.getElementById("liveStatus");
  const sparkles = document.getElementById("sparkles");
  const garland = document.getElementById("garland");
  const fxCanvas = document.getElementById("fxCanvas");
  const products = Array.from(document.querySelectorAll(".product"));
  // Wrap each product in a transform layer: showcase moves animate the
  // wrapper while float/sway animate the img — no property fights.
  const productWraps = products.map((img) => {
    const wrap = document.createElement("div");
    wrap.className = "product-wrap";
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    return wrap;
  });
  // Decode product images up front so the reveal doesn't stall on first paint.
  products.forEach((img) => {
    if (img.decode) img.decode().catch(() => { /* best effort */ });
  });
  const miniGifts = Array.from(document.querySelectorAll(".mini-gift"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hasGsap = typeof window.gsap !== "undefined";

  let phase = "arriving";

  function randomBetween(min, max) {
    return Math.random() * (max - min) + min;
  }

  /* ------------------------------------------------------------------ *
   * Static DOM dressing: garland, sparkles, tree star + baubles.       *
   * ------------------------------------------------------------------ */
  (function buildGarlandAndSparkles() {
    const bulbColors = ["#fc736d", "#f7cd67", "#19c8b9", "#f8a6b2"];
    const garlandFragment = document.createDocumentFragment();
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

    const sparkleColors = ["#f7cd67", "#fc736d", "#19c8b9", "#fffbe7"];
    const sparkleFragment = document.createDocumentFragment();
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

    // Dress each fir tree: glowing star on top + big twinkling baubles.
    // The crown is three stacked sibling triangles (see .fir-tree CSS);
    // the silhouette below follows those tiers exactly.
    function foliageHalfWidth(yPercent) {
      let half = 0;
      if (yPercent <= 42) half = (yPercent / 42) * 26; // top tier
      if (yPercent >= 20 && yPercent <= 68) half = Math.max(half, ((yPercent - 20) / 48) * 38); // mid tier
      if (yPercent >= 42) half = Math.max(half, ((yPercent - 42) / 52) * 49); // bottom tier
      return half;
    }
    const baubleColors = ["#fc736d", "#f7cd67", "#fffbe7", "#f8a6b2"];
    const baubleSlots = [10, 18, 26, 34, 44, 55, 66, 77, 87];
    document.querySelectorAll(".fir-tree").forEach((tree) => {
      const star = document.createElement("u");
      star.className = "deco-star";
      tree.appendChild(star);
      baubleSlots.forEach((slot, i) => {
        const yPercent = slot + randomBetween(-2, 2);
        const halfWidth = foliageHalfWidth(yPercent) * 0.72;
        const side = i % 2 === 0 ? -1 : 1;
        const xPercent = 50 + side * randomBetween(0.15, 1) * halfWidth;
        const ball = document.createElement("u");
        ball.className = "deco-ball";
        ball.style.setProperty("--deco-left", `${xPercent.toFixed(1)}%`);
        ball.style.setProperty("--deco-top", `${yPercent.toFixed(1)}%`);
        ball.style.setProperty("--deco-size", `${randomBetween(11, 16).toFixed(0)}px`);
        ball.style.setProperty("--deco-color", baubleColors[i % baubleColors.length]);
        ball.style.setProperty("--deco-delay", `${randomBetween(-2.8, 0).toFixed(2)}s`);
        tree.appendChild(ball);
      });
    });

    // Heap gift boxes under each forest: small back row, bigger front row.
    const pileColors = ["#fc736d", "#f7cd67", "#82d5bb", "#f8a6b2", "#e59266"];
    const narrow = window.innerWidth < 500;
    const pileCount = narrow ? 6 : 8;
    document.querySelectorAll(".forest").forEach((forest, forestIndex) => {
      for (let i = 0; i < pileCount; i += 1) {
        const backRow = i < 3;
        const gift = document.createElement("u");
        gift.className = "pile-gift";
        const size = narrow
          ? (backRow ? randomBetween(20, 26) : randomBetween(26, 36))
          : (backRow ? randomBetween(22, 30) : randomBetween(32, 46));
        gift.style.setProperty("--pile-size", `${size.toFixed(0)}px`);
        gift.style.setProperty("--pile-color", pileColors[(i + forestIndex) % pileColors.length]);
        gift.style.setProperty("--pile-rotate", `${randomBetween(-9, 9).toFixed(1)}deg`);
        gift.style.left = `${(7 + (i % 5) * 19 + randomBetween(-4, 4)).toFixed(1)}%`;
        gift.style.bottom = backRow ? `${randomBetween(18, 32).toFixed(0)}px` : `${randomBetween(-4, 10).toFixed(0)}px`;
        gift.style.zIndex = backRow ? "7" : "8";
        forest.appendChild(gift);
      }
    });
  })();

  /* ------------------------------------------------------------------ *
   * Canvas FX: parallax snow (3 depth layers), confetti, landing puffs *
   * ------------------------------------------------------------------ */
  const FX = (() => {
    const ctx = fxCanvas.getContext("2d");
    const LAYERS = [
      { count: 66, rMin: 0.8, rMax: 2.0, vMin: 14, vMax: 26, aMin: 0.25, aMax: 0.5, par: 6 },
      { count: 46, rMin: 1.8, rMax: 3.2, vMin: 26, vMax: 44, aMin: 0.45, aMax: 0.72, par: 15 },
      { count: 22, rMin: 3.0, rMax: 5.2, vMin: 48, vMax: 78, aMin: 0.65, aMax: 0.95, par: 28 },
    ];
    const CONFETTI_COLORS = ["#fc736d", "#f7cd67", "#19c8b9", "#82d5bb", "#f8a6b2", "#e59266"];
    let width = 0;
    let height = 0;
    let flakes = [];
    let parts = [];
    let rafId = null;
    let lastT = 0;
    let mouseX = 0; // -1..1
    let snowOn = false;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      fxCanvas.width = Math.round(width * dpr);
      fxCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seedFlakes() {
      flakes = [];
      LAYERS.forEach((layer) => {
        for (let i = 0; i < layer.count; i += 1) {
          flakes.push({
            layer,
            x: Math.random() * width,
            y: Math.random() * height,
            r: randomBetween(layer.rMin, layer.rMax),
            v: randomBetween(layer.vMin, layer.vMax),
            a: randomBetween(layer.aMin, layer.aMax),
            swayAmp: randomBetween(10, 34),
            swayFreq: randomBetween(0.25, 0.7),
            phase: Math.random() * Math.PI * 2,
          });
        }
      });
    }

    function confettiBurst(origin) {
      for (let i = 0; i < 96; i += 1) {
        const angle = randomBetween(-Math.PI * 0.82, -Math.PI * 0.18);
        const speed = randomBetween(320, 860);
        parts.push({
          type: "rect",
          x: origin.x + randomBetween(-30, 30),
          y: origin.y + randomBetween(-14, 14),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          g: 1150,
          drag: 0.988,
          rot: Math.random() * Math.PI,
          vr: randomBetween(-11, 11),
          w: randomBetween(6, 11),
          h: randomBetween(9, 16),
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          life: 0,
          ttl: randomBetween(2.1, 3.2),
        });
      }
    }

    function puff(origin, count, spread) {
      for (let i = 0; i < count; i += 1) {
        parts.push({
          type: "puff",
          x: origin.x + randomBetween(-spread, spread),
          y: origin.y + randomBetween(-6, 6),
          vx: randomBetween(-70, 70),
          vy: randomBetween(-95, -25),
          g: 60,
          drag: 0.94,
          r: randomBetween(4, 11),
          grow: randomBetween(24, 46),
          color: "255, 251, 231",
          life: 0,
          ttl: randomBetween(0.45, 0.8),
        });
      }
    }

    function drawFlakes(t, dt) {
      flakes.forEach((f) => {
        f.y += f.v * dt;
        const sway = Math.sin(t * f.swayFreq + f.phase) * f.swayAmp;
        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        const x = f.x + sway + mouseX * f.layer.par;
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "#fffbe7";
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function drawParts(dt) {
      parts = parts.filter((p) => p.life < p.ttl);
      parts.forEach((p) => {
        p.life += dt;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const fade = Math.min(1, Math.max(0, (p.ttl - p.life) / 0.6));
        if (p.type === "rect") {
          p.rot += p.vr * dt;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          // fake 3D tumble: squash on one axis
          ctx.scale(1, Math.max(0.18, Math.abs(Math.sin(p.life * 9 + p.rot))));
          ctx.globalAlpha = fade;
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        } else {
          p.r += p.grow * dt;
          ctx.globalAlpha = fade * 0.85;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, 1)`;
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
    }

    function frame(tMs) {
      const t = tMs / 1000;
      const dt = Math.min(0.05, lastT ? t - lastT : 0.016);
      lastT = t;
      ctx.clearRect(0, 0, width, height);
      if (snowOn) drawFlakes(t, dt);
      drawParts(dt);
      if (snowOn || parts.length) {
        rafId = window.requestAnimationFrame(frame);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    }

    function kick() {
      if (rafId === null) {
        lastT = 0;
        rafId = window.requestAnimationFrame(frame);
      }
    }

    window.addEventListener("resize", () => {
      resize();
      seedFlakes();
    });
    window.addEventListener("pointermove", (event) => {
      mouseX = (event.clientX / Math.max(1, width)) * 2 - 1;
    }, { passive: true });

    resize();
    seedFlakes();

    return {
      startSnow() {
        if (reducedMotion.matches) return;
        snowOn = true;
        kick();
      },
      burst(origin) {
        if (reducedMotion.matches) return;
        confettiBurst(origin);
        kick();
      },
      puff(origin, count = 16, spread = 70) {
        if (reducedMotion.matches) return;
        puff(origin, count, spread);
        kick();
      },
    };
  })();

  /* ------------------------------------------------------------------ *
   * Sound: procedural carol (Web Audio), unlocked by the first gesture *
   * ------------------------------------------------------------------ */
  const Sound = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    const STORAGE_KEY = "xmas-sound";
    let enabled = false;
    try {
      enabled = window.localStorage.getItem(STORAGE_KEY) !== "off"; // default ON
    } catch (error) { /* private mode */ }

    let ctx = null;
    let master = null;
    let musicBus = null;
    let unlocked = false;
    let musicPlaying = false;
    let nextStart = 0;
    let phraseTimer = null;
    let phraseIndex = 0;

    const NOTE = {
      G2: 98.0, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5,
    };
    const BEAT = 0.31;
    // "We Wish You a Merry Christmas" (public domain), 3/4 — eight bars per pass.
    const BARS = [
      { chord: "C3", melody: [["G4", 1], ["C5", 1], ["C5", 0.5], ["D5", 0.5]] },
      { chord: "C3", melody: [["C5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 0.5], ["A4", 1]] },
      { chord: "F3", melody: [["A4", 1], ["D5", 1], ["D5", 0.5], ["E5", 0.5]] },
      { chord: "C3", melody: [["D5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 0.5], ["B4", 1]] },
      { chord: "C3", melody: [["G4", 1], ["E5", 1], ["E5", 0.5], ["F5", 0.5]] },
      { chord: "F3", melody: [["E5", 0.5], ["F5", 0.5], ["E5", 0.5], ["D5", 0.5], ["C5", 1]] },
      { chord: "G3", melody: [["A4", 1], ["D5", 1], ["B4", 1]] },
    ];
    const ENDINGS = [
      { chord: "C3", melody: [["C5", 3]] },
      { chord: "C3", melody: [["E5", 1.5], ["C5", 1.5]] },
    ];

    function ensureCtx() {
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
        musicBus = ctx.createGain();
        musicBus.gain.value = 0;
        musicBus.connect(master);
      }
      return ctx;
    }

    function noiseBuffer(duration) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      return buffer;
    }

    function lead(freq, t, dur) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(5.4, t);
      lfoGain.gain.setValueAtTime(freq * 0.004, t);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.055, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.038, t + Math.max(0.06, dur * 0.5));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(musicBus);
      osc.start(t);
      osc.stop(t + dur + 0.05);
      lfo.start(t);
      lfo.stop(t + dur + 0.05);
      // sparkle double, one octave up
      const bell = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bell.type = "sine";
      bell.frequency.setValueAtTime(freq * 2, t);
      bellGain.gain.setValueAtTime(0.0001, t);
      bellGain.gain.exponentialRampToValueAtTime(0.016, t + 0.02);
      bellGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 0.5));
      bell.connect(bellGain);
      bellGain.connect(musicBus);
      bell.start(t);
      bell.stop(t + Math.min(dur, 0.5) + 0.05);
    }

    function bass(rootFreq, t) {
      [[rootFreq, 0, 1.1], [rootFreq * 1.5, 1.5, 0.9]].forEach(([freq, offset, beats]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = t + offset * BEAT;
        const dur = beats * BEAT;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.045, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(musicBus);
        osc.start(start);
        osc.stop(start + dur + 0.05);
      });
    }

    function sleigh(t, accent) {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(0.07);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 7200;
      filter.Q.value = 1.1;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.013 * accent, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(musicBus);
      src.start(t);
    }

    function schedulePass(t0) {
      // schedule one full verse pass starting at absolute time t0; returns its length in seconds
      let cursor = t0;
      const bars = [...BARS, ENDINGS[phraseIndex % ENDINGS.length]];
      phraseIndex += 1;
      bars.forEach((bar) => {
        let beatInBar = 0;
        bar.melody.forEach(([name, beats]) => {
          lead(NOTE[name], cursor + beatInBar * BEAT, Math.max(0.14, beats * BEAT * 0.96));
          beatInBar += beats;
        });
        bass(NOTE[bar.chord], cursor);
        sleigh(cursor, 1);
        sleigh(cursor + BEAT, 0.45);
        sleigh(cursor + BEAT * 2, 0.6);
        cursor += 3 * BEAT;
      });
      return cursor - t0;
    }

    function chainPasses() {
      if (!musicPlaying || !ctx) return;
      const start = Math.max(ctx.currentTime + 0.06, nextStart);
      const length = schedulePass(start);
      nextStart = start + length;
      phraseTimer = window.setTimeout(chainPasses, Math.max(300, (nextStart - ctx.currentTime - 0.15) * 1000));
    }

    function startMusic() {
      if (!enabled || !unlocked || musicPlaying || !ctx) return;
      musicPlaying = true;
      nextStart = ctx.currentTime + 0.12;
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(Math.max(0.0001, musicBus.gain.value), ctx.currentTime);
      musicBus.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 1.1);
      chainPasses();
    }

    function stopMusic() {
      musicPlaying = false;
      window.clearTimeout(phraseTimer);
      if (ctx && musicBus) {
        musicBus.gain.cancelScheduledValues(ctx.currentTime);
        musicBus.gain.setValueAtTime(Math.max(0.0001, musicBus.gain.value), ctx.currentTime);
        musicBus.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
      }
    }

    function fanfare() {
      if (!enabled || !unlocked || !ctx) return;
      const t = ctx.currentTime + 0.02;
      // low thump: the gift pops open
      const thump = ctx.createOscillator();
      const thumpGain = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(170, t);
      thump.frequency.exponentialRampToValueAtTime(52, t + 0.22);
      thumpGain.gain.setValueAtTime(0.0001, t);
      thumpGain.gain.exponentialRampToValueAtTime(0.11, t + 0.015);
      thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      thump.connect(thumpGain);
      thumpGain.connect(master);
      thump.start(t);
      thump.stop(t + 0.35);
      // rising sparkle arpeggio
      ["C5", "E5", "G5", "C6", "E6"].forEach((name, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = t + 0.08 + index * 0.055;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(NOTE[name], start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.05, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
        osc.connect(gain);
        gain.connect(master);
        osc.start(start);
        osc.stop(start + 0.6);
      });
      // shimmer
      const shimmer = ctx.createBufferSource();
      shimmer.buffer = noiseBuffer(0.7);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 8800;
      const shimmerGain = ctx.createGain();
      shimmerGain.gain.setValueAtTime(0.0001, t + 0.1);
      shimmerGain.gain.exponentialRampToValueAtTime(0.014, t + 0.16);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
      shimmer.connect(hp);
      hp.connect(shimmerGain);
      shimmerGain.connect(master);
      shimmer.start(t + 0.1);
    }

    function syncButton() {
      soundToggle.setAttribute("aria-pressed", String(enabled));
      soundToggle.textContent = enabled ? "Sound on" : "Sound off";
    }

    function unlock() {
      if (!AC || unlocked) return;
      ensureCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      unlocked = true;
    }

    // Any first gesture anywhere unlocks audio (browser autoplay policy).
    ["pointerdown", "keydown", "click"].forEach((type) => {
      window.addEventListener(type, unlock, { once: false, passive: true });
    });

    soundToggle.addEventListener("click", () => {
      if (!AC) return;
      enabled = !enabled;
      try { window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off"); } catch (error) { /* ignore */ }
      unlock();
      if (enabled) {
        if (ctx && ctx.state === "suspended") ctx.resume();
        if (scene.classList.contains("is-open")) startMusic();
      } else {
        stopMusic();
      }
      syncButton();
    });

    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) ctx.suspend();
      else if (unlocked && enabled) ctx.resume();
    });

    if (!AC) soundToggle.hidden = true;
    syncButton();

    return {
      fanfare,
      startMusic,
      get enabled() { return enabled; },
    };
  })();

  /* ------------------------------------------------------------------ *
   * Shared phase plumbing                                              *
   * ------------------------------------------------------------------ */
  function giftCenter() {
    const rect = giftButton.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height * 0.45 };
  }

  function markRevealed() {
    phase = "revealed";
    scene.dataset.phase = "revealed";
    finalCopy.setAttribute("aria-hidden", "false");
    logoReveal.setAttribute("aria-hidden", "false");
    mascot.setAttribute("aria-hidden", "false");
    productEnsemble.setAttribute("aria-hidden", "false");
    liveStatus.textContent = "Merry Christmas! May your holidays be filled with joy, warmth, and bright moments. Thank you for being part of our journey.";
  }

  function beginOpen() {
    if (phase !== "ready") return false;
    phase = "opening";
    scene.dataset.phase = "opening";
    scene.classList.add("is-open");
    giftButton.disabled = true;
    introCopy.setAttribute("aria-hidden", "true");
    liveStatus.textContent = "Opening your Christmas surprise.";
    return true;
  }

  /* ------------------------------------------------------------------ *
   * Reduced-motion / no-GSAP path: static but complete                 *
   * ------------------------------------------------------------------ */
  function runStaticFlow() {
    if (!hasGsap) scene.classList.add("static-fallback");
    giftDrop.style.opacity = ""; // clear the inline pre-JS cloak
    window.setTimeout(() => {
      if (phase !== "arriving") return;
      phase = "ready";
      scene.dataset.phase = "ready";
      liveStatus.textContent = "Your Christmas gift has arrived. Tap the gift to open it.";
    }, 120);
    giftButton.addEventListener("click", () => {
      if (!beginOpen()) return;
      Sound.fanfare();
      Sound.startMusic();
      window.setTimeout(markRevealed, 60);
    });
    replayButton.addEventListener("click", () => {
      scene.classList.remove("is-open");
      phase = "ready";
      scene.dataset.phase = "ready";
      giftButton.disabled = false;
      introCopy.setAttribute("aria-hidden", "false");
      finalCopy.setAttribute("aria-hidden", "true");
      logoReveal.setAttribute("aria-hidden", "true");
      mascot.setAttribute("aria-hidden", "true");
      productEnsemble.setAttribute("aria-hidden", "true");
      liveStatus.textContent = "Your Christmas gift has arrived. Tap the gift to open it.";
      giftButton.focus({ preventScroll: true });
    });
    return;
  }

  if (!hasGsap || reducedMotion.matches) {
    runStaticFlow();
    return;
  }

  /* ------------------------------------------------------------------ *
   * Directed flow: GSAP master choreography                            *
   * ------------------------------------------------------------------ */
  gsap.defaults({ overwrite: "auto" });

  const ELASTIC_SOFT = "elastic.out(1, 0.5)";
  const ELASTIC_SNAPPY = "elastic.out(1.1, 0.38)";
  const MINI_FINALS = [
    { scale: 1, rotation: -8 },
    { scale: 0.8, rotation: 9 },
    { scale: 0.65, rotation: 5 },
  ];

  let arriveTl = null;
  let openTl = null;
  let idleTweens = [];
  let idleCalls = [];

  // Debug/verification handle (used by automated checks; harmless in production).
  window.__xmas = {
    gsap: window.gsap,
    getArrive: () => arriveTl,
    getOpen: () => openTl,
  };

  function killIdle() {
    idleTweens.forEach((t) => t.kill());
    idleTweens = [];
    idleCalls.forEach((c) => c.kill());
    idleCalls = [];
  }

  function setInitialStates() {
    gsap.set(giftDrop, { xPercent: -50, y: -(window.innerHeight + 320), rotation: -13, opacity: 1, scale: 1 });
    gsap.set(giftButton, { transformOrigin: "50% 100%", scaleX: 1, scaleY: 1, rotation: 0 });
    gsap.set(mascot, { xPercent: -50, y: 320, scale: 0.3, rotation: -6, opacity: 0, transformOrigin: "50% 100%" });
    gsap.set(logoReveal, { xPercent: -50, y: 320, scale: 0.2, rotation: -8, opacity: 0 });
    gsap.set(finalCopy, { xPercent: -50, y: 16, opacity: 0 });
    gsap.set(products, { y: 190, scale: 0.15, rotation: 0, opacity: 0, transformOrigin: "50% 100%" });
    gsap.set(productWraps, { y: 0, scale: 1 });
    miniGifts.forEach((mini, index) => {
      gsap.set(mini, { y: -(window.innerHeight + 120), scale: MINI_FINALS[index].scale, rotation: MINI_FINALS[index].rotation * 3, opacity: 1 });
    });
    gsap.set(introCopy.children, { y: 22, opacity: 0 });
  }

  function startGiftIdle() {
    const tease = gsap.timeline({ repeat: -1, repeatDelay: 3.4, delay: 1.2 });
    tease
      .to(giftButton, { rotation: -2.4, duration: 0.14, ease: "power1.inOut" })
      .to(giftButton, { rotation: 2.2, duration: 0.22, ease: "power1.inOut" })
      .to(giftButton, { rotation: -1.1, duration: 0.16, ease: "power1.inOut" })
      .to(giftButton, { rotation: 0, duration: 0.55, ease: ELASTIC_SNAPPY });
    idleTweens.push(tease);
  }

  function buildArrival() {
    const tl = gsap.timeline({
      paused: true,
      onComplete() {
        phase = "ready";
        scene.dataset.phase = "ready";
        liveStatus.textContent = "Your Christmas gift has arrived. Tap the gift to open it.";
        startGiftIdle();
      },
    });

    // Act 1 — copy fades up while the gift parachutes in.
    tl.to(introCopy.children, { y: 0, opacity: 1, duration: 0.7, stagger: 0.12, ease: "power2.out" }, 0.15);

    tl.to(giftDrop, { y: 0, rotation: 2, duration: 0.82, ease: "power2.in" }, 0.42);
    tl.to(giftDrop, { rotation: 0, duration: 0.35, ease: "power1.out" }, 1.06);
    // Touchdown: snow puff, squash, elastic recover, one secondary hop.
    tl.add(() => FX.puff(giftCenter(), 18, 90), 1.22);
    tl.to(giftButton, { scaleY: 0.82, scaleX: 1.14, duration: 0.11, ease: "power2.out" }, 1.24);
    tl.to(giftButton, { scaleY: 1, scaleX: 1, duration: 0.85, ease: ELASTIC_SNAPPY }, 1.35);
    tl.to(giftDrop, { y: -26, duration: 0.2, ease: "power1.out" }, 1.38);
    tl.to(giftDrop, { y: 0, duration: 0.5, ease: "bounce.out" }, 1.58);

    // Mini gifts tumble in after the main box lands.
    miniGifts.forEach((mini, index) => {
      const at = 1.45 + index * 0.17;
      tl.to(mini, { y: 0, rotation: MINI_FINALS[index].rotation, duration: 0.9, ease: "bounce.out" }, at);
    });

    return tl;
  }

  function mascotHop() {
    const tl = gsap.timeline();
    tl.to(mascot, { y: -30, duration: 0.26, ease: "power2.out" })
      .to(mascot, { y: 0, duration: 0.28, ease: "power1.in" })
      .to(mascot, { scaleY: 0.9, scaleX: 1.07, duration: 0.09, ease: "power1.in" }, "-=0.06")
      .to(mascot, { scaleY: 1, scaleX: 1, duration: 0.6, ease: ELASTIC_SOFT });
    return tl;
  }

  function mascotLean(direction) {
    const tl = gsap.timeline();
    tl.to(mascot, { rotation: 4.5 * direction, x: 10 * direction, duration: 0.3, ease: "power2.out" })
      .to(mascot, { rotation: 0, x: 0, duration: 0.9, ease: ELASTIC_SNAPPY });
    return tl;
  }

  function startMascotIdle() {
    const breathe = gsap.to(mascot, {
      scaleY: 1.022,
      scaleX: 0.993,
      duration: 1.7,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
    });
    idleTweens.push(breathe);

    const acts = [mascotHop, () => mascotLean(1), () => mascotLean(-1)];
    function scheduleNext() {
      const call = gsap.delayedCall(randomBetween(3.2, 5.8), () => {
        acts[Math.floor(Math.random() * acts.length)]();
        scheduleNext();
      });
      idleCalls.push(call);
    }
    scheduleNext();
  }

  // Products stay alive after the reveal: float + sway per item, a random
  // "showcase" lift every few seconds, and pointer hover lift on desktop.
  function startProductIdle() {
    products.forEach((product, index) => {
      const bob = gsap.to(product, {
        y: -(5 + (index % 3) * 2.5),
        duration: randomBetween(1.8, 2.6),
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
        delay: randomBetween(0, 1.4),
      });
      const baseTilt = parseFloat(getComputedStyle(product).getPropertyValue("--product-tilt")) || 0;
      const sway = gsap.fromTo(product,
        { rotation: baseTilt - 1.1 },
        {
          rotation: baseTilt + 1.1,
          duration: randomBetween(2.4, 3.4),
          yoyo: true,
          repeat: -1,
          ease: "sine.inOut",
          delay: randomBetween(0, 1.4),
        });
      idleTweens.push(bob, sway);
    });

    // Random product takes a quick "look at me" hop on the wrapper layer.
    function scheduleShowcase() {
      const call = gsap.delayedCall(randomBetween(4.5, 7.5), () => {
        const wrap = productWraps[Math.floor(Math.random() * productWraps.length)];
        gsap.timeline()
          .to(wrap, { y: -16, scale: 1.12, duration: 0.32, ease: "back.out(2.1)" })
          .to(wrap, { y: 0, scale: 1, duration: 0.8, ease: ELASTIC_SOFT });
        scheduleShowcase();
      });
      idleCalls.push(call);
    }
    scheduleShowcase();

    // Pointer hover lift on devices with a fine pointer.
    if (window.matchMedia("(pointer: fine)").matches) {
      productWraps.forEach((wrap) => {
        const img = wrap.firstChild;
        img.addEventListener("pointerenter", () => {
          gsap.to(wrap, { scale: 1.1, duration: 0.3, ease: "back.out(2)" });
        });
        img.addEventListener("pointerleave", () => {
          gsap.to(wrap, { scale: 1, duration: 0.7, ease: ELASTIC_SOFT });
        });
      });
    }
  }

  function openGift() {
    if (!beginOpen()) return;
    killIdle();

    const tl = gsap.timeline();
    openTl = tl;

    // Act 3 — anticipation shake, then the lid blows.
    tl.to(giftButton, { rotation: -4, scale: 0.97, duration: 0.13, ease: "power1.inOut" }, 0)
      .to(giftButton, { rotation: 3.6, duration: 0.15, ease: "power1.inOut" })
      .to(giftButton, { rotation: -1.8, duration: 0.12, ease: "power1.inOut" })
      .to(giftButton, { rotation: 0, scale: 1, duration: 0.22, ease: "power1.out" });

    // The click IS the unlock gesture: fanfare + carol fade-in right at the burst.
    tl.add(() => {
      Sound.fanfare();
      Sound.startMusic();
    }, 0.34);
    tl.add(() => FX.burst(giftCenter()), 0.36);
    tl.add(() => FX.puff(giftCenter(), 22, 110), 0.4);
    // Mini gifts bow out as the real show starts (inline styles override the CSS rule).
    tl.to(miniGifts, { opacity: 0, duration: 0.28, ease: "power1.in" }, 0.38);

    // Mascot springs out: rise with overshoot, gravity drop, squash, elastic settle.
    tl.to(mascot, { opacity: 1, duration: 0.14 }, 0.42)
      .to(mascot, { y: -52, scale: 1.05, rotation: 3.5, duration: 0.5, ease: "back.out(1.5)" }, 0.44)
      .to(mascot, { y: 0, duration: 0.34, ease: "power1.in" }, 0.98)
      .to(mascot, { scaleY: 0.87, scaleX: 1.1, duration: 0.09, ease: "power1.in" }, 1.3)
      .to(mascot, { scaleY: 1, scaleX: 1, rotation: 0, duration: 0.85, ease: ELASTIC_SNAPPY }, 1.39);

    // The empty box has done its job — it sinks away as the ensemble takes over.
    tl.to(giftDrop, { opacity: 0, scale: 0.65, y: 46, duration: 0.5, ease: "power2.in" }, 1.15);

    // Products erupt from the box and settle into the display-stand cluster.
    const stageRect = document.querySelector(".gift-stage").getBoundingClientRect();
    const stageCenter = stageRect.left + stageRect.width / 2;
    const ensembleRect = productEnsemble.getBoundingClientRect();
    products.forEach((product, index) => {
      const finalX = product.offsetLeft + product.offsetWidth / 2;
      const burstDx = stageCenter - ensembleRect.left - finalX;
      const tilt = parseFloat(getComputedStyle(product).getPropertyValue("--product-tilt")) || 0;
      tl.fromTo(product,
        { x: burstDx, y: 210, scale: 0.14, rotation: 0, opacity: 0 },
        { x: 0, y: 0, scale: 1, rotation: tilt, opacity: 1, duration: 1.05, ease: ELASTIC_SOFT },
        0.52 + index * 0.09);
    });

    // Brand ribbon swings up, greeting settles.
    tl.to(logoReveal, { opacity: 1, duration: 0.12 }, 0.88)
      .to(logoReveal, { y: 0, scale: 1, rotation: 0, duration: 0.8, ease: "back.out(1.7)" }, 0.88)
      .to(finalCopy, { opacity: 1, y: 0, duration: 0.7, ease: "power2.out" }, 1.05);

    tl.add(() => {
      markRevealed();
      startMascotIdle();
      startProductIdle();
    }, 1.7);
  }

  function startExperience() {
    killIdle();
    if (arriveTl) arriveTl.kill();
    const managed = [giftDrop, giftButton, mascot, logoReveal, finalCopy, ...products, ...miniGifts, ...Array.from(introCopy.children)];
    managed.forEach((el) => gsap.killTweensOf(el));
    scene.classList.remove("is-open");
    phase = "arriving";
    scene.dataset.phase = "arriving";
    giftButton.disabled = false;
    introCopy.setAttribute("aria-hidden", "false");
    finalCopy.setAttribute("aria-hidden", "true");
    logoReveal.setAttribute("aria-hidden", "true");
    mascot.setAttribute("aria-hidden", "true");
    productEnsemble.setAttribute("aria-hidden", "true");
    liveStatus.textContent = "Your Christmas gift is arriving.";
    setInitialStates();
    arriveTl = buildArrival();
    arriveTl.play(0);
  }

  giftButton.addEventListener("click", openGift);
  giftButton.addEventListener("pointerenter", () => {
    if (phase !== "ready") return;
    gsap.to(giftButton, { rotation: 1.6, y: -4, duration: 0.35, ease: "power2.out" });
  });
  giftButton.addEventListener("pointerleave", () => {
    if (phase !== "ready") return;
    gsap.to(giftButton, { rotation: 0, y: 0, duration: 0.6, ease: ELASTIC_SOFT });
  });
  replayButton.addEventListener("click", () => {
    startExperience();
    giftButton.focus({ preventScroll: true });
  });
  window.addEventListener("resize", () => {
    if (phase === "arriving") return; // arrival re-reads viewport anyway on replay
  });

  FX.startSnow();
  startExperience();

  /* Optional on-screen FPS probe for verification (?fps=1). */
  if (/[?&]fps=1/.test(window.location.search)) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:99;background:#000a;color:#0f6;font:12px monospace;padding:4px 8px;border-radius:6px;pointer-events:none";
    document.body.appendChild(probe);
    let frames = 0;
    let worst = 0;
    let last = performance.now();
    let bucket = last;
    (function meter(now) {
      const delta = now - last;
      last = now;
      frames += 1;
      worst = Math.max(worst, delta);
      if (now - bucket >= 1000) {
        probe.textContent = `${frames} fps | worst ${worst.toFixed(1)}ms`;
        window.__fps = { fps: frames, worstMs: Number(worst.toFixed(1)) };
        frames = 0;
        worst = 0;
        bucket = now;
      }
      window.requestAnimationFrame(meter);
    })(performance.now());
  }
})();
