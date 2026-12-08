(() => {
  // --- Confetti Engine ---
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  const fwCanvas = document.getElementById("fireworks-canvas");
  const fwCtx = fwCanvas.getContext("2d");
  let particles = [];
  let animationId = null;

  let rockets = [];
  let sparks = [];
  let fwAnimationId = null;
  let fwInterval = null;

  const COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#ec4899", "#18181b"];
  const FW_COLORS = ["#ef4444", "#f97316", "#d97706", "#2563eb", "#10b981", "#db2777", "#18181b"];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    fwCanvas.width = window.innerWidth;
    fwCanvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function launchConfettiAt(originX, originY, count = 40, spread = Math.PI * 2, baseAngle = 0) {
    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const speed = 3.5 + Math.random() * 9.5;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 6 + Math.random() * 6,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        opacity: 1,
      });
    }
    if (!animationId) {
      animateConfetti();
    }
  }

  function launchConfetti(count = 140, originY = 0.35) {
    launchConfettiAt(
      canvas.width * (0.2 + Math.random() * 0.6),
      canvas.height * originY,
      count
    );
  }

  function launchSideCannons() {
    launchConfettiAt(canvas.width * 0.08, canvas.height * 0.72, 95, 1.1, -0.75);
    launchConfettiAt(canvas.width * 0.92, canvas.height * 0.72, 95, 1.1, -Math.PI + 0.75);
  }

  function animateConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.opacity > 0.02 && p.y < canvas.height + 40);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24;
      p.vx *= 0.99;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.0068;

      ctx.save();
      ctx.globalAlpha = Math.max(p.opacity, 0);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (particles.length > 0) {
      animationId = requestAnimationFrame(animateConfetti);
    } else {
      animationId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  document.getElementById("hero-confetti-btn").addEventListener("click", () => {
    launchConfetti(150, 0.25);
  });

  // --- Pixel Fireworks Engine ---
  function playFireworkBurstSound() {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(160 + Math.random() * 80, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  function explodeFirework(x, y, color) {
    playFireworkBurstSound();
    const count = 34;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = 2.2 + Math.random() * 5.2;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() > 0.45 ? 4 : 3,
        color: Math.random() > 0.2 ? color : "#f59e0b",
        life: 1,
        decay: 0.015 + Math.random() * 0.01,
      });
    }
  }

  function launchFirework() {
    const startX = fwCanvas.width * (0.14 + Math.random() * 0.72);
    const targetY = fwCanvas.height * (0.1 + Math.random() * 0.28);
    const color = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
    rockets.push({
      x: startX,
      y: fwCanvas.height + 10,
      vx: (Math.random() - 0.5) * 1.8,
      vy: -(9.5 + Math.random() * 3.5),
      targetY,
      color,
    });
    if (!fwAnimationId) {
      animateFireworks();
    }
  }

  function animateFireworks() {
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);

    const remainingRockets = [];
    for (const r of rockets) {
      r.x += r.vx;
      r.y += r.vy;
      r.vy *= 0.985;

      // Pixel rocket & short trail
      fwCtx.fillStyle = r.color;
      fwCtx.fillRect(Math.round(r.x), Math.round(r.y), 4, 4);
      fwCtx.fillStyle = "rgba(255,255,255,0.5)";
      fwCtx.fillRect(Math.round(r.x), Math.round(r.y + 6), 3, 3);

      if (r.y <= r.targetY || r.vy >= -1.5) {
        explodeFirework(r.x, r.y, r.color);
      } else {
        remainingRockets.push(r);
      }
    }
    rockets = remainingRockets;

    sparks = sparks.filter((s) => s.life > 0.04);
    for (const s of sparks) {
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.09;
      s.vx *= 0.97;
      s.life -= s.decay;

      fwCtx.save();
      fwCtx.globalAlpha = Math.max(s.life, 0);
      fwCtx.fillStyle = s.color;
      fwCtx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      fwCtx.restore();
    }

    if (rockets.length > 0 || sparks.length > 0) {
      fwAnimationId = requestAnimationFrame(animateFireworks);
    } else {
      fwAnimationId = null;
      fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
    }
  }

  function clearFireworks() {
    clearInterval(fwInterval);
    fwInterval = null;
    rockets = [];
    sparks = [];
    if (fwAnimationId) {
      cancelAnimationFrame(fwAnimationId);
      fwAnimationId = null;
    }
    fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);
  }

  function startFireworksShow() {
    clearFireworks();
    for (let i = 0; i < 5; i++) {
      setTimeout(launchFirework, i * 280);
    }
    fwInterval = setInterval(() => {
      if (hasRevealed) {
        launchFirework();
      }
    }, 2100);
  }

  document.getElementById("fireworks-btn").addEventListener("click", () => {
    ensureAudio();
    for (let i = 0; i < 3; i++) {
      setTimeout(launchFirework, i * 180);
    }
  });

  // --- Spotify Track + Reliable Web Audio Melody Fallback ---
  const SPOTIFY_TRACK_ID = "0FwJONS8gLKJmgjJJg2vhg";
  const SPOTIFY_URI = `spotify:track:${SPOTIFY_TRACK_ID}`;
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  const spotifyBar = document.getElementById("spotify-bar");
  const spotifyEmbedHost = document.getElementById("spotify-embed");

  let audioCtx = null;
  let embedController = null;
  let spotifyInitialized = false;
  let isSpotifyPlaying = false;
  let isSynthPlaying = false;
  let melodyTimer = null;
  let spotifyCheckTimer = null;

  function ensureAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function syncMusicButton(playing) {
    musicToggle.setAttribute("aria-pressed", playing ? "true" : "false");
    musicLabel.textContent = playing ? "Durdur" : "Melodiyi Çal";
  }

  const NOTES = {
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    Bb4: 466.16,
    C5: 523.25,
    E5: 659.25,
    G5: 783.99,
  };

  const MELODY = [
    [NOTES.C4, 0.28], [NOTES.C4, 0.22], [NOTES.D4, 0.45], [NOTES.C4, 0.45], [NOTES.F4, 0.45], [NOTES.E4, 0.85],
    [NOTES.C4, 0.28], [NOTES.C4, 0.22], [NOTES.D4, 0.45], [NOTES.C4, 0.45], [NOTES.G4, 0.45], [NOTES.F4, 0.85],
    [NOTES.C4, 0.28], [NOTES.C4, 0.22], [NOTES.C5, 0.45], [NOTES.A4, 0.45], [NOTES.F4, 0.45], [NOTES.E4, 0.45], [NOTES.D4, 0.75],
    [NOTES.Bb4, 0.28], [NOTES.Bb4, 0.22], [NOTES.A4, 0.45], [NOTES.F4, 0.45], [NOTES.G4, 0.45], [NOTES.F4, 0.95],
  ];

  function stopSynthMelody() {
    isSynthPlaying = false;
    clearTimeout(melodyTimer);
  }

  function playSynthStep(index = 0) {
    if (!isSynthPlaying) return;
    if (index >= MELODY.length) {
      index = 0;
    }
    const [freq, dur] = MELODY[index];
    playNote(freq, dur);
    melodyTimer = setTimeout(() => playSynthStep(index + 1), dur * 1000 + 60);
  }

  function startSynthMelody() {
    if (isSynthPlaying || isSpotifyPlaying) return;
    ensureAudio();
    isSynthPlaying = true;
    syncMusicButton(true);
    playSynthStep(0);
  }

  function mountFallbackIframe() {
    if (spotifyEmbedHost.querySelector("iframe")) return;
    const iframe = document.createElement("iframe");
    iframe.src = `https://open.spotify.com/embed/track/${SPOTIFY_TRACK_ID}?utm_source=generator&theme=0`;
    iframe.height = "152";
    iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    iframe.title = "Spotify - İyi ki Doğdun Burak";
    spotifyEmbedHost.appendChild(iframe);
  }

  function initSpotifyEmbed(shouldAutoPlay) {
    if (spotifyInitialized) return;
    spotifyInitialized = true;

    if (window.SpotifyIframeApi) {
      createSpotifyController(window.SpotifyIframeApi, shouldAutoPlay);
      return;
    }

    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      window.SpotifyIframeApi = IFrameAPI;
      createSpotifyController(IFrameAPI, shouldAutoPlay);
    };

    const spotifyApiScript = document.createElement("script");
    spotifyApiScript.src = "https://open.spotify.com/embed/iframe-api/v1";
    spotifyApiScript.async = true;
    spotifyApiScript.onerror = () => {
      mountFallbackIframe();
      if (shouldAutoPlay) startSynthMelody();
    };
    document.head.appendChild(spotifyApiScript);
  }

  function createSpotifyController(IFrameAPI, shouldAutoPlay) {
    IFrameAPI.createController(
      spotifyEmbedHost,
      {
        uri: SPOTIFY_URI,
        width: "100%",
        height: 152,
      },
      (controller) => {
        embedController = controller;
        controller.addListener("playback_update", (event) => {
          const paused = event?.data?.isPaused;
          if (typeof paused === "boolean") {
            isSpotifyPlaying = !paused;
            if (isSpotifyPlaying) {
              clearTimeout(spotifyCheckTimer);
              stopSynthMelody();
              syncMusicButton(true);
            } else if (!isSynthPlaying) {
              syncMusicButton(false);
            }
          }
        });
        if (shouldAutoPlay) {
          controller.play();
        }
      }
    );
  }

  musicToggle.addEventListener("click", () => {
    const currentlyActive = isSpotifyPlaying || isSynthPlaying;

    if (currentlyActive) {
      clearTimeout(spotifyCheckTimer);
      stopSynthMelody();
      if (embedController && isSpotifyPlaying) {
        embedController.pause();
      }
      isSpotifyPlaying = false;
      syncMusicButton(false);
      return;
    }

    ensureAudio();
    spotifyBar.hidden = false;
    initSpotifyEmbed(true);
    syncMusicButton(true);

    if (embedController) {
      embedController.play();
    }

    // If browser blocks cross-origin Spotify autoplay, start built-in melody automatically
    clearTimeout(spotifyCheckTimer);
    spotifyCheckTimer = setTimeout(() => {
      if (!embedController && !spotifyEmbedHost.querySelector("iframe")) {
        mountFallbackIframe();
      }
      if (!isSpotifyPlaying) {
        startSynthMelody();
      }
    }, 650);
  });

  function playNote(freq, duration) {
    ensureAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration + 0.08);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.1);
  }

  function playBlowPuff() {
    ensureAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.09);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  function playRevealChord() {
    ensureAudio();
    [NOTES.C5, NOTES.E5, NOTES.G5].forEach((freq, i) => {
      setTimeout(() => playNote(freq, 0.35), i * 65);
    });
  }

  function playBalloonPop() {
    ensureAudio();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.08);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // --- Scene Choreography (Dark Room -> Blackout -> Lit + Confetti + Gift Open) ---
  const SURPRISES = [
    {
      title: "26. yaşın kutlu olsun Burak!",
      text: "Yeni yaşında sağlığın yerinde, kafan rahat, keyfin hep yüksek olsun.",
    },
    {
      title: "26 iyi yaş",
      text: "Bir yaş daha eklendi ama merak etme, iyi gidiyorsun. Nice güzel senelere!",
    },
    {
      title: "Pastadan büyük dilim senin",
      text: "Bugün kural yok. Aklında ne varsa bu yıl sırayla gerçek olsun.",
    },
  ];

  const mainHeading = document.getElementById("main-heading");
  const mainSub = document.getElementById("main-sub");
  const stageGrid = document.getElementById("stage-grid");
  const giftPanel = document.getElementById("gift-panel");
  const giftBox = document.getElementById("gift-box");
  const giftCounter = document.getElementById("gift-counter");
  const giftTitle = document.getElementById("gift-title");
  const giftText = document.getElementById("gift-text");
  const giftDots = document.getElementById("gift-dots");
  const nextGiftBtn = document.getElementById("next-gift-btn");

  const balloonLayer = document.getElementById("balloon-layer");
  const pixelCake = document.querySelector(".pixel-cake");
  const candles = Array.from(document.querySelectorAll(".candle"));
  const candleStatus = document.getElementById("candle-status");
  const wishBanner = document.getElementById("wish-banner");
  const blowAllBtn = document.getElementById("blow-all-btn");
  const cutCakeBtn = document.getElementById("cut-cake-btn");
  const relightBtn = document.getElementById("relight-btn");
  const ageStrip = document.getElementById("age-strip");
  const liveSecondsEl = document.getElementById("live-seconds");
  const archiveCard = document.getElementById("archive-card");

  let revealTimers = [];
  let balloonInterval = null;
  let secondsInterval = null;
  let elapsedBirthSeconds = 9496 * 24 * 3600;
  let hasRevealed = false;
  let isCakeSliced = false;
  let surpriseIndex = -1;

  function startAgeSecondsTicker() {
    clearInterval(secondsInterval);
    const update = () => {
      liveSecondsEl.textContent = `${elapsedBirthSeconds.toLocaleString("tr-TR")} sn`;
    };
    update();
    secondsInterval = setInterval(() => {
      elapsedBirthSeconds += 1;
      update();
    }, 1000);
  }

  const BALLOON_PALETTE = [
    ["#ef4444", "#fca5a5"],
    ["#3b82f6", "#93c5fd"],
    ["#f59e0b", "#fde68a"],
    ["#10b981", "#6ee7b7"],
    ["#ec4899", "#f9a8d4"],
  ];

  function clearBalloons() {
    clearInterval(balloonInterval);
    balloonInterval = null;
    balloonLayer.innerHTML = "";
  }

  function spawnBalloon() {
    if (!hasRevealed || balloonLayer.children.length >= 6) return;
    const [mainColor, shineColor] =
      BALLOON_PALETTE[Math.floor(Math.random() * BALLOON_PALETTE.length)];

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pixel-balloon";
    btn.setAttribute("aria-label", "Balonu patlat");
    btn.style.left = `${6 + Math.random() * 86}%`;
    btn.style.setProperty("--float-dur", `${9 + Math.random() * 4}s`);
    btn.style.setProperty("--sway", `${(Math.random() - 0.5) * 44}px`);

    btn.innerHTML = `
      <svg viewBox="0 0 12 18" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="3" y="1" width="6" height="1" fill="${mainColor}" />
        <rect x="2" y="2" width="8" height="7" fill="${mainColor}" />
        <rect x="3" y="9" width="6" height="2" fill="${mainColor}" />
        <rect x="5" y="11" width="2" height="1" fill="${mainColor}" />
        <rect x="3" y="3" width="2" height="2" fill="${shineColor}" />
        <rect x="5" y="12" width="1" height="6" fill="#71717a" />
      </svg>
    `;

    btn.addEventListener("click", (event) => {
      const rect = btn.getBoundingClientRect();
      const popX = event.clientX || rect.left + rect.width / 2;
      const popY = event.clientY || rect.top + rect.height / 2;
      playBalloonPop();
      launchConfettiAt(popX, popY, 26);
      btn.remove();
    });

    btn.addEventListener("animationend", () => btn.remove());
    balloonLayer.appendChild(btn);
  }

  function startBalloonParty() {
    clearBalloons();
    for (let i = 0; i < 4; i++) {
      setTimeout(spawnBalloon, i * 350);
    }
    balloonInterval = setInterval(spawnBalloon, 2200);
  }

  function clearRevealTimers() {
    revealTimers.forEach((t) => clearTimeout(t));
    revealTimers = [];
  }

  function renderGiftDots(activeIdx) {
    giftDots.innerHTML = "";
    SURPRISES.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = idx === activeIdx ? "gift-dot is-active" : "gift-dot";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-selected", idx === activeIdx ? "true" : "false");
      dot.setAttribute("aria-label", `${idx + 1}. not`);
      dot.addEventListener("click", () => showGiftNote(idx));
      giftDots.appendChild(dot);
    });
  }

  function showGiftNote(index) {
    surpriseIndex = index % SURPRISES.length;
    const item = SURPRISES[surpriseIndex];
    giftCounter.textContent = `${surpriseIndex + 1} / ${SURPRISES.length}`;
    giftTitle.textContent = item.title;
    giftText.textContent = item.text;
    renderGiftDots(surpriseIndex);
  }

  function updateCandleAura(litCount) {
    const strength = litCount / candles.length;
    document.documentElement.style.setProperty("--glow-strength", strength.toFixed(2));
  }

  function triggerLightsOnSequence() {
    if (hasRevealed) return;
    hasRevealed = true;
    clearRevealTimers();

    document.body.classList.remove("scene-dark");
    document.body.classList.add("scene-blackout");

    revealTimers.push(
      setTimeout(() => {
        document.body.classList.remove("scene-blackout");
        document.body.classList.add("scene-lit");
        mainHeading.textContent = "İyi ki doğdun Burak, 26!";
        mainSub.textContent = "Dileğin gerçek olsun — sürpriz kutun açıldı.";

        wishBanner.hidden = false;
        blowAllBtn.hidden = true;
        cutCakeBtn.hidden = false;
        launchSideCannons();
        playRevealChord();
        startFireworksShow();
        startBalloonParty();

        stageGrid.classList.add("is-two-col");
        giftPanel.hidden = false;
        giftPanel.classList.add("is-entering");
        ageStrip.hidden = false;
        archiveCard.hidden = false;
        archiveCard.classList.add("is-entering");
        startAgeSecondsTicker();

        revealTimers.push(
          setTimeout(() => {
            giftBox.classList.add("is-open");
            giftBox.setAttribute("aria-expanded", "true");
            showGiftNote(0);
          }, 320)
        );
      }, 650)
    );
  }

  function sliceTheCake() {
    if (!hasRevealed || isCakeSliced) return;
    isCakeSliced = true;
    pixelCake.classList.add("is-sliced");
    cutCakeBtn.hidden = true;
    candleStatus.textContent = "İlk dilim kesildi";
    wishBanner.textContent = "İlk dilim Burak'ın — afiyet olsun!";
    playRevealChord();
    const rect = pixelCake.getBoundingClientRect();
    launchConfettiAt(rect.left + rect.width * 0.65, rect.top + rect.height * 0.55, 65);
  }

  cutCakeBtn.addEventListener("click", sliceTheCake);
  pixelCake.addEventListener("click", () => {
    if (hasRevealed && !isCakeSliced) {
      sliceTheCake();
    }
  });

  function updateCandleStatus() {
    const lit = candles.filter((c) => c.dataset.lit === "true").length;
    candleStatus.textContent = lit === 0 ? "Tümü söndü" : `${lit} mum yanıyor`;
    updateCandleAura(lit);

    if (lit === 0 && !hasRevealed) {
      triggerLightsOnSequence();
    }
  }

  function extinguishCandle(candle) {
    if (candle.dataset.lit === "false" || candle.classList.contains("is-blowing")) return;
    candle.classList.add("is-blowing");
    playBlowPuff();

    setTimeout(() => {
      candle.classList.remove("is-blowing");
      candle.dataset.lit = "false";
      candle.classList.add("smoking");
      setTimeout(() => candle.classList.remove("smoking"), 880);
      updateCandleStatus();
    }, 170);
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => extinguishCandle(candle));
    candle.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        extinguishCandle(candle);
      }
    });
  });

  blowAllBtn.addEventListener("click", () => {
    candles.forEach((candle, idx) => {
      setTimeout(() => extinguishCandle(candle), idx * 100);
    });
  });

  relightBtn.addEventListener("click", () => {
    clearRevealTimers();
    clearBalloons();
    clearFireworks();
    clearInterval(secondsInterval);
    secondsInterval = null;
    ageStrip.hidden = true;
    archiveCard.hidden = true;
    archiveCard.classList.remove("is-entering");
    hasRevealed = false;
    isCakeSliced = false;
    surpriseIndex = -1;

    pixelCake.classList.remove("is-sliced");
    candles.forEach((candle) => {
      candle.dataset.lit = "true";
      candle.classList.remove("smoking", "is-blowing");
    });

    wishBanner.hidden = true;
    wishBanner.textContent = "Dileğin gerçek olsun Burak!";
    blowAllBtn.hidden = false;
    cutCakeBtn.hidden = true;
    giftPanel.hidden = true;
    giftDots.innerHTML = "";
    giftPanel.classList.remove("is-entering");
    giftBox.classList.remove("is-open");
    giftBox.setAttribute("aria-expanded", "false");
    stageGrid.classList.remove("is-two-col");

    document.body.classList.remove("scene-blackout", "scene-lit");
    document.body.classList.add("scene-dark");
    mainHeading.textContent = "Işıkları kapattık, Burak.";
    mainSub.textContent = "Önce bir dilek tut ve mumları üfle.";

    candleStatus.textContent = `${candles.length} mum yanıyor`;
    updateCandleAura(candles.length);
  });

  function advanceGiftNote() {
    giftBox.classList.add("is-open");
    giftBox.setAttribute("aria-expanded", "true");
    showGiftNote(surpriseIndex + 1);
  }

  giftBox.addEventListener("click", advanceGiftNote);
  nextGiftBtn.addEventListener("click", advanceGiftNote);

  // --- Interactive Mini Crossword (BURAK, BALON, ARALIK, PASTA, KUTU) ---
  const crosswordGrid = document.getElementById("crossword-grid");
  const puzzleStatus = document.getElementById("puzzle-status");

  const CW_LAYOUT = [
    ["B", "U", "R", "A", "K", null, null],
    ["A", null, null, "R", null, null, null],
    ["L", null, "P", "A", "S", "T", "A"],
    ["O", null, null, "L", null, null, null],
    ["N", null, null, "I", null, null, null],
    [null, null, null, "K", "U", "T", "U"],
  ];

  const CW_NUMBERS = {
    "0,0": "1",
    "0,3": "2",
    "2,2": "3",
    "5,3": "4",
  };

  const cwInputs = [];
  let puzzleSolved = false;

  function normalizeChar(ch) {
    return ch
      .replace(/i/g, "İ")
      .replace(/ı/g, "I")
      .toLocaleUpperCase("tr-TR")
      .replace("İ", "I")
      .slice(-1);
  }

  function checkCrosswordSolved() {
    let allFilled = true;
    let allCorrect = true;

    cwInputs.forEach(({ input, expected }) => {
      const val = normalizeChar(input.value.trim());
      if (!val) {
        allFilled = false;
        allCorrect = false;
        input.classList.remove("is-correct");
        return;
      }
      if (val === expected) {
        input.classList.add("is-correct");
      } else {
        input.classList.remove("is-correct");
        allCorrect = false;
      }
    });

    if (allFilled && allCorrect && !puzzleSolved) {
      puzzleSolved = true;
      puzzleStatus.textContent = "Tebrikler, tamamlandı!";
      puzzleStatus.classList.add("is-solved");
      playRevealChord();
      const rect = crosswordGrid.getBoundingClientRect();
      launchConfettiAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 70);
    } else if (!allCorrect) {
      puzzleSolved = false;
      puzzleStatus.textContent = "Kutucuklara harf yaz";
      puzzleStatus.classList.remove("is-solved");
    }
  }

  function buildCrossword() {
    crosswordGrid.innerHTML = "";
    cwInputs.length = 0;

    for (let r = 0; r < CW_LAYOUT.length; r++) {
      for (let c = 0; c < CW_LAYOUT[r].length; c++) {
        const expected = CW_LAYOUT[r][c];
        const cell = document.createElement("div");
        cell.className = expected ? "cw-cell cw-cell--active" : "cw-cell";

        if (expected) {
          const num = CW_NUMBERS[`${r},${c}`];
          if (num) {
            const label = document.createElement("span");
            label.className = "cw-num";
            label.textContent = num;
            cell.appendChild(label);
          }

          const input = document.createElement("input");
          input.type = "text";
          input.maxLength = 1;
          input.className = "cw-input";
          input.autocomplete = "off";
          input.setAttribute("aria-label", `Satır ${r + 1}, Sütun ${c + 1}`);

          const idx = cwInputs.length;
          input.addEventListener("input", () => {
            if (input.value) {
              input.value = normalizeChar(input.value);
              const next = cwInputs[idx + 1];
              if (next) next.input.focus();
            }
            checkCrosswordSolved();
          });

          input.addEventListener("keydown", (event) => {
            if (event.key === "Backspace" && !input.value) {
              const prev = cwInputs[idx - 1];
              if (prev) prev.input.focus();
            }
          });

          cell.appendChild(input);
          cwInputs.push({ input, expected });
        }

        crosswordGrid.appendChild(cell);
      }
    }
  }

  buildCrossword();
  updateCandleAura(candles.length);
})();
