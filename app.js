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
      dateHint.innerHTML = `Click anywhere or press <kbd>Space</kbd> to answer`;
    } else if (isAll) {
      dateHint.innerHTML = `Read the full date together! · Click or <kbd>Space</kbd> to ask again`;
    } else {
      dateHint.innerHTML = `Click anywhere or press <kbd>Space</kbd> for next word`;
    }
  }

  dateStage.addEventListener('click', (e) => {
    if (e.target.closest('.beat-dot')) return;
    renderDateStep(dateStep + 1);
  });

  beatDots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      renderDateStep(Number(dot.dataset.step));
    });
  });

  renderDateStep(0);

  /* ========================================================================
     3. Section 02 — Days of the Week
     ======================================================================== */
  const daysData = window.CLASS_DAYS || [];
  const daysGridEl = document.getElementById('days-grid');
  const daysSpotlight = document.getElementById('days-spotlight');
  const dayActiveWord = document.getElementById('day-active-word');
  const dayActiveCue = document.getElementById('day-active-cue');
  const dayTodayTag = document.getElementById('day-today-tag');

  let activeDayIdx = now.getDay();

  const dayCardEls = daysData.map((d) => {
    const btn = document.createElement('button');
    btn.className = 'day-card';
    btn.type = 'button';
    btn.style.setProperty('--day-accent', d.accent);
    const isToday = d.index === now.getDay();
    btn.innerHTML =
      (isToday ? `<span class="day-card-today">TODAY</span>` : '') +
      `<span class="day-card-short">${d.short}</span>` +
      `<span class="day-card-name">${d.name}</span>`;
    btn.addEventListener('click', () => renderDay(d.index));
    daysGridEl.appendChild(btn);
    return btn;
  });

  function renderDay(idx) {
    if (!daysData.length) return;
    activeDayIdx = ((idx % daysData.length) + daysData.length) % daysData.length;
    const d = daysData[activeDayIdx];

    daysSpotlight.style.setProperty('--day-accent', d.accent);
    daysSpotlight.classList.remove('is-popping');
    void daysSpotlight.offsetWidth;
    daysSpotlight.classList.add('is-popping');

    dayActiveWord.textContent = d.name;
    dayActiveCue.textContent = d.cue;
    dayTodayTag.hidden = d.index !== now.getDay();

    dayCardEls.forEach((el, i) => el.classList.toggle('is-active', i === activeDayIdx));
  }

  renderDay(activeDayIdx);

  /* ========================================================================
     4. Section 03 — Months, Seasons, Holidays & Vacations
     ======================================================================== */
  const seasonsMap = window.CLASS_SEASONS || {};
  const monthsData = window.CLASS_MONTHS || [];
  const seasonTabsEl = document.getElementById('season-tabs');
  const monthsGridEl = document.getElementById('months-grid');
  const seasonArtImg = document.getElementById('season-art-img');
  const monthDetailEl = document.getElementById('month-detail');
  const monthSeasonPill = document.getElementById('month-season-pill');
  const monthVacationPill = document.getElementById('month-vacation-pill');
  const monthDetailName = document.getElementById('month-detail-name');
  const monthHighlightsEl = document.getElementById('month-highlights');
  const monthBirthdaysEl = document.getElementById('month-birthdays');

  let activeMonthIdx = now.getMonth(); // 0..11
  let currentSeasonId = '';

  // Preload 4 seasonal chibi illustrations
  Object.values(seasonsMap).forEach((s) => {
    const img = new Image();
    img.src = s.image;
  });

  // Season filter pills
  const seasonOrder = ['spring', 'summer', 'fall', 'winter'];
  const seasonTabEls = {};
  seasonOrder.forEach((sid) => {
    const s = seasonsMap[sid];
    if (!s) return;
    const btn = document.createElement('button');
    btn.className = 'season-tab';
    btn.type = 'button';
    btn.textContent = s.label;
    btn.style.setProperty('--season-accent', s.accent);
    btn.addEventListener('click', () => {
      // Jump to the first month of this season
      const firstMonthNum = s.months[0];
      renderMonth(firstMonthNum - 1);
    });
    seasonTabsEl.appendChild(btn);
    seasonTabEls[sid] = btn;
  });

  // Helper: find active students whose birthday is in monthNum (1..12)
  function getBirthdaysInMonth(monthNum) {
    return activeStudents
      .filter((st) => st.month === monthNum)
      .sort((a, b) => a.day - b.day);
  }

  // Build 12 month cards
  const monthCardEls = monthsData.map((m, idx) => {
    const s = seasonsMap[m.season] || {};
    const bdays = getBirthdaysInMonth(m.num);
    const btn = document.createElement('button');
    btn.className = 'month-card';
    btn.type = 'button';
    btn.style.setProperty('--m-accent', s.accent || 'var(--accent)');
    btn.innerHTML =
      `<div class="month-card-top"><span>${String(m.num).padStart(2, '0')}</span><span>${(s.label || '').toUpperCase()}</span></div>` +
      `<div class="month-card-name">${m.name}</div>` +
      `<div class="month-card-sub">${m.highlights[0] || ''}</div>` +
      `<div class="month-card-badges">` +
      (m.vacation ? `<span class="mini-dot" title="${m.vacation}"></span>` : '') +
      (bdays.length ? `<span class="mini-bday-tag">🎂 ${bdays.map((b) => b.name).join(', ')}</span>` : '') +
      `</div>`;
    btn.addEventListener('click', () => renderMonth(idx));
    monthsGridEl.appendChild(btn);
    return btn;
  });

  function renderMonth(idx) {
    if (!monthsData.length) return;
    activeMonthIdx = ((idx % monthsData.length) + monthsData.length) % monthsData.length;
    const m = monthsData[activeMonthIdx];
    const s = seasonsMap[m.season] || {};

    monthDetailEl.style.setProperty('--season-accent', s.accent || 'var(--accent)');
    monthDetailEl.classList.remove('is-popping');
    void monthDetailEl.offsetWidth;
    monthDetailEl.classList.add('is-popping');

    monthSeasonPill.textContent = (s.label || m.season).toUpperCase();
    monthVacationPill.textContent = m.vacation || '';
    monthVacationPill.hidden = !m.vacation;
    monthDetailName.textContent = m.name;

    monthHighlightsEl.innerHTML = m.highlights
      .map((h) => `<span class="highlight-chip">${h}</span>`)
      .join('');

    const bdays = getBirthdaysInMonth(m.num);
    if (bdays.length) {
      monthBirthdaysEl.hidden = false;
      monthBirthdaysEl.textContent =
        'CLASS BIRTHDAYS · ' +
        bdays.map((b) => `${b.name} (${b.birthdayText.split(' ')[1]})`).join(' · ');
    } else {
      monthBirthdaysEl.hidden = true;
    }

    // Crossfade seasonal chibi illustration when season changes
    if (currentSeasonId !== m.season && s.image) {
      currentSeasonId = m.season;
      seasonArtImg.classList.remove('is-switching');
      void seasonArtImg.offsetWidth;
      seasonArtImg.src = s.image;
      seasonArtImg.alt = `${s.label} class chibi illustration`;
      seasonArtImg.classList.add('is-switching');
    }

    Object.entries(seasonTabEls).forEach(([sid, el]) => {
      el.classList.toggle('is-active', sid === m.season);
    });

    monthCardEls.forEach((el, i) => el.classList.toggle('is-active', i === activeMonthIdx));
  }

  renderMonth(activeMonthIdx);

  /* ========================================================================
     5. Section 04 — Ordinal Numbers (1st — 31st)
     ======================================================================== */
  const ordinalsData = window.CLASS_ORDINALS || [];
  const ordinalsGridEl = document.getElementById('ordinals-grid');
  const ordinalSpotlight = document.getElementById('ordinal-spotlight');
  const ordinalTodayTag = document.getElementById('ordinal-today-tag');
  const ordinalBigNum = document.getElementById('ordinal-big-num');
  const ordinalBigWord = document.getElementById('ordinal-big-word');

  let activeOrdinalIdx = Math.min(Math.max(now.getDate() - 1, 0), 30);

  const ordCellEls = ordinalsData.map((o, idx) => {
    const btn = document.createElement('button');
    btn.className = 'ord-cell' + (o.tricky ? ' is-tricky' : '') + (o.num === now.getDate() ? ' is-today' : '');
    btn.type = 'button';
    btn.innerHTML =
      `<span class="ord-num">${o.short}</span>` +
      `<span class="ord-word">${o.word}</span>` +
      (o.tricky ? `<span class="ord-tricky-dot" aria-hidden="true"></span>` : '');
    btn.addEventListener('click', () => renderOrdinal(idx));
    ordinalsGridEl.appendChild(btn);
    return btn;
  });

  function renderOrdinal(idx) {
    if (!ordinalsData.length) return;
    activeOrdinalIdx = ((idx % ordinalsData.length) + ordinalsData.length) % ordinalsData.length;
    const o = ordinalsData[activeOrdinalIdx];

    ordinalSpotlight.classList.remove('is-popping');
    void ordinalSpotlight.offsetWidth;
    ordinalSpotlight.classList.add('is-popping');

    ordinalTodayTag.hidden = o.num !== now.getDate();
    ordinalBigNum.innerHTML = `${o.num}<sup>${o.suffix}</sup>`;
    ordinalBigWord.textContent = o.word;

    ordCellEls.forEach((el, i) => el.classList.toggle('is-active', i === activeOrdinalIdx));
  }

  renderOrdinal(activeOrdinalIdx);

  /* ========================================================================
     6. Section 05 — Students' Birthdays (Daily Seeded Random Order)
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

  bdayStage.addEventListener('click', () => renderStudent(studentIndex + 1));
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

  weatherHero.addEventListener('click', () => renderWeather(activeWeatherIdx + 1));
  weatherQuestionStage.addEventListener('click', () => {
    setWeatherAskMode(false);
    renderWeather(activeWeatherIdx);
  });
  weatherAskToggle.addEventListener('click', () => setWeatherAskMode(!weatherAskMode));

  renderWeather(0);

  /* ========================================================================
     8. Section 07 — Colors Chart (Random Order: Slide -> Word -> Word+Color)
     ======================================================================== */
  const rawColors = window.CLASS_COLORS || [];
  const colorsSlideStage = document.getElementById('colors-slide-stage');
  const colorsChartGrid = document.getElementById('colors-chart-grid');
  const colorsFooter = document.getElementById('colors-footer');
  const colorSvgWrap = document.getElementById('color-svg-wrap');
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
        `<div class="chart-obj-svg">${item.svg}</div>` +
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
    const itemChanged = idx !== colorIdx || !colorSvgWrap.innerHTML;
    colorIdx = ((idx % randomColors.length) + randomColors.length) % randomColors.length;
    colorStage = stage;
    const item = randomColors[colorIdx];

    colorsCounter.textContent =
      `${String(colorIdx + 1).padStart(2, '0')} / ${String(randomColors.length).padStart(2, '0')}`;

    colorsSlideStage.dataset.stage = String(colorStage);
    colorsSlideStage.style.setProperty('--item-color', item.hex);
    colorsSlideStage.style.setProperty('--item-ink', item.inkOnColor);

    if (itemChanged) {
      colorSvgWrap.classList.remove('is-entering');
      void colorSvgWrap.offsetWidth;
      colorSvgWrap.innerHTML = item.svg;
      colorSvgWrap.classList.add('is-entering');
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

  colorsSlideStage.addEventListener('click', () => advanceColorStep());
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
      else if (activeSection === 1) renderDay(activeDayIdx + delta);
      else if (activeSection === 2) renderMonth(activeMonthIdx + delta);
      else if (activeSection === 3) renderOrdinal(activeOrdinalIdx + delta);
      else if (activeSection === 4) renderStudent(studentIndex + delta);
      else if (activeSection === 5) {
        if (weatherAskMode) {
          setWeatherAskMode(false);
          renderWeather(activeWeatherIdx);
        } else {
          renderWeather(activeWeatherIdx + delta);
        }
      } else if (activeSection === 6 && !isColorsChartMode) {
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
