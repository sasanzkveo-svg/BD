/* ==========================================================
   Happy Birthday, Shaye! — Pure Vanilla JS Interactions
   ========================================================== */

(() => {
  "use strict";

  const NAME = "Shaye";
  const STORAGE_KEY = "shaye_birthday_state_v1";

  const COMPLIMENTS = [
    `${NAME}, even mad you look unfairly gorgeous. It's honestly distracting.`,
    "You have the kind of laugh that instantly fixes a terrible day.",
    "Your taste in food, music, and outfits is elite. (Even if your taste in boyfriends is questionable today.)",
    `Fun fact verified by science: ${NAME} is 100% the main character.`,
    "You are somehow equal parts sweet angel and unstoppable sass. Best combo ever.",
    "The way your eyes light up when you're excited is my absolute favorite view.",
    "You care so deeply about the people around you, and it makes you shine.",
    "Your side-eye alone could win an Oscar. Pure cinematic talent.",
    "Every room gets noticeably better the second you walk into it.",
    "You make ordinary boring errands feel like mini adventures.",
    "Your smile should genuinely be classified as a renewable energy source.",
    "Even when we disagree, I never forget how lucky I am to have you in my life.",
    "10/10 vibe. 10/10 heart. 10/10 birthday girl. No notes.",
    "I'd pick you in every universe, even the one where you ignore my texts for 3 business days.",
    `Breaking news: ${NAME} officially turns another year iconic today.`,
  ];

  const BAD_EXCUSES = [
    {
      excuse: "Mercury was in retrograde and somehow typed my texts for me.",
      verdict: "REJECTED. Even astrology says I was wrong.",
    },
    {
      excuse: "My brain briefly switched to airplane mode at the worst possible second.",
      verdict: "REJECTED. I should have known better.",
    },
    {
      excuse: "I was possessed by the spirit of a very confused golden retriever.",
      verdict: "CUTE, STILL REJECTED. Golden retrievers listen better.",
    },
    {
      excuse: "I tried to use 100% of my brain and it made a Windows XP shutdown noise.",
      verdict: "SUSTAINED… wait no, REJECTED. Rebooting with snacks.",
    },
    {
      excuse: "Technically a pigeon distracted me outside the window.",
      verdict: `OVERRULED. You owe ${NAME} an extra dessert for that lie.`,
    },
    {
      excuse: "My common sense took an unapproved vacation day.",
      verdict: "GUILTY AS CHARGED. Sentence: infinite spoiling on her birthday.",
    },
    {
      excuse: "I was saving all my smart decisions for later this week?",
      verdict: "REJECTED. Terrible strategy, 0/10 defense.",
    },
  ];

  const RUNAWAY_LABELS = [
    "Still mad 😤",
    "Wait no—",
    `${NAME} pls 🥺`,
    "I brought snacks!",
    "You're too fast!",
    "Okay I deserve it",
    "What about cake? 🍰",
    "Stop chasing me 😭",
    "Click the cute one!",
    "I'll do the dishes!",
    "Mercy pls 🙏",
    "Fine, hug me later?",
  ];

  const VOUCHERS = [
    {
      id: "dinner",
      emoji: "🍝",
      title: "Dinner of Your Choice",
      desc: "Zero 'idk you pick' allowed. Wherever you point, we go.",
      tag: "TOP PICK",
    },
    {
      id: "movie",
      emoji: "🎬",
      title: "100% Movie Control",
      desc: "You hold the remote. No complaining and no falling asleep.",
      tag: "NO VETO",
    },
    {
      id: "backrub",
      emoji: "💆",
      title: "Deluxe Backrub Session",
      desc: "Full 30 minutes minimum, zero complaints about tired hands.",
      tag: "VIP SPA",
    },
    {
      id: "right_card",
      emoji: "🏆",
      title: '"You Were Right" Card',
      desc: "Instant argument win with a dramatic nod of respect.",
      tag: "LEGENDARY",
    },
    {
      id: "treat_run",
      emoji: "🧋",
      title: "Emergency Treat Run",
      desc: "Boba, coffee, ice cream, or fries — summoned on demand.",
      tag: "EXPRESS",
    },
    {
      id: "full_date",
      emoji: "📵",
      title: "Undivided Attention Date",
      desc: `Phone on airplane mode. All eyes, ears, and laughs on ${NAME}.`,
      tag: "PRICELESS",
    },
  ];

  // -------------------- Persistence --------------------
  const defaultState = () => ({
    claimedVouchers: [],
    notes: [],
    complimentsCollected: 0,
    forgiven: false,
  });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        claimedVouchers: Array.isArray(parsed.claimedVouchers) ? parsed.claimedVouchers : [],
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        complimentsCollected: Number(parsed.complimentsCollected) || 0,
        forgiven: Boolean(parsed.forgiven),
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }

  const state = loadState();

  // -------------------- Audio (Web Audio API) --------------------
  let audioCtx = null;
  let melodyTimer = null;
  let isPlayingMusic = false;

  function ensureAudio() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.16, type = "sine", volume = 0.08, delay = 0) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function playPopSound() {
    playTone(520, 0.09, "triangle", 0.09, 0);
    playTone(760, 0.08, "sine", 0.07, 0.04);
  }

  function playBlowSound() {
    playTone(300, 0.1, "sine", 0.05, 0);
    playTone(190, 0.14, "triangle", 0.04, 0.05);
  }

  function playChime() {
    playTone(523.25, 0.22, "sine", 0.08, 0);
    playTone(659.25, 0.22, "sine", 0.08, 0.09);
    playTone(783.99, 0.26, "sine", 0.08, 0.18);
    playTone(1046.5, 0.4, "sine", 0.09, 0.27);
  }

  function playBonk() {
    playTone(230, 0.09, "square", 0.035, 0);
    playTone(145, 0.16, "sawtooth", 0.03, 0.06);
  }

  // Happy Birthday music-box sequence: [frequencyHz, beats]
  const BIRTHDAY_NOTES = [
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [349.23, 1], [329.63, 2],
    [261.63, 0.75], [261.63, 0.25], [293.66, 1], [261.63, 1], [392.0, 1], [349.23, 2],
    [261.63, 0.75], [261.63, 0.25], [523.25, 1], [440.0, 1], [349.23, 1], [329.63, 1], [293.66, 1.5],
    [466.16, 0.75], [466.16, 0.25], [440.0, 1], [349.23, 1], [392.0, 1], [349.23, 2.2],
  ];

  const musicBtn = document.getElementById("musicBtn");
  const musicLabel = document.getElementById("musicLabel");

  function stopBirthdayTune() {
    isPlayingMusic = false;
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
    musicBtn.classList.remove("playing");
    musicBtn.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Play Birthday Tune";
  }

  function startBirthdayTune() {
    ensureAudio();
    if (!audioCtx) {
      showToast("Audio isn't supported in this browser 😢");
      return;
    }
    isPlayingMusic = true;
    musicBtn.classList.add("playing");
    musicBtn.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Playing Music Box…";

    const beatMs = 420;
    let idx = 0;

    function step() {
      if (!isPlayingMusic) return;
      const [freq, beats] = BIRTHDAY_NOTES[idx];
      const durSec = (beats * beatMs) / 1000;
      playTone(freq, durSec * 1.15, "triangle", 0.08, 0);
      playTone(freq * 2, durSec * 0.7, "sine", 0.025, 0);
      idx += 1;
      if (idx >= BIRTHDAY_NOTES.length) {
        idx = 0;
        melodyTimer = setTimeout(step, beats * beatMs + 600);
      } else {
        melodyTimer = setTimeout(step, beats * beatMs);
      }
    }

    step();
  }

  musicBtn.addEventListener("click", () => {
    if (isPlayingMusic) {
      stopBirthdayTune();
    } else {
      startBirthdayTune();
    }
  });

  // -------------------- Toast Notifications --------------------
  const toastContainer = document.getElementById("toastContainer");

  function showToast(message, duration = 3000) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    toastContainer.appendChild(el);
    setTimeout(() => {
      el.classList.add("toast-out");
      setTimeout(() => el.remove(), 320);
    }, duration);
  }

  // -------------------- Ambient Floating Layer --------------------
  const ambientLayer = document.getElementById("ambientLayer");
  const ambientSymbols = ["💖", "✨", "🌸", "💕", "⭐", "🎀", "💗"];

  for (let i = 0; i < 18; i++) {
    const span = document.createElement("span");
    span.className = "ambient-item";
    span.textContent = ambientSymbols[i % ambientSymbols.length];
    span.style.left = `${Math.random() * 100}%`;
    span.style.fontSize = `${13 + Math.random() * 13}px`;
    span.style.animationDuration = `${11 + Math.random() * 13}s`;
    span.style.animationDelay = `${-Math.random() * 18}s`;
    span.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);
    ambientLayer.appendChild(span);
  }

  // -------------------- Cursor Sparkle Trail --------------------
  const sparkleChars = ["✨", "💖", "🌸", "⭐", "💕"];
  let lastSparkleTime = 0;

  document.addEventListener("pointermove", (e) => {
    const now = Date.now();
    if (now - lastSparkleTime < 68) return;
    lastSparkleTime = now;
    const sp = document.createElement("span");
    sp.className = "cursor-sparkle";
    sp.textContent = sparkleChars[Math.floor(Math.random() * sparkleChars.length)];
    sp.style.left = `${e.clientX}px`;
    sp.style.top = `${e.clientY}px`;
    document.body.appendChild(sp);
    setTimeout(() => sp.remove(), 820);
  });

  // -------------------- Confetti & Heart Cannon --------------------
  const canvas = document.getElementById("confettiCanvas");
  const ctx2d = canvas.getContext("2d");
  const particles = [];
  let animId = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  const confettiColors = ["#ff5d8f", "#ffd166", "#a98dff", "#52ccaa", "#ff9c73", "#ff85b3"];

  function drawHeart(c, size) {
    c.beginPath();
    c.moveTo(0, size * 0.35);
    c.bezierCurveTo(-size, -size * 0.45, -size * 0.5, -size * 1.15, 0, -size * 0.45);
    c.bezierCurveTo(size * 0.5, -size * 1.15, size, -size * 0.45, 0, size * 0.35);
    c.closePath();
    c.fill();
  }

  function launchConfetti(count = 75, originX = 0.5, originY = 0.35, heartsOnly = false) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      const isHeart = heartsOnly || Math.random() < 0.28;
      particles.push({
        x: canvas.width * originX,
        y: canvas.height * originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.2,
        size: isHeart ? 6 + Math.random() * 5 : 5 + Math.random() * 6,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        life: 1,
        decay: 0.008 + Math.random() * 0.01,
        isHeart,
      });
    }
    if (!animId) {
      animateParticles();
    }
  }

  function animateParticles() {
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > canvas.height + 40) {
        particles.splice(i, 1);
        continue;
      }

      ctx2d.save();
      ctx2d.globalAlpha = Math.max(0, p.life);
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.rotation);
      ctx2d.fillStyle = p.color;

      if (p.isHeart) {
        drawHeart(ctx2d, p.size);
      } else {
        ctx2d.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.62);
      }
      ctx2d.restore();
    }

    if (particles.length > 0) {
      animId = requestAnimationFrame(animateParticles);
    } else {
      animId = null;
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // Gentle welcome confetti burst
  setTimeout(() => launchConfetti(55, 0.5, 0.26), 380);

  document.getElementById("confettiBtn").addEventListener("click", () => {
    playPopSound();
    launchConfetti(90, 0.5, 0.35);
    showToast(`Happy Birthday, ${NAME}! 🎉`);
  });

  document.getElementById("openGiftBtn").addEventListener("click", () => {
    playPopSound();
    launchConfetti(40, 0.5, 0.45, true);
  });

  // -------------------- Interactive Birthday Cake --------------------
  const candles = Array.from(document.querySelectorAll(".candle"));
  const cakeHint = document.getElementById("cakeHint");
  const relightBtn = document.getElementById("relightBtn");
  let wishTriggered = false;

  function checkCandles() {
    const outCount = candles.filter((c) => c.classList.contains("out")).length;
    if (outCount === candles.length && !wishTriggered) {
      wishTriggered = true;
      cakeHint.textContent = `✨ Make a wish, ${NAME}! Hope it comes true! ✨`;
      cakeHint.classList.add("wished");
      relightBtn.classList.remove("hidden");
      playChime();
      launchConfetti(110, 0.5, 0.32);
      launchConfetti(55, 0.2, 0.36, true);
      launchConfetti(55, 0.8, 0.36, true);
      showToast(`Wish locked in! Happy Birthday, ${NAME}! 🎂`);
    } else if (outCount > 0 && outCount < candles.length) {
      const left = candles.length - outCount;
      cakeHint.textContent = `${left} candle${left === 1 ? "" : "s"} left — keep going! 💨`;
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      if (candle.classList.contains("out")) return;
      candle.classList.add("out");
      playBlowSound();
      checkCandles();
    });
  });

  relightBtn.addEventListener("click", () => {
    candles.forEach((c) => c.classList.remove("out"));
    wishTriggered = false;
    cakeHint.textContent = "Tap all 5 candles to blow them out & make a wish ✨";
    cakeHint.classList.remove("wished");
    relightBtn.classList.add("hidden");
    playPopSound();
  });

  // -------------------- Forgiveness Mini-Game --------------------
  const forgiveArena = document.getElementById("forgiveArena");
  const forgivePrompt = document.getElementById("forgivePrompt");
  const forgiveSuccess = document.getElementById("forgiveSuccess");
  const yesForgiveBtn = document.getElementById("yesForgiveBtn");
  const noMadBtn = document.getElementById("noMadBtn");
  const dodgeCounter = document.getElementById("dodgeCounter");
  const replayGameBtn = document.getElementById("replayGameBtn");

  let dodgeCount = 0;
  let forgiveScale = 1;

  function showForgivenState(silent = false) {
    forgivePrompt.classList.add("hidden");
    forgiveSuccess.classList.remove("hidden");
    if (!silent) {
      state.forgiven = true;
      saveState();
      playChime();
      launchConfetti(100, 0.5, 0.45, true);
      launchConfetti(70, 0.25, 0.38);
      launchConfetti(70, 0.75, 0.38);
      showToast(`BEST DAY EVER! Thank you, ${NAME}! 💖`);
    }
  }

  function moveRunawayButton() {
    dodgeCount += 1;
    forgiveScale = Math.min(1.42, 1 + dodgeCount * 0.06);
    yesForgiveBtn.style.transform = `scale(${forgiveScale.toFixed(2)})`;

    const arenaRect = forgiveArena.getBoundingClientRect();
    const btnWidth = noMadBtn.offsetWidth || 130;
    const btnHeight = noMadBtn.offsetHeight || 46;
    const pad = 16;

    const maxX = Math.max(pad, arenaRect.width - btnWidth - pad);
    const maxY = Math.max(pad, arenaRect.height - btnHeight - pad);

    const randX = pad + Math.random() * Math.max(10, maxX - pad);
    const randY = pad + Math.random() * Math.max(10, maxY - pad);

    noMadBtn.classList.add("escaping");
    noMadBtn.style.left = `${randX}px`;
    noMadBtn.style.top = `${randY}px`;

    const label = RUNAWAY_LABELS[dodgeCount % RUNAWAY_LABELS.length];
    noMadBtn.textContent = label;
    dodgeCounter.textContent = `Dodges: ${dodgeCount} — that button really doesn't want you to stay mad.`;
  }

  noMadBtn.addEventListener("mouseenter", moveRunawayButton);
  noMadBtn.addEventListener("click", (e) => {
    e.preventDefault();
    playBonk();
    moveRunawayButton();
    if (dodgeCount >= 4) {
      showToast("Okay wow you're fast 😂 I'm buying extra cake.");
    }
  });

  yesForgiveBtn.addEventListener("click", () => showForgivenState(false));

  replayGameBtn.addEventListener("click", () => {
    dodgeCount = 0;
    forgiveScale = 1;
    yesForgiveBtn.style.transform = "scale(1)";
    noMadBtn.classList.remove("escaping");
    noMadBtn.style.left = "";
    noMadBtn.style.top = "";
    noMadBtn.textContent = RUNAWAY_LABELS[0];
    dodgeCounter.textContent = "";
    forgiveSuccess.classList.add("hidden");
    forgivePrompt.classList.remove("hidden");
  });

  if (state.forgiven) {
    showForgivenState(true);
  }

  // -------------------- Mood-O-Meter --------------------
  const moodSlider = document.getElementById("moodSlider");
  const moodPercent = document.getElementById("moodPercent");
  const moodCaption = document.getElementById("moodCaption");
  const moodSvg = document.getElementById("moodSvg");
  const moodHead = document.getElementById("moodHead");
  const moodMouth = document.getElementById("moodMouth");
  const moodBrowL = document.getElementById("moodBrowL");
  const moodBrowR = document.getElementById("moodBrowR");
  const moodSteam = document.getElementById("moodSteam");
  const moodBlushL = document.getElementById("moodBlushL");
  const moodBlushR = document.getElementById("moodBlushR");

  let defconShown = false;

  function updateMood(val) {
    const v = Number(val);
    moodPercent.textContent = `${v}%`;

    if (v <= 15) {
      moodHead.setAttribute("fill", "#d8f8e5");
      moodHead.setAttribute("stroke", "#46b588");
      moodBrowL.setAttribute("d", "M33 41 Q43 34 52 39");
      moodBrowR.setAttribute("d", "M68 39 Q77 34 87 41");
      moodMouth.setAttribute("d", "M42 71 Q60 94 78 71");
      moodSteam.setAttribute("opacity", "0");
      moodBlushL.setAttribute("opacity", "0.9");
      moodBlushR.setAttribute("opacity", "0.9");
      moodSvg.classList.remove("shaking");
      moodCaption.textContent = "Angel status achieved! Wait… are you actually smiling right now? 🥺";
      defconShown = false;
    } else if (v <= 40) {
      moodHead.setAttribute("fill", "#ffe29a");
      moodHead.setAttribute("stroke", "#e3a84a");
      moodBrowL.setAttribute("d", "M33 41 Q43 37 52 41");
      moodBrowR.setAttribute("d", "M68 41 Q77 37 87 41");
      moodMouth.setAttribute("d", "M45 75 Q60 85 75 75");
      moodSteam.setAttribute("opacity", "0");
      moodBlushL.setAttribute("opacity", "0.65");
      moodBlushR.setAttribute("opacity", "0.65");
      moodSvg.classList.remove("shaking");
      moodCaption.textContent = "Mild side-eye detected. Deploying snacks & compliments immediately.";
      defconShown = false;
    } else if (v <= 68) {
      moodHead.setAttribute("fill", "#ffd0a1");
      moodHead.setAttribute("stroke", "#e08748");
      moodBrowL.setAttribute("d", "M33 40 L52 45");
      moodBrowR.setAttribute("d", "M68 45 L87 40");
      moodMouth.setAttribute("d", "M45 79 Q60 77 75 79");
      moodSteam.setAttribute("opacity", "0");
      moodBlushL.setAttribute("opacity", "0.35");
      moodBlushR.setAttribute("opacity", "0.35");
      moodSvg.classList.remove("shaking");
      moodCaption.textContent = "Okay noted. Upgrading apology package to include fancy dessert.";
      defconShown = false;
    } else if (v < 95) {
      moodHead.setAttribute("fill", "#ff9e9e");
      moodHead.setAttribute("stroke", "#d94f63");
      moodBrowL.setAttribute("d", "M33 38 L53 47");
      moodBrowR.setAttribute("d", "M67 47 L87 38");
      moodMouth.setAttribute("d", "M44 83 Q60 70 76 83");
      moodSteam.setAttribute("opacity", "0.75");
      moodBlushL.setAttribute("opacity", "0.2");
      moodBlushR.setAttribute("opacity", "0.2");
      moodSvg.classList.add("shaking");
      moodCaption.textContent = "Danger zone! Bringing flowers, iced drinks, and a handwritten apology.";
      defconShown = false;
    } else {
      moodHead.setAttribute("fill", "#ff6b7c");
      moodHead.setAttribute("stroke", "#b3243f");
      moodBrowL.setAttribute("d", "M32 36 L54 49");
      moodBrowR.setAttribute("d", "M66 49 L88 36");
      moodMouth.setAttribute("d", "M42 86 Q60 66 78 86");
      moodSteam.setAttribute("opacity", "1");
      moodBlushL.setAttribute("opacity", "0.1");
      moodBlushR.setAttribute("opacity", "0.1");
      moodSvg.classList.add("shaking");
      moodCaption.textContent = "🚨 DEFCON 1! Calling in emergency chocolate, flowers, and total surrender!";
      if (!defconShown) {
        defconShown = true;
        playBonk();
        showToast("🚨 DEFCON 1: Ordering ice cream & flowers immediately!");
      }
    }
  }

  moodSlider.addEventListener("input", (e) => updateMood(e.target.value));
  updateMood(moodSlider.value);

  // -------------------- Wax-Seal Envelope --------------------
  const envelope = document.getElementById("envelope");
  const toggleLetterBtn = document.getElementById("toggleLetterBtn");

  function setEnvelopeOpen(open) {
    envelope.classList.toggle("open", open);
    envelope.setAttribute("aria-expanded", String(open));
    toggleLetterBtn.textContent = open ? "💌 Fold Letter" : "💌 Open Letter";
    if (open) {
      playChime();
      launchConfetti(32, 0.5, 0.55, true);
    } else {
      playPopSound();
    }
  }

  envelope.addEventListener("click", () => {
    setEnvelopeOpen(!envelope.classList.contains("open"));
  });

  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setEnvelopeOpen(!envelope.classList.contains("open"));
    }
  });

  toggleLetterBtn.addEventListener("click", () => {
    setEnvelopeOpen(!envelope.classList.contains("open"));
  });

  // -------------------- Bad Excuse Roaster --------------------
  const excuseBtn = document.getElementById("excuseBtn");
  const excuseText = document.getElementById("excuseText");
  const excuseVerdict = document.getElementById("excuseVerdict");
  let lastExcuseIdx = -1;

  excuseBtn.addEventListener("click", () => {
    let idx = Math.floor(Math.random() * BAD_EXCUSES.length);
    if (idx === lastExcuseIdx) idx = (idx + 1) % BAD_EXCUSES.length;
    lastExcuseIdx = idx;

    const item = BAD_EXCUSES[idx];
    excuseText.textContent = `"${item.excuse}"`;
    excuseVerdict.textContent = item.verdict;
    excuseVerdict.classList.remove("hidden");

    excuseText.classList.remove("pop-in");
    excuseVerdict.classList.remove("pop-in");
    void excuseText.offsetWidth;
    excuseText.classList.add("pop-in");
    excuseVerdict.classList.add("pop-in");
    playBonk();
  });

  // -------------------- Compliment Jar --------------------
  const complimentBtn = document.getElementById("complimentBtn");
  const complimentText = document.getElementById("complimentText");
  const complimentCount = document.getElementById("complimentCount");
  let lastCompIdx = -1;

  complimentCount.textContent = `Collected: ${state.complimentsCollected}`;

  complimentBtn.addEventListener("click", () => {
    let idx = Math.floor(Math.random() * COMPLIMENTS.length);
    if (idx === lastCompIdx) idx = (idx + 1) % COMPLIMENTS.length;
    lastCompIdx = idx;

    state.complimentsCollected += 1;
    saveState();

    complimentText.textContent = COMPLIMENTS[idx];
    complimentCount.textContent = `Collected: ${state.complimentsCollected}`;

    complimentText.classList.remove("pop-in");
    void complimentText.offsetWidth;
    complimentText.classList.add("pop-in");

    playPopSound();

    if (state.complimentsCollected === 5) {
      launchConfetti(45, 0.72, 0.52, true);
      showToast(`Achievement unlocked: 5 compliments collected! Keep going, ${NAME}! ✨`);
    } else if (state.complimentsCollected === 10) {
      launchConfetti(65, 0.72, 0.52);
      showToast(`10 compliments! Still not even close to enough for ${NAME} 💖`);
    }
  });

  // -------------------- Voucher Book --------------------
  const voucherGrid = document.getElementById("voucherGrid");

  function renderVouchers() {
    voucherGrid.innerHTML = "";
    VOUCHERS.forEach((v) => {
      const claimed = state.claimedVouchers.includes(v.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `voucher${claimed ? " claimed" : ""}`;
      btn.setAttribute("aria-pressed", String(claimed));

      const top = document.createElement("div");
      top.className = "voucher-top";
      const emoji = document.createElement("span");
      emoji.className = "voucher-emoji";
      emoji.textContent = v.emoji;
      const tag = document.createElement("span");
      tag.className = "voucher-tag";
      tag.textContent = claimed ? "CLAIMED" : v.tag;
      top.append(emoji, tag);

      const title = document.createElement("h3");
      title.className = "voucher-title";
      title.textContent = v.title;

      const desc = document.createElement("p");
      desc.className = "voucher-desc";
      desc.textContent = v.desc;

      const status = document.createElement("span");
      status.className = "voucher-status";
      status.textContent = claimed ? "✓ Locked in! (Tap to unclaim)" : "Tap to claim →";

      btn.append(top, title, desc, status);

      btn.addEventListener("click", () => {
        const nowClaimed = !state.claimedVouchers.includes(v.id);
        if (nowClaimed) {
          state.claimedVouchers.push(v.id);
          playChime();
          launchConfetti(38, 0.5, 0.55);
          showToast(`Claimed: ${v.title}! ${v.emoji}`);
        } else {
          state.claimedVouchers = state.claimedVouchers.filter((id) => id !== v.id);
          playPopSound();
        }
        saveState();
        renderVouchers();
      });

      voucherGrid.appendChild(btn);
    });
  }

  renderVouchers();

  // -------------------- Verdict Note Box --------------------
  const noteForm = document.getElementById("noteForm");
  const noteInput = document.getElementById("noteInput");
  const savedNotesWrap = document.getElementById("savedNotesWrap");
  const savedNotesList = document.getElementById("savedNotesList");
  const clearNotesBtn = document.getElementById("clearNotesBtn");

  function renderNotes() {
    if (!state.notes.length) {
      savedNotesWrap.classList.add("hidden");
      savedNotesList.innerHTML = "";
      return;
    }
    savedNotesWrap.classList.remove("hidden");
    savedNotesList.innerHTML = "";
    state.notes
      .slice()
      .reverse()
      .forEach((n) => {
        const li = document.createElement("li");
        const body = document.createElement("span");
        body.textContent = n.text;
        const time = document.createElement("span");
        time.className = "note-time";
        time.textContent = n.time;
        li.append(body, time);
        savedNotesList.appendChild(li);
      });
  }

  noteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = noteInput.value.trim();
    if (!text) return;
    const now = new Date();
    const stamp = now.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    state.notes.push({ text, time: stamp });
    saveState();
    noteInput.value = "";
    renderNotes();
    playChime();
    launchConfetti(45, 0.5, 0.65, true);
    showToast(`Verdict saved! Your wish is my command, ${NAME} 💌`);
  });

  clearNotesBtn.addEventListener("click", () => {
    state.notes = [];
    saveState();
    renderNotes();
    playPopSound();
  });

  renderNotes();

  // -------------------- Secret Heart Easter Egg --------------------
  const secretHeartBtn = document.getElementById("secretHeartBtn");
  let secretClicks = 0;
  let overloadTimer = null;

  secretHeartBtn.addEventListener("click", () => {
    secretClicks += 1;
    playPopSound();
    launchConfetti(22, 0.5, 0.85, true);

    if (secretClicks >= 3) {
      secretClicks = 0;
      document.body.classList.add("overload");
      showToast(`SHAYE APPRECIATION OVERLOAD ACTIVATED 💖🌈`, 4200);
      launchConfetti(120, 0.5, 0.4, true);
      launchConfetti(80, 0.2, 0.5);
      launchConfetti(80, 0.8, 0.5);
      if (overloadTimer) clearTimeout(overloadTimer);
      overloadTimer = setTimeout(() => {
        document.body.classList.remove("overload");
      }, 6500);
    }
  });
})();
