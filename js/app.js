/**
 * Main interactive controller for Jiya's 25 September Keepsake.
 * Connects prologue, live timekeeper, celebration cake & gift box, sealed letters,
 * curated memory gallery & lightbox, night sky observatory, acoustic music box, and PNG card download.
 */

import { getSeptember25Metrics, padTwo } from './dateMath.js';
import {
  UI_COPY,
  GIFT_SURPRISES,
  LETTERS,
  MEMORIES,
  CONSTELLATION_STARS,
  MELODY_TRACKS,
} from './content.js';
import {
  loadKeepsakeState,
  saveKeepsakeState,
  validateLanternWish,
} from './storage.js';
import { KeepsakeAudioEngine } from './audioEngine.js';
import { CelebrationCanvas } from './celebrationCanvas.js';
import { SkyObservatoryCanvas } from './skyCanvas.js';
import { downloadKeepsakeCard } from './keepsakeCard.js';

document.addEventListener('DOMContentLoaded', () => {
  // Persisted application state
  const state = loadKeepsakeState();
  let activeFilter = 'all';
  let activeLetterId = LETTERS[0].id;
  let isSealBroken = false;
  let typewriterTimer = null;
  let isGiftOpen = false;
  let currentGiftIndex = 0;
  let activeLightboxIndex = -1;
  let activeStarId = null;

  // Core DOM refs
  const body = document.body;
  const prologueVeil = document.getElementById('prologue-veil');
  const keepsakeApp = document.getElementById('keepsake-app');
  const lightSwitch = document.getElementById('light-switch');
  const lightSwitchTextBtn = document.getElementById('light-switch-text-btn');
  const replayIntroBtn = document.getElementById('replay-intro-btn');
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundToggleLabel = document.getElementById('sound-toggle-label');
  const progressBar = document.getElementById('reading-progress-bar');

  // Engines
  const audio = new KeepsakeAudioEngine();
  const celebration = new CelebrationCanvas(document.getElementById('celebration-canvas'));
  let skyObservatory = null;

  function t(key) {
    const dict = UI_COPY[state.lang] || UI_COPY.en;
    return dict[key] ?? UI_COPY.en[key] ?? '';
  }

  function persist() {
    saveKeepsakeState(state);
  }

  // =========================================================
  // 1. LANGUAGE & COPY SYNCHRONIZATION
  // =========================================================
  function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key && t(key)) {
        el.textContent = t(key);
      }
    });

    const lanternInput = document.getElementById('lantern-wish-input');
    if (lanternInput) {
      lanternInput.placeholder = t('lanternPlaceholder');
    }

    document.querySelectorAll('[data-lang]').forEach((btn) => {
      const isCurrent = btn.getAttribute('data-lang') === state.lang;
      btn.classList.toggle('active', isCurrent);
      btn.setAttribute('aria-pressed', String(isCurrent));
    });

    updateSoundButton();
    updateClock();
    renderGiftSurprise();
    renderLetterTabs();
    if (isSealBroken) renderLetterContent(false);
    renderMemories();
    renderStarNote();
    renderTrackList();
    updateMusicPlayButton();
  }

  document.querySelectorAll('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextLang = btn.getAttribute('data-lang') === 'hi' ? 'hi' : 'en';
      if (state.lang !== nextLang) {
        state.lang = nextLang;
        persist();
        applyLanguage();
      }
    });
  });

  // =========================================================
  // 2. PROLOGUE MIDNIGHT THRESHOLD & ?autostart=1 SUPPORT
  // =========================================================
  function enterKeepsake({ silent = false } = {}) {
    lightSwitch?.classList.add('switched');
    if (!silent) {
      audio.setEnabled(true);
      updateSoundButton();
      audio.playLightSwitchChime();
    }
    prologueVeil?.classList.add('is-fading');
    body.setAttribute('data-stage', 'main');
    keepsakeApp?.classList.add('is-visible');
    keepsakeApp?.setAttribute('aria-hidden', 'false');

    window.setTimeout(() => {
      if (prologueVeil) prologueVeil.hidden = true;
      skyObservatory?.resize();
      if (!silent) {
        celebration.launchPetalShower(32);
      }
    }, silent ? 0 : 750);
  }

  function returnToPrologue() {
    audio.stopTrack();
    updateMusicPlayButton();
    if (prologueVeil) {
      prologueVeil.hidden = false;
      prologueVeil.classList.remove('is-fading');
    }
    lightSwitch?.classList.remove('switched');
    body.setAttribute('data-stage', 'prologue');
    keepsakeApp?.classList.remove('is-visible');
    keepsakeApp?.setAttribute('aria-hidden', 'true');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  lightSwitch?.addEventListener('click', () => enterKeepsake());
  lightSwitchTextBtn?.addEventListener('click', () => enterKeepsake());
  replayIntroBtn?.addEventListener('click', returnToPrologue);

  // Reading progress bar
  window.addEventListener(
    'scroll',
    () => {
      if (!progressBar) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      progressBar.style.width = `${pct.toFixed(1)}%`;
    },
    { passive: true }
  );

  // =========================================================
  // 3. SOUND TOGGLE
  // =========================================================
  function updateSoundButton() {
    if (!soundToggleBtn || !soundToggleLabel) return;
    soundToggleBtn.setAttribute('aria-pressed', String(audio.enabled));
    soundToggleLabel.textContent = audio.enabled ? t('soundOn') : t('soundOff');
  }

  soundToggleBtn?.addEventListener('click', () => {
    audio.setEnabled(!audio.enabled);
    if (audio.enabled) {
      audio.playLightSwitchChime();
    } else {
      updateMusicPlayButton();
    }
    updateSoundButton();
  });

  // =========================================================
  // 4. LIVE 25 SEPTEMBER TIMEKEEPER
  // =========================================================
  const clockStatusLabel = document.getElementById('clock-status-label');
  const clockDays = document.getElementById('clock-days');
  const clockHours = document.getElementById('clock-hours');
  const clockMinutes = document.getElementById('clock-minutes');
  const clockSeconds = document.getElementById('clock-seconds');
  const daysSinceLast = document.getElementById('days-since-last');

  function updateClock() {
    const metrics = getSeptember25Metrics(new Date());
    if (clockStatusLabel) {
      clockStatusLabel.textContent = metrics.todayIsSpecial
        ? t('clockLabelToday')
        : `${t('clockLabelNext')} (${metrics.nextYear})`;
    }
    if (clockDays) clockDays.textContent = String(metrics.days).padStart(2, '0');
    if (clockHours) clockHours.textContent = padTwo(metrics.hours);
    if (clockMinutes) clockMinutes.textContent = padTwo(metrics.minutes);
    if (clockSeconds) clockSeconds.textContent = padTwo(metrics.seconds);
    if (daysSinceLast) daysSinceLast.textContent = String(metrics.daysSinceLast);
  }

  updateClock();
  window.setInterval(updateClock, 1000);

  document.getElementById('celebrate-now-btn')?.addEventListener('click', () => {
    celebration.launchBurst(0.5, 0.45, 90);
    celebration.launchPetalShower(40);
    audio.playGiftSparkle();
  });

  // =========================================================
  // 5. CHAPTER 01: INTERACTIVE CAKE, 3D GIFT BOX & COMPANION
  // =========================================================
  const flameBtns = [
    document.getElementById('candle-flame-1'),
    document.getElementById('candle-flame-2'),
  ].filter(Boolean);
  const companionDialogue = document.getElementById('companion-dialogue');

  function setCompanionMessage(message) {
    if (companionDialogue) companionDialogue.textContent = message;
  }

  function extinguishFlame(btn) {
    if (!btn.classList.contains('lit')) return;
    btn.classList.remove('lit');
    btn.classList.add('just-blown');
    btn.setAttribute('aria-pressed', 'true');
    audio.playCandlePuff();
    window.setTimeout(() => btn.classList.remove('just-blown'), 1150);

    const anyStillLit = flameBtns.some((b) => b.classList.contains('lit'));
    if (!anyStillLit) {
      setCompanionMessage(t('bearCandlesOut'));
      celebration.launchBurst(0.35, 0.5, 85);
      audio.playGiftSparkle();
    }
  }

  function relightAllFlames() {
    flameBtns.forEach((btn) => {
      btn.classList.add('lit');
      btn.classList.remove('just-blown');
      btn.setAttribute('aria-pressed', 'false');
    });
    setCompanionMessage(t('bearCandlesLit'));
    audio.playStarPing(3);
  }

  flameBtns.forEach((btn) => {
    btn.addEventListener('click', () => extinguishFlame(btn));
  });

  document.getElementById('blow-all-btn')?.addEventListener('click', () => {
    flameBtns.forEach((btn) => extinguishFlame(btn));
  });

  document.getElementById('relight-btn')?.addEventListener('click', relightAllFlames);

  // 3D Gift Box + 5 Surprises
  const giftBoxBtn = document.getElementById('gift-box-btn');
  const giftSurprisePanel = document.getElementById('gift-surprise-panel');
  const giftClosedFooter = document.getElementById('gift-closed-footer');
  const giftSurpriseCode = document.getElementById('gift-surprise-code');
  const giftSurpriseTitle = document.getElementById('gift-surprise-title');
  const giftSurpriseBody = document.getElementById('gift-surprise-body');

  function renderGiftSurprise() {
    const item = GIFT_SURPRISES[currentGiftIndex % GIFT_SURPRISES.length];
    const copy = item[state.lang] || item.en;
    if (giftSurpriseCode) giftSurpriseCode.textContent = item.code;
    if (giftSurpriseTitle) giftSurpriseTitle.textContent = copy.title;
    if (giftSurpriseBody) giftSurpriseBody.textContent = copy.body;
    if (isGiftOpen) {
      setCompanionMessage(copy.bearLine);
    }
  }

  function openGiftBox() {
    isGiftOpen = true;
    giftBoxBtn?.classList.add('is-open');
    giftBoxBtn?.setAttribute('aria-expanded', 'true');
    if (giftSurprisePanel) giftSurprisePanel.hidden = false;
    if (giftClosedFooter) giftClosedFooter.hidden = true;
    renderGiftSurprise();
    celebration.launchBurst(0.68, 0.5, 80);
    audio.playGiftSparkle();
  }

  function closeGiftBox() {
    isGiftOpen = false;
    giftBoxBtn?.classList.remove('is-open');
    giftBoxBtn?.setAttribute('aria-expanded', 'false');
    if (giftSurprisePanel) giftSurprisePanel.hidden = true;
    if (giftClosedFooter) giftClosedFooter.hidden = false;
    setCompanionMessage(t('bearGiftClosed'));
  }

  giftBoxBtn?.addEventListener('click', () => {
    if (!isGiftOpen) {
      openGiftBox();
    } else {
      currentGiftIndex = (currentGiftIndex + 1) % GIFT_SURPRISES.length;
      renderGiftSurprise();
      celebration.launchBurst(0.68, 0.48, 50);
      audio.playGiftSparkle();
    }
  });

  document.getElementById('next-gift-btn')?.addEventListener('click', () => {
    currentGiftIndex = (currentGiftIndex + 1) % GIFT_SURPRISES.length;
    renderGiftSurprise();
    celebration.launchBurst(0.68, 0.48, 50);
    audio.playGiftSparkle();
  });

  document.getElementById('close-gift-btn')?.addEventListener('click', closeGiftBox);

  // =========================================================
  // 6. CHAPTER 02: SEALED ARCHIVAL LETTERS
  // =========================================================
  const letterTabsEl = document.getElementById('letter-tabs');
  const envelopeGate = document.getElementById('envelope-gate');
  const letterSheet = document.getElementById('letter-sheet');
  const letterDateLine = document.getElementById('letter-date-line');
  const letterSalutation = document.getElementById('letter-salutation');
  const letterParagraphs = document.getElementById('letter-paragraphs');
  const letterClosing = document.getElementById('letter-closing');

  function clearTypewriter() {
    if (typewriterTimer !== null) {
      window.clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
  }

  function renderLetterTabs() {
    if (!letterTabsEl) return;
    letterTabsEl.innerHTML = '';
    LETTERS.forEach((letter) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      const isSelected = letter.id === activeLetterId;
      btn.className = `seg-btn${isSelected ? ' active' : ''}`;
      btn.setAttribute('aria-selected', String(isSelected));
      btn.textContent = (letter[state.lang] || letter.en).tab;
      btn.addEventListener('click', () => {
        activeLetterId = letter.id;
        renderLetterTabs();
        if (isSealBroken) {
          renderLetterContent(false);
        }
      });
      letterTabsEl.appendChild(btn);
    });
  }

  function renderLetterContent(animate = false) {
    clearTypewriter();
    const letter = LETTERS.find((l) => l.id === activeLetterId) || LETTERS[0];
    const copy = letter[state.lang] || letter.en;

    if (letterDateLine) letterDateLine.textContent = copy.dateLine;
    if (letterSalutation) letterSalutation.textContent = copy.salutation;
    if (letterClosing) letterClosing.textContent = copy.closing;
    if (!letterParagraphs) return;

    letterParagraphs.innerHTML = '';
    if (!animate) {
      copy.paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.textContent = text;
        letterParagraphs.appendChild(p);
      });
      return;
    }

    // Gentle word-by-word reveal across paragraphs
    let pIdx = 0;
    let words = copy.paragraphs[0].split(' ');
    let wIdx = 0;
    let currentP = document.createElement('p');
    letterParagraphs.appendChild(currentP);

    typewriterTimer = window.setInterval(() => {
      if (wIdx < words.length) {
        currentP.textContent += (wIdx === 0 ? '' : ' ') + words[wIdx];
        wIdx += 1;
      } else {
        pIdx += 1;
        if (pIdx >= copy.paragraphs.length) {
          clearTypewriter();
          return;
        }
        words = copy.paragraphs[pIdx].split(' ');
        wIdx = 0;
        currentP = document.createElement('p');
        letterParagraphs.appendChild(currentP);
      }
    }, 45);
  }

  document.getElementById('open-seal-btn')?.addEventListener('click', () => {
    isSealBroken = true;
    if (envelopeGate) envelopeGate.hidden = true;
    if (letterSheet) letterSheet.hidden = false;
    renderLetterContent(false);
    audio.playLightSwitchChime();
  });

  document.getElementById('letter-typewriter-btn')?.addEventListener('click', () => {
    renderLetterContent(true);
  });

  document.getElementById('letter-instant-btn')?.addEventListener('click', () => {
    renderLetterContent(false);
  });

  // =========================================================
  // 7. CHAPTER 03: CURATED MEMORY GALLERY & LIGHTBOX
  // =========================================================
  const memoriesGrid = document.getElementById('memories-grid');
  const memoriesEmpty = document.getElementById('memories-empty');
  const lightbox = document.getElementById('memory-lightbox');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const lightboxMediaWrap = document.getElementById('lightbox-media-wrap');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxStory = document.getElementById('lightbox-story');
  const lightboxFavBtn = document.getElementById('lightbox-fav-btn');

  function getFilteredMemories() {
    if (activeFilter === 'favorites') {
      return MEMORIES.filter((m) => state.favorites.includes(m.id));
    }
    if (activeFilter === 'september' || activeFilter === 'childhood') {
      return MEMORIES.filter((m) => m.category === activeFilter);
    }
    return MEMORIES;
  }

  function renderMemories() {
    if (!memoriesGrid) return;
    const list = getFilteredMemories();
    memoriesGrid.innerHTML = '';

    if (memoriesEmpty) {
      memoriesEmpty.hidden = list.length > 0;
    }

    list.forEach((mem) => {
      const copy = mem[state.lang] || mem.en;
      const isFav = state.favorites.includes(mem.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'memory-card';
      card.setAttribute('aria-label', `${copy.title} — ${mem.date}`);

      if (mem.image) {
        const media = document.createElement('div');
        media.className = 'memory-media';
        const img = document.createElement('img');
        img.src = mem.image;
        img.alt = copy.title;
        img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        media.appendChild(img);
        card.appendChild(media);
      } else {
        const plate = document.createElement('div');
        plate.className = 'memory-typo-plate';
        const num = document.createElement('span');
        num.className = 'typo-plate-num';
        num.textContent = `${mem.number} · ${mem.date}`;
        const quote = document.createElement('span');
        quote.className = 'typo-plate-quote';
        quote.textContent = `“${copy.title}”`;
        plate.append(num, quote);
        card.appendChild(plate);
      }

      const cardBody = document.createElement('div');
      cardBody.className = 'memory-card-body';

      const meta = document.createElement('span');
      meta.className = 'memory-meta-line';
      meta.textContent = `${mem.number} · ${mem.date}${isFav ? ' · Saved' : ''}`;

      const title = document.createElement('h3');
      title.className = 'memory-card-title';
      title.textContent = copy.title;

      const excerpt = document.createElement('p');
      excerpt.className = 'memory-card-excerpt';
      excerpt.textContent = copy.excerpt;

      cardBody.append(meta, title, excerpt);
      card.appendChild(cardBody);

      card.addEventListener('click', () => {
        const idx = MEMORIES.findIndex((m) => m.id === mem.id);
        openLightbox(idx);
      });

      memoriesGrid.appendChild(card);
    });
  }

  document.querySelectorAll('#memory-filters [data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      document.querySelectorAll('#memory-filters [data-filter]').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      renderMemories();
    });
  });

  function openLightbox(index) {
    if (index < 0 || index >= MEMORIES.length || !lightbox) return;
    activeLightboxIndex = index;
    const mem = MEMORIES[index];
    const copy = mem[state.lang] || mem.en;
    const isFav = state.favorites.includes(mem.id);

    if (lightboxMeta) lightboxMeta.textContent = `${mem.number} · ${mem.date}`;
    if (lightboxTitle) lightboxTitle.textContent = copy.title;
    if (lightboxStory) lightboxStory.textContent = copy.story;

    if (lightboxMediaWrap && lightboxImg) {
      if (mem.image) {
        lightboxMediaWrap.hidden = false;
        lightboxImg.src = mem.image;
        lightboxImg.alt = copy.title;
      } else {
        lightboxMediaWrap.hidden = true;
      }
    }

    if (lightboxFavBtn) {
      lightboxFavBtn.setAttribute('aria-pressed', String(isFav));
      lightboxFavBtn.textContent = isFav ? t('savedFavBtn') : t('saveFavBtn');
    }

    lightbox.hidden = false;
    document.getElementById('lightbox-close-btn')?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    activeLightboxIndex = -1;
  }

  document.getElementById('lightbox-close-btn')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.getElementById('lightbox-prev-btn')?.addEventListener('click', () => {
    if (activeLightboxIndex < 0) return;
    openLightbox((activeLightboxIndex - 1 + MEMORIES.length) % MEMORIES.length);
  });

  document.getElementById('lightbox-next-btn')?.addEventListener('click', () => {
    if (activeLightboxIndex < 0) return;
    openLightbox((activeLightboxIndex + 1) % MEMORIES.length);
  });

  lightboxFavBtn?.addEventListener('click', () => {
    if (activeLightboxIndex < 0) return;
    const mem = MEMORIES[activeLightboxIndex];
    const idx = state.favorites.indexOf(mem.id);
    if (idx === -1) {
      state.favorites.push(mem.id);
    } else {
      state.favorites.splice(idx, 1);
    }
    persist();
    openLightbox(activeLightboxIndex);
    renderMemories();
  });

  window.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox((activeLightboxIndex - 1 + MEMORIES.length) % MEMORIES.length);
    if (e.key === 'ArrowRight') openLightbox((activeLightboxIndex + 1) % MEMORIES.length);
  });

  // =========================================================
  // 8. CHAPTER 04: 25 SEPTEMBER NIGHT SKY & LANTERN SANCTUARY
  // =========================================================
  const starProgressCount = document.getElementById('star-progress-count');
  const starNoteName = document.getElementById('star-note-name');
  const starNoteText = document.getElementById('star-note-text');
  const starButtonsStrip = document.getElementById('star-buttons-strip');
  const lanternForm = document.getElementById('lantern-form');
  const lanternInput = document.getElementById('lantern-wish-input');
  const lanternFeedback = document.getElementById('lantern-form-feedback');
  const lanternLogList = document.getElementById('lantern-log-list');
  const lanternCountMeta = document.getElementById('lantern-count-meta');

  function renderStarButtons() {
    if (!starButtonsStrip) return;
    starButtonsStrip.innerHTML = '';
    CONSTELLATION_STARS.forEach((star) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isLit = state.discoveredStars.includes(star.id);
      btn.className = `star-idx-btn${isLit ? ' is-lit' : ''}`;
      btn.textContent = `0${star.id + 1}`;
      btn.setAttribute('aria-label', `Illuminate star ${star.id + 1}: ${star.name}`);
      btn.setAttribute('aria-pressed', String(isLit));
      btn.addEventListener('click', () => selectStar(star.id));
      starButtonsStrip.appendChild(btn);
    });
  }

  function renderStarNote() {
    if (starProgressCount) {
      starProgressCount.textContent = `${state.discoveredStars.length} / ${CONSTELLATION_STARS.length}`;
    }
    if (activeStarId === null) {
      if (starNoteName) starNoteName.textContent = '25 September Sky';
      if (starNoteText) starNoteText.textContent = t('skyTapHint');
      return;
    }
    const star = CONSTELLATION_STARS.find((s) => s.id === activeStarId);
    if (star) {
      if (starNoteName) starNoteName.textContent = `Star 0${star.id + 1} · ${star.name}`;
      if (starNoteText) starNoteText.textContent = star[state.lang] || star.en;
    }
  }

  function selectStar(starId) {
    activeStarId = starId;
    const wasNew = !state.discoveredStars.includes(starId);
    if (wasNew) {
      state.discoveredStars.push(starId);
      persist();
    }
    skyObservatory?.setDiscoveredStars(state.discoveredStars, starId);
    audio.playStarPing(starId);
    renderStarButtons();
    renderStarNote();

    if (wasNew && state.discoveredStars.length === CONSTELLATION_STARS.length) {
      skyObservatory?.launchMeteorShower();
      celebration.launchBurst(0.5, 0.35, 90);
      audio.playGiftSparkle();
    }
  }

  function renderLanternLog() {
    if (!lanternLogList) return;
    lanternLogList.innerHTML = '';
    state.lanterns.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'lantern-log-item';
      const p = document.createElement('p');
      p.className = 'lantern-log-text';
      p.textContent = item.text;
      const meta = document.createElement('span');
      meta.className = 'lantern-log-date';
      meta.textContent = item.createdAt;
      li.append(p, meta);
      lanternLogList.appendChild(li);
    });
    if (lanternCountMeta) {
      const n = state.lanterns.length;
      lanternCountMeta.textContent = `${n} ${n === 1 ? 'lantern' : 'lanterns'}`;
    }
  }

  const skyCanvasEl = document.getElementById('sky-canvas');
  if (skyCanvasEl) {
    skyObservatory = new SkyObservatoryCanvas(skyCanvasEl, {
      onStarSelect: (starId) => selectStar(starId),
      onSkyTap: () => audio.playStarPing(Math.floor(Math.random() * 8)),
    });
    skyObservatory.setDiscoveredStars(state.discoveredStars);
    skyObservatory.seedLanterns(state.lanterns);
  }

  lanternForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const check = validateLanternWish(lanternInput?.value);
    if (!check.ok) {
      if (lanternFeedback) {
        lanternFeedback.textContent = check.error;
        lanternFeedback.classList.add('is-error');
      }
      lanternInput?.focus();
      return;
    }

    const record = {
      id: `wish-${Date.now()}`,
      text: check.value,
      createdAt: new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }),
    };

    state.lanterns.unshift(record);
    if (state.lanterns.length > 30) state.lanterns.pop();
    persist();

    skyObservatory?.releaseLantern(record.text);
    audio.playLanternRelease();
    renderLanternLog();

    if (lanternInput) lanternInput.value = '';
    if (lanternFeedback) {
      lanternFeedback.classList.remove('is-error');
      lanternFeedback.textContent =
        state.lang === 'hi'
          ? 'Tumhara lantern aasmaan me ud chuka hai aur save ho gaya hai.'
          : 'Your lantern has been released into the 25 September sky and saved.';
    }
  });

  // =========================================================
  // 9. CHAPTER 05: ACOUSTIC MUSIC BOX & DOWNLOADABLE CARD
  // =========================================================
  const trackListEl = document.getElementById('track-list');
  const musicPlayBtn = document.getElementById('music-play-btn');
  const vizBars = Array.from(document.querySelectorAll('#music-visualizer .viz-bar'));

  function pulseVisualizer(freq = 440) {
    const base = Math.max(12, Math.min(54, Math.round((freq / 900) * 48)));
    vizBars.forEach((bar, i) => {
      const wave = Math.round(Math.abs(Math.sin(i * 0.7 + freq * 0.02)) * base) + 10;
      bar.style.height = `${Math.min(58, wave)}px`;
    });
  }

  function resetVisualizer() {
    vizBars.forEach((bar) => {
      bar.style.height = '14px';
    });
  }

  function updateMusicPlayButton() {
    if (!musicPlayBtn) return;
    musicPlayBtn.textContent = audio.isPlayingTrack ? t('pauseMelodyBtn') : t('playMelodyBtn');
    if (!audio.isPlayingTrack) resetVisualizer();
  }

  function renderTrackList() {
    if (!trackListEl) return;
    trackListEl.innerHTML = '';
    MELODY_TRACKS.forEach((track) => {
      const copy = track[state.lang] || track.en;
      const isActive = audio.currentTrack === track.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'radio';
      btn.setAttribute('aria-checked', String(isActive));
      btn.className = `track-btn${isActive ? ' active' : ''}`;

      const left = document.createElement('span');
      const title = document.createElement('span');
      title.className = 'track-title';
      title.textContent = copy.title;
      const meta = document.createElement('span');
      meta.className = 'track-meta';
      meta.textContent = copy.meta;
      left.append(title, meta);

      const right = document.createElement('span');
      right.className = 'track-state';
      right.textContent = isActive && audio.isPlayingTrack ? 'Playing' : isActive ? 'Selected' : 'Select';

      btn.append(left, right);
      btn.addEventListener('click', () => {
        audio.selectTrack(track.id);
        renderTrackList();
      });
      trackListEl.appendChild(btn);
    });
  }

  musicPlayBtn?.addEventListener('click', () => {
    if (audio.isPlayingTrack) {
      audio.stopTrack();
    } else {
      audio.startTrack((freq) => pulseVisualizer(freq));
      updateSoundButton();
    }
    updateMusicPlayButton();
    renderTrackList();
  });

  const downloadStatus = document.getElementById('download-status');
  document.getElementById('download-card-btn')?.addEventListener('click', () => {
    const latestWish = state.lanterns[0]?.text || '';
    const ok = downloadKeepsakeCard({ wishText: latestWish, lang: state.lang });
    if (ok && downloadStatus) {
      downloadStatus.textContent = t('downloadDoneMsg');
      audio.playGiftSparkle();
      window.setTimeout(() => {
        downloadStatus.textContent = '';
      }, 4000);
    }
  });

  // =========================================================
  // 10. INITIALIZE VIEW & CHECK ?autostart=1
  // =========================================================
  renderStarButtons();
  renderLanternLog();
  applyLanguage();

  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') {
    enterKeepsake({ silent: true });
  }
});
