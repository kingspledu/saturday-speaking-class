(() => {
  'use strict';

  /* ========================================================================
     1. Utilities — Real Date & Daily Seeded Deterministic Shuffle
     ======================================================================== */
  const now = new Date();
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  function getTodayKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleDaily(items, dateKey) {
    const arr = items.slice();
    const rand = mulberry32(hashString(`saturday-speaking::${dateKey}`));
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const activeStudents = (window.CLASS_STUDENTS || []).filter((s) => !s.hidden);
  const isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;

  // Reusable horizontal swipe helper (preserves vertical scroll-snap cleanly)
  let lastSwipeTime = 0;
  function bindHorizontalSwipe(el, onSwipeLeft, onSwipeRight) {
    if (!el) return;
    let startX = 0;
    let startY = 0;
    let tracking = false;

    el.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );

    el.addEventListener(
      'touchend',
      (e) => {
        if (!tracking || !e.changedTouches.length) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          lastSwipeTime = Date.now();
          if (dx < 0) onSwipeLeft?.();
          else onSwipeRight?.();
        }
      },
      { passive: true }
    );
  }

  function wasJustSwiped() {
    return Date.now() - lastSwipeTime < 350;
  }

  /* ========================================================================
     2. Section 01 — Kinetic Today's Date & Day
     ======================================================================== */
  const dateSlide = document.getElementById('section-date');
  const dateStage = document.getElementById('date-stage');
  const dateEyebrow = document.getElementById('date-eyebrow');
  const kineticQuestionEl = document.getElementById('kinetic-question');
  const kineticDateEl = document.getElementById('kinetic-date');
  const beatDots = Array.from(document.querySelectorAll('#beat-dots .beat-dot'));
  const dateHint = document.getElementById('date-hint');

  const dateTokens = [
    { text: DAYS[now.getDay()], comma: ',', tag: 'DAY' },
    { text: MONTHS[now.getMonth()], comma: '', tag: 'MONTH' },
    { text: String(now.getDate()), comma: ',', tag: 'DATE' },
    { text: String(now.getFullYear()), comma: '', tag: 'YEAR' },
  ];

  const tokenEls = dateTokens.map((tok, i) => {
    const span = document.createElement('span');
    span.className = 'date-token';
    span.style.setProperty('--i', i);
    span.innerHTML =
      `<span class="date-token-tag">${tok.tag}</span>` +
      `<span class="date-token-word">${tok.text}</span>` +
      (tok.comma ? `<span class="date-token-comma">${tok.comma}</span>` : '');
    kineticDateEl.appendChild(span);
    return span;
  });

  // Steps: 0 = "What's the date today?", 1 = Day, 2 = Month, 3 = Date, 4 = Year, 5 = Full Date Wave
  let dateStep = 0;

  function renderDateStep(step) {
    dateStep = ((step % 6) + 6) % 6;
    const isQuestion = dateStep === 0;
    const isAll = dateStep === 5;
    dateSlide.classList.toggle('is-question-only', isQuestion);
    dateSlide.classList.toggle('is-complete', isAll);

    kineticQuestionEl.hidden = !isQuestion;
    kineticDateEl.hidden = isQuestion;

    if (isQuestion) {
      dateEyebrow.textContent = 'ASK TOGETHER';
      // Replay crisp word-stagger animation when returning to the question
      kineticQuestionEl.querySelectorAll('.q-word').forEach((w) => {
        w.style.animation = 'none';
        void w.offsetWidth;
        w.style.animation = '';
      });
    } else {
      dateEyebrow.textContent = 'TODAY IS';
      const tokenIdx = dateStep - 1;
      tokenEls.forEach((el, idx) => {
        el.classList.remove('is-active', 'is-passed', 'is-all');
        if (isAll) {
          void el.offsetWidth;
          el.classList.add('is-all');
        } else if (idx === tokenIdx) {
          el.classList.add('is-active');
        } else if (idx < tokenIdx) {
          el.classList.add('is-passed');
        }
      });
    }

    beatDots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === dateStep);
      dot.classList.toggle('is-passed', idx < dateStep);
    });

    if (isQuestion) {
      dateHint.innerHTML = isTouchDevice
        ? `Tap or swipe left to answer`
        : `Click anywhere or press <kbd>Space</kbd> to answer`;
    } else if (isAll) {
      dateHint.innerHTML = isTouchDevice
        ? `Read the full date together! · Tap or swipe to ask again`
        : `Read the full date together! · Click or <kbd>Space</kbd> to ask again`;
    } else {
      dateHint.innerHTML = isTouchDevice
        ? `Tap or swipe left for next word`
        : `Click anywhere or press <kbd>Space</kbd> for next word`;
    }
  }

  dateStage.addEventListener('click', (e) => {
    if (wasJustSwiped() || e.target.closest('.beat-dot')) return;
    renderDateStep(dateStep + 1);
  });

  bindHorizontalSwipe(
    dateStage,
    () => renderDateStep(dateStep + 1),
    () => renderDateStep(dateStep - 1)
  );

  beatDots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      renderDateStep(Number(dot.dataset.step));
    });
  });

  renderDateStep(0);

  /* ========================================================================
     3. Section 02 — 3-Panel Word Review Wall (Days | Months | 1st-31st)
     ======================================================================== */
  const daysData = window.CLASS_DAYS || [];
  const seasonsMap = window.CLASS_SEASONS || {};
  const monthsData = window.CLASS_MONTHS || [];
  const ordinalsData = window.CLASS_ORDINALS || [];

  const reviewWall = document.getElementById('review-wall');
  const reviewReadout = document.getElementById('review-readout');
  const reviewResetFocus = document.getElementById('review-reset-focus');
  const reviewDaysList = document.getElementById('review-days-list');
  const reviewMonthsGrid = document.getElementById('review-months-grid');
  const reviewSeasonImg = document.getElementById('review-season-img');
  const reviewSeasonPill = document.getElementById('review-season-pill');
  const reviewVacationPill = document.getElementById('review-vacation-pill');
  const reviewMonthActive = document.getElementById('review-month-active');
  const reviewMonthEvents = document.getElementById('review-month-events');
  const ordDialWindow = document.getElementById('ord-dial-window');
  const ordDialDrum = document.getElementById('ord-dial-drum');
  const dialPrevBtn = document.getElementById('dial-prev');
  const dialNextBtn = document.getElementById('dial-next');
  const dialFirstBtn = document.getElementById('dial-first');
  const dialTodayBtn = document.getElementById('dial-today');
  const reviewPanels = Array.from(document.querySelectorAll('.review-panel'));
  const zoomBtns = Array.from(document.querySelectorAll('.panel-zoom-btn'));

  let activeDayIdx = now.getDay();
  let activeMonthIdx = now.getMonth();
  let activeOrdinalIdx = Math.min(Math.max(now.getDate() - 1, 0), 30);
  let zoomedPanel = null;

  Object.values(seasonsMap).forEach((s) => {
    const img = new Image();
    img.src = s.image;
  });

  function updateReviewReadout() {
    const d = daysData[activeDayIdx];
    const m = monthsData[activeMonthIdx];
    const o = ordinalsData[activeOrdinalIdx];
    if (d && m && o) {
      reviewReadout.textContent = `${d.name}, ${m.name} ${o.short} (${o.word})`;
    }
  }

  // Panel 1: 7 Days of the Week bars with cropped chibi avatars
  const rDayEls = daysData.map((d) => {
    const btn = document.createElement('button');
    btn.className = 'rday-bar';
    btn.type = 'button';
    btn.style.setProperty('--d-accent', d.accent);
    const isToday = d.index === now.getDay();
    btn.innerHTML =
      `<img class="rday-avatar" src="assets/calendar/day_${d.index}.jpg" alt="${d.name}" draggable="false" />` +
      `<span class="rday-name">${d.name}</span>` +
      (isToday ? `<span class="rday-today">TODAY</span>` : '');
    btn.addEventListener('click', () => selectReviewDay(d.index));
    reviewDaysList.appendChild(btn);
    return btn;
  });

  function selectReviewDay(idx) {
    activeDayIdx = ((idx % daysData.length) + daysData.length) % daysData.length;
    rDayEls.forEach((el, i) => el.classList.toggle('is-active', i === activeDayIdx));
    updateReviewReadout();
  }

  // Panel 2: 12 Months 3x4 grid + Seasonal chibi banner
  const rMonthEls = monthsData.map((m, idx) => {
    const s = seasonsMap[m.season] || {};
    const btn = document.createElement('button');
    btn.className = 'rmonth-cell';
    btn.type = 'button';
    btn.style.setProperty('--m-accent', s.accent || 'var(--accent)');
    btn.innerHTML =
      `<span class="rmonth-name">${m.name}</span>` +
      `<span class="rmonth-tag">${m.highlights[0] || ''}</span>`;
    btn.addEventListener('click', () => selectReviewMonth(idx));
    reviewMonthsGrid.appendChild(btn);
    return btn;
  });

  function selectReviewMonth(idx) {
    activeMonthIdx = ((idx % monthsData.length) + monthsData.length) % monthsData.length;
    const m = monthsData[activeMonthIdx];
    const s = seasonsMap[m.season] || {};

    reviewSeasonPill.textContent = (s.label || m.season).toUpperCase();
    reviewSeasonPill.style.setProperty('--season-accent', s.accent || 'var(--accent)');
    reviewVacationPill.textContent = m.vacation || '';
    reviewVacationPill.hidden = !m.vacation;
    reviewMonthActive.textContent = m.name;
    reviewMonthEvents.textContent = m.highlights.join(' · ');
    if (s.image && reviewSeasonImg.getAttribute('src') !== s.image) {
      reviewSeasonImg.src = s.image;
    }

    rMonthEls.forEach((el, i) => el.classList.toggle('is-active', i === activeMonthIdx));
    updateReviewReadout();
  }

  // Panel 3: 3D Kinetic Rotating Drum Dial (1st — 31st)
  const dialItemEls = ordinalsData.map((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'dial-item' + (o.tricky ? ' is-tricky' : '');
    btn.type = 'button';
    btn.innerHTML =
      `<span class="dial-item-num">${o.short}</span>` +
      `<span class="dial-item-word">${o.word}</span>` +
      (o.num === now.getDate() ? `<span class="dial-today-dot" title="Today's date"></span>` : '');
    btn.addEventListener('click', () => {
      if (dialDragged) return;
      selectReviewOrdinal(idx);
    });
    ordDialDrum.appendChild(btn);
    return btn;
  });

  function selectReviewOrdinal(idx) {
    const total = ordinalsData.length;
    if (!total) return;
    activeOrdinalIdx = ((idx % total) + total) % total;

    dialItemEls.forEach((el, i) => {
      // Shortest circular distance around the 31-item drum
      let diff = i - activeOrdinalIdx;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      const absD = Math.abs(diff);
      if (absD > 3) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        el.style.transform = `translateY(${diff > 0 ? 250 : -250}px) rotateX(${diff > 0 ? -68 : 68}deg) scale(0.72)`;
      } else {
        const y = diff * (zoomedPanel === 'ordinals' ? 88 : 68);
        const rotX = -diff * 19;
        const scale = Math.max(0.76, 1 - absD * 0.08);
        const opacity = absD === 0 ? 1 : Math.max(0.18, 0.78 - absD * 0.2);
        el.style.opacity = String(opacity);
        el.style.pointerEvents = 'auto';
        el.style.transform = `translateY(${y}px) rotateX(${rotX}deg) scale(${scale})`;
      }
      el.classList.toggle('is-center', diff === 0);
    });

    updateReviewReadout();
  }

  // Smooth touch/pointer vertical drag to spin the dial + mouse wheel support
  let dialStartY = 0;
  let dialAccumY = 0;
  let dialDragging = false;
  let dialDragged = false;

  ordDialWindow.addEventListener('pointerdown', (e) => {
    dialDragging = true;
    dialDragged = false;
    dialStartY = e.clientY;
    dialAccumY = 0;
    ordDialWindow.setPointerCapture?.(e.pointerId);
  });

  ordDialWindow.addEventListener('pointermove', (e) => {
    if (!dialDragging) return;
    const dy = e.clientY - dialStartY;
    dialStartY = e.clientY;
    dialAccumY += dy;
    const stepPx = 36;
    if (Math.abs(dialAccumY) >= stepPx) {
      const steps = Math.trunc(dialAccumY / stepPx);
      dialAccumY -= steps * stepPx;
      dialDragged = true;
      selectReviewOrdinal(activeOrdinalIdx - steps);
    }
  });

  const endDialDrag = () => {
    if (!dialDragging) return;
    dialDragging = false;
    setTimeout(() => { dialDragged = false; }, 60);
  };
  ordDialWindow.addEventListener('pointerup', endDialDrag);
  ordDialWindow.addEventListener('pointercancel', endDialDrag);

  // Mouse wheel spinning over the dial (stops page scroll while spinning!)
  let wheelLock = 0;
  ordDialWindow.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      const t = Date.now();
      if (t - wheelLock < 75) return;
      wheelLock = t;
      selectReviewOrdinal(activeOrdinalIdx + (e.deltaY > 0 ? 1 : -1));
    },
    { passive: false }
  );

  dialPrevBtn.addEventListener('click', () => selectReviewOrdinal(activeOrdinalIdx - 1));
  dialNextBtn.addEventListener('click', () => selectReviewOrdinal(activeOrdinalIdx + 1));
  dialFirstBtn.addEventListener('click', () => selectReviewOrdinal(0));
  dialTodayBtn.addEventListener('click', () => selectReviewOrdinal(Math.min(Math.max(now.getDate() - 1, 0), 30)));

  // Zoom / unzoom any of the 3 panels
  function setZoomedPanel(panelName) {
    zoomedPanel = zoomedPanel === panelName ? null : panelName;
    reviewWall.classList.toggle('is-zoomed', Boolean(zoomedPanel));
    reviewResetFocus.hidden = !zoomedPanel;
    reviewPanels.forEach((p) => {
      p.hidden = Boolean(zoomedPanel) && p.dataset.panel !== zoomedPanel;
    });
    zoomBtns.forEach((b) => {
      b.textContent = zoomedPanel === b.dataset.zoom ? '✕' : '⤢';
    });
    selectReviewOrdinal(activeOrdinalIdx);
  }

  zoomBtns.forEach((btn) => {
    btn.addEventListener('click', () => setZoomedPanel(btn.dataset.zoom));
  });
  reviewResetFocus.addEventListener('click', () => setZoomedPanel(null));

  selectReviewDay(activeDayIdx);
  selectReviewMonth(activeMonthIdx);
  selectReviewOrdinal(activeOrdinalIdx);

  bindHorizontalSwipe(
    reviewWall,
    () => {
      if (zoomedPanel === 'months') selectReviewMonth(activeMonthIdx + 1);
      else if (zoomedPanel === 'ordinals') selectReviewOrdinal(activeOrdinalIdx + 1);
      else if (zoomedPanel === 'days') selectReviewDay(activeDayIdx + 1);
    },
    () => {
      if (zoomedPanel === 'months') selectReviewMonth(activeMonthIdx - 1);
      else if (zoomedPanel === 'ordinals') selectReviewOrdinal(activeOrdinalIdx - 1);
      else if (zoomedPanel === 'days') selectReviewDay(activeDayIdx - 1);
    }
  );

  /* ========================================================================
     4. Section 03 — Students' Birthdays (Daily Seeded Random Order)
     ======================================================================== */
  const todayKey = getTodayKey(now);
  const dailyStudents = shuffleDaily(activeStudents, todayKey);

  const bdayStage = document.getElementById('bday-stage');
  const bdayInfo = document.getElementById('bday-info');
  const chibiImg = document.getElementById('chibi-img');
  const studentNameEl = document.getElementById('student-name');
  const bdayMonthEl = document.getElementById('bday-month');
  const bdayDayEl = document.getElementById('bday-day');
  const bdayCounterEl = document.getElementById('bday-counter');
  const bdayTodayBadge = document.getElementById('bday-today-badge');
  const dailySeedLabel = document.getElementById('daily-seed-label');
  const bdayDotsEl = document.getElementById('bday-dots');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const viewModeToggle = document.getElementById('view-mode-toggle');
  const viewModeLabel = document.getElementById('view-mode-label');

  dailySeedLabel.textContent = `ORDER LOCKED FOR ${todayKey}`;

  let studentIndex = 0;
  let isSheetMode = false;

  dailyStudents.forEach((s) => {
    const img = new Image();
    img.src = s.chibi;
  });

  const studentDotEls = dailyStudents.map((s, idx) => {
    const btn = document.createElement('button');
    btn.className = 'student-dot';
    btn.type = 'button';
    btn.textContent = String(idx + 1).padStart(2, '0');
    btn.title = s.name;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      renderStudent(idx);
    });
    bdayDotsEl.appendChild(btn);
    return btn;
  });

  function renderStudent(idx) {
    if (!dailyStudents.length) return;
    studentIndex = ((idx % dailyStudents.length) + dailyStudents.length) % dailyStudents.length;
    const student = dailyStudents[studentIndex];

    bdayStage.style.setProperty('--student-accent', student.accent || 'var(--accent)');
    bdayCounterEl.textContent =
      `${String(studentIndex + 1).padStart(2, '0')} / ${String(dailyStudents.length).padStart(2, '0')}`;

    studentNameEl.textContent = student.name;
    const parts = student.birthdayText.split(' ');
    bdayMonthEl.textContent = parts[0] || '';
    bdayDayEl.textContent = parts.slice(1).join(' ') || '';

    const isTodayBirthday =
      student.month === now.getMonth() + 1 && student.day === now.getDate();
    bdayTodayBadge.hidden = !isTodayBirthday;

    chibiImg.classList.remove('is-entering', 'is-boing');
    bdayInfo.classList.remove('is-entering');
    void chibiImg.offsetWidth;
    chibiImg.src = isSheetMode ? student.sheet : student.chibi;
    chibiImg.alt = `${student.name} chibi character`;
    chibiImg.classList.add('is-entering');
    bdayInfo.classList.add('is-entering');

    studentDotEls.forEach((el, i) => el.classList.toggle('is-active', i === studentIndex));
  }

  chibiImg.addEventListener('click', (e) => {
    e.stopPropagation();
    chibiImg.classList.remove('is-entering', 'is-boing');
    void chibiImg.offsetWidth;
    chibiImg.classList.add('is-boing');
  });

  bdayStage.addEventListener('click', () => {
    if (wasJustSwiped()) return;
    renderStudent(studentIndex + 1);
  });
  bindHorizontalSwipe(
    bdayStage,
    () => renderStudent(studentIndex + 1),
    () => renderStudent(studentIndex - 1)
  );
  btnPrev.addEventListener('click', (e) => { e.stopPropagation(); renderStudent(studentIndex - 1); });
  btnNext.addEventListener('click', (e) => { e.stopPropagation(); renderStudent(studentIndex + 1); });

  viewModeToggle.addEventListener('click', () => {
    isSheetMode = !isSheetMode;
    bdayStage.classList.toggle('is-sheet-mode', isSheetMode);
    viewModeToggle.classList.toggle('is-sheet', isSheetMode);
    viewModeLabel.textContent = isSheetMode ? 'Character Only' : '3-View Sheet';
    renderStudent(studentIndex);
  });

  renderStudent(0);

  /* ========================================================================
     7. Section 06 — Weather (Photorealistic Kinetic Showcase)
     ======================================================================== */
  const weatherData = window.CLASS_WEATHER || [];
  const weatherStage = document.getElementById('weather-stage');
  const weatherQuestionStage = document.getElementById('weather-question-stage');
  const weatherAskToggle = document.getElementById('weather-ask-toggle');
  const weatherHero = document.getElementById('weather-hero');
  const weatherPhoto = document.getElementById('weather-photo');
  const weatherCaption = document.getElementById('weather-caption');
  const weatherWord = document.getElementById('weather-word');
  const weatherCounter = document.getElementById('weather-counter');
  const weatherStrip = document.getElementById('weather-strip');

  let activeWeatherIdx = 0;
  let weatherAskMode = false;

  weatherData.forEach((w) => {
    const img = new Image();
    img.src = w.photo;
  });

  const weatherThumbEls = weatherData.map((w, idx) => {
    const btn = document.createElement('button');
    btn.className = 'weather-thumb';
    btn.type = 'button';
    btn.style.setProperty('--w-accent', w.accent);
    btn.innerHTML =
      `<img class="weather-thumb-img" src="${w.photo}" alt="${w.label}" draggable="false" />` +
      `<span class="weather-thumb-label">${w.label}</span>`;
    btn.addEventListener('click', () => {
      setWeatherAskMode(false);
      renderWeather(idx);
    });
    weatherStrip.appendChild(btn);
    return btn;
  });

  function setWeatherAskMode(ask) {
    weatherAskMode = ask;
    weatherQuestionStage.hidden = !ask;
    weatherStage.hidden = ask;
    weatherAskToggle.classList.toggle('is-sheet', ask);
    weatherAskToggle.textContent = ask ? 'Show Photos' : 'Ask Question';
    if (ask) {
      weatherQuestionStage.querySelectorAll('.q-word').forEach((w) => {
        w.style.animation = 'none';
        void w.offsetWidth;
        w.style.animation = '';
      });
    }
  }

  function renderWeather(idx) {
    if (!weatherData.length) return;
    activeWeatherIdx = ((idx % weatherData.length) + weatherData.length) % weatherData.length;
    const w = weatherData[activeWeatherIdx];

    weatherCounter.textContent =
      `${String(activeWeatherIdx + 1).padStart(2, '0')} / ${String(weatherData.length).padStart(2, '0')}`;
    weatherWord.textContent = `${w.word}!`;

    weatherPhoto.classList.remove('is-entering');
    weatherCaption.classList.remove('is-entering');
    void weatherPhoto.offsetWidth;
    weatherPhoto.src = w.photo;
    weatherPhoto.alt = `${w.label} weather photograph`;
    weatherPhoto.classList.add('is-entering');
    weatherCaption.classList.add('is-entering');

    weatherThumbEls.forEach((el, i) => el.classList.toggle('is-active', i === activeWeatherIdx));
  }

  weatherHero.addEventListener('click', () => {
    if (wasJustSwiped()) return;
    renderWeather(activeWeatherIdx + 1);
  });
  weatherQuestionStage.addEventListener('click', () => {
    if (wasJustSwiped()) return;
    setWeatherAskMode(false);
    renderWeather(activeWeatherIdx);
  });
  bindHorizontalSwipe(
    weatherHero,
    () => renderWeather(activeWeatherIdx + 1),
    () => renderWeather(activeWeatherIdx - 1)
  );
  bindHorizontalSwipe(
    weatherQuestionStage,
    () => { setWeatherAskMode(false); renderWeather(activeWeatherIdx); },
    () => { setWeatherAskMode(false); renderWeather(activeWeatherIdx); }
  );
  weatherAskToggle.addEventListener('click', () => setWeatherAskMode(!weatherAskMode));

  renderWeather(0);

  /* ========================================================================
     8. Section 07 — Colors Chart (Random Order: Slide -> Word -> Word+Color)
     ======================================================================== */
  const rawColors = window.CLASS_COLORS || [];
  const colorsSlideStage = document.getElementById('colors-slide-stage');
  const colorsChartGrid = document.getElementById('colors-chart-grid');
  const colorsFooter = document.getElementById('colors-footer');
  const colorPhoto = document.getElementById('color-photo');
  const colorObjectWord = document.getElementById('color-object-word');
  const colorNameText = document.getElementById('color-name-text');
  const colorsCounter = document.getElementById('colors-counter');
  const colorsDotsEl = document.getElementById('colors-dots');
  const colorsPrev = document.getElementById('colors-prev');
  const colorsNext = document.getElementById('colors-next');
  const colorsShuffleBtn = document.getElementById('colors-shuffle-btn');
  const colorsViewToggle = document.getElementById('colors-view-toggle');
  const colorStepChips = Array.from(document.querySelectorAll('#color-step-bar .step-chip'));

  function shuffleRandom(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  let randomColors = shuffleRandom(rawColors);
  let colorIdx = 0;
  let colorStage = 0; // 0 = Slide (object), 1 = Word, 2 = Word + Color
  let isColorsChartMode = false;
  let colorDotEls = [];

  rawColors.forEach((item) => {
    const img = new Image();
    img.src = item.photo;
  });

  function rebuildColorsUI() {
    // Rebuild bottom number dots
    colorsDotsEl.innerHTML = '';
    colorDotEls = randomColors.map((item, idx) => {
      const btn = document.createElement('button');
      btn.className = 'student-dot';
      btn.type = 'button';
      btn.textContent = String(idx + 1).padStart(2, '0');
      btn.title = item.word;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        renderColorItem(idx, 0);
      });
      colorsDotsEl.appendChild(btn);
      return btn;
    });

    // Rebuild 5x2 Chart cards (each card independently steps 0 -> 1 -> 2 on click!)
    colorsChartGrid.innerHTML = '';
    randomColors.forEach((item) => {
      const card = document.createElement('button');
      card.className = 'chart-obj-card';
      card.type = 'button';
      card.dataset.stage = '0';
      card.style.setProperty('--item-color', item.hex);
      card.style.setProperty('--item-ink', item.inkOnColor);
      card.innerHTML =
        `<div class="chart-obj-photo-wrap"><img class="chart-obj-photo" src="${item.photo}" alt="${item.word}" draggable="false" /></div>` +
        `<div class="chart-obj-word">${item.word}</div>` +
        `<span class="chart-obj-color">${item.colorName}</span>`;
      card.addEventListener('click', () => {
        const nextStage = (Number(card.dataset.stage) + 1) % 3;
        card.dataset.stage = String(nextStage);
      });
      colorsChartGrid.appendChild(card);
    });
  }

  function renderColorItem(idx, stage = 0) {
    if (!randomColors.length) return;
    const itemChanged = idx !== colorIdx || !colorPhoto.getAttribute('src');
    colorIdx = ((idx % randomColors.length) + randomColors.length) % randomColors.length;
    colorStage = stage;
    const item = randomColors[colorIdx];

    colorsCounter.textContent =
      `${String(colorIdx + 1).padStart(2, '0')} / ${String(randomColors.length).padStart(2, '0')}`;

    colorsSlideStage.dataset.stage = String(colorStage);
    colorsSlideStage.style.setProperty('--item-color', item.hex);
    colorsSlideStage.style.setProperty('--item-ink', item.inkOnColor);

    if (itemChanged || colorPhoto.getAttribute('src') !== item.photo) {
      colorPhoto.classList.remove('is-entering');
      void colorPhoto.offsetWidth;
      colorPhoto.src = item.photo;
      colorPhoto.alt = `${item.word} photograph`;
      colorPhoto.classList.add('is-entering');
    }

    colorObjectWord.textContent = item.word;
    colorNameText.textContent = item.colorName;

    colorStepChips.forEach((chip) => {
      chip.classList.toggle('is-active', Number(chip.dataset.stage) === colorStage);
    });

    colorDotEls.forEach((el, i) => el.classList.toggle('is-active', i === colorIdx));
  }

  function advanceColorStep() {
    if (colorStage < 2) {
      renderColorItem(colorIdx, colorStage + 1);
    } else {
      renderColorItem(colorIdx + 1, 0);
    }
  }

  function retreatColorStep() {
    if (colorStage > 0) {
      renderColorItem(colorIdx, colorStage - 1);
    } else {
      renderColorItem(colorIdx - 1, 2);
    }
  }

  colorsSlideStage.addEventListener('click', () => {
    if (wasJustSwiped()) return;
    advanceColorStep();
  });
  bindHorizontalSwipe(
    colorsSlideStage,
    () => advanceColorStep(),
    () => retreatColorStep()
  );
  colorsPrev.addEventListener('click', (e) => { e.stopPropagation(); renderColorItem(colorIdx - 1, 0); });
  colorsNext.addEventListener('click', (e) => { e.stopPropagation(); renderColorItem(colorIdx + 1, 0); });

  colorsShuffleBtn.addEventListener('click', () => {
    randomColors = shuffleRandom(rawColors);
    rebuildColorsUI();
    renderColorItem(0, 0);
  });

  colorsViewToggle.addEventListener('click', () => {
    isColorsChartMode = !isColorsChartMode;
    colorsSlideStage.hidden = isColorsChartMode;
    colorsFooter.hidden = isColorsChartMode;
    colorsChartGrid.hidden = !isColorsChartMode;
    colorsViewToggle.classList.toggle('is-sheet', isColorsChartMode);
    colorsViewToggle.textContent = isColorsChartMode ? 'Slide View' : 'Chart View';
  });

  rebuildColorsUI();
  renderColorItem(0, 0);

  /* ========================================================================
     9. Scroll Navigation, Keyboard Controls, Theme & Fullscreen
     ======================================================================== */
  const deck = document.getElementById('deck');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const pills = Array.from(document.querySelectorAll('.section-pills .pill'));
  const railFill = document.getElementById('rail-fill');
  let activeSection = 0;

  function goToSection(index) {
    const target = slides[index];
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  }

  pills.forEach((pill, idx) => pill.addEventListener('click', () => goToSection(idx)));

  document.querySelectorAll('[data-scroll-to]').forEach((btn) => {
    btn.addEventListener('click', () => goToSection(Number(btn.dataset.scrollTo)));
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
          activeSection = Number(entry.target.dataset.section) || 0;
          pills.forEach((p, idx) => p.classList.toggle('is-active', idx === activeSection));
          railFill.style.transform = `translateY(${activeSection * 100}%)`;
        }
      });
    },
    { root: deck, threshold: 0.55 }
  );

  slides.forEach((s) => observer.observe(s));

  // Keyboard Presentation Shortcuts (context-aware per active slide!)
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    const nextKeys = e.code === 'Space' || e.code === 'ArrowRight';
    const prevKey = e.code === 'ArrowLeft';

    if (nextKeys || prevKey) {
      e.preventDefault();
      const delta = nextKeys ? 1 : -1;
      if (activeSection === 0) renderDateStep(dateStep + delta);
      else if (activeSection === 1) {
        if (zoomedPanel === 'months') selectReviewMonth(activeMonthIdx + delta);
        else if (zoomedPanel === 'ordinals') selectReviewOrdinal(activeOrdinalIdx + delta);
        else selectReviewDay(activeDayIdx + delta);
      } else if (activeSection === 2) renderStudent(studentIndex + delta);
      else if (activeSection === 3) {
        if (weatherAskMode) {
          setWeatherAskMode(false);
          renderWeather(activeWeatherIdx);
        } else {
          renderWeather(activeWeatherIdx + delta);
        }
      } else if (activeSection === 4 && !isColorsChartMode) {
        if (delta > 0) advanceColorStep();
        else retreatColorStep();
      }
    } else if (e.code === 'ArrowDown') {
      e.preventDefault();
      if (activeSection < slides.length - 1) goToSection(activeSection + 1);
    } else if (e.code === 'ArrowUp') {
      e.preventDefault();
      if (activeSection > 0) goToSection(activeSection - 1);
    } else if (e.key === 'f' || e.key === 'F') {
      toggleFullscreen();
    }
  });

  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('ssc-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    document.documentElement.setAttribute('data-theme', savedTheme);
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ssc-theme', next);
  });

  // Fullscreen Toggle
  const fullscreenToggle = document.getElementById('fullscreen-toggle');
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
  fullscreenToggle.addEventListener('click', toggleFullscreen);
})();
