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

  // Hash string to 32-bit unsigned int (FNV-1a)
  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // Mulberry32 deterministic PRNG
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

  /* ========================================================================
     2. Section 01 — Kinetic Today's Date & Day
     ======================================================================== */
  const dateSlide = document.getElementById('section-date');
  const dateStage = document.getElementById('date-stage');
  const kineticDateEl = document.getElementById('kinetic-date');
  const beatDots = Array.from(document.querySelectorAll('#beat-dots .beat-dot'));
  const dateHint = document.getElementById('date-hint');

  const dateTokens = [
    { text: DAYS[now.getDay()], comma: ',', tag: 'DAY' },
    { text: MONTHS[now.getMonth()], comma: '', tag: 'MONTH' },
    { text: String(now.getDate()), comma: ',', tag: 'DATE' },
    { text: String(now.getFullYear()), comma: '', tag: 'YEAR' },
  ];

  // Build kinetic tokens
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

  // Step state: 0 = Day, 1 = Month, 2 = Date, 3 = Year, 4 = All together!
  let dateStep = 0;

  function renderDateStep(step) {
    dateStep = ((step % 5) + 5) % 5;
    const isAll = dateStep === 4;
    dateSlide.classList.toggle('is-complete', isAll);

    tokenEls.forEach((el, idx) => {
      el.classList.remove('is-active', 'is-passed', 'is-all');
      if (isAll) {
        // Force animation reflow for crisp wave replay
        void el.offsetWidth;
        el.classList.add('is-all');
      } else if (idx === dateStep) {
        el.classList.add('is-active');
      } else if (idx < dateStep) {
        el.classList.add('is-passed');
      }
    });

    beatDots.forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === dateStep);
      dot.classList.toggle('is-passed', idx < dateStep);
    });

    if (isAll) {
      dateHint.innerHTML = `Read the full date together! · Click or <kbd>Space</kbd> to restart`;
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
     3. Section 02 — Students' Birthdays (Daily Seeded Random Order)
     ======================================================================== */
  const todayKey = getTodayKey(now);
  const activeStudents = (window.CLASS_STUDENTS || []).filter((s) => !s.hidden);
  const dailyStudents = shuffleDaily(activeStudents, todayKey);

  const bdayStage = document.getElementById('bday-stage');
  const bdayInfo = document.getElementById('bday-info');
  const chibiImg = document.getElementById('chibi-img');
  const chibiAura = document.getElementById('chibi-aura');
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

  // Preload chibi images for instant classroom switching
  dailyStudents.forEach((s) => {
    const img = new Image();
    img.src = s.chibi;
  });

  // Build bottom student number pills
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

    // Accent color
    bdayStage.style.setProperty('--student-accent', student.accent || 'var(--accent)');

    // Counter
    bdayCounterEl.textContent =
      `${String(studentIndex + 1).padStart(2, '0')} / ${String(dailyStudents.length).padStart(2, '0')}`;

    // Name & Birthday (always visible immediately!)
    studentNameEl.textContent = student.name;
    const parts = student.birthdayText.split(' ');
    bdayMonthEl.textContent = parts[0] || '';
    bdayDayEl.textContent = parts.slice(1).join(' ') || '';

    // Check if today is the student's actual birthday
    const isTodayBirthday =
      student.month === now.getMonth() + 1 && student.day === now.getDate();
    bdayTodayBadge.hidden = !isTodayBirthday;

    // Image + kinetic entrance
    chibiImg.classList.remove('is-entering', 'is-boing');
    bdayInfo.classList.remove('is-entering');
    void chibiImg.offsetWidth;
    chibiImg.src = isSheetMode ? student.sheet : student.chibi;
    chibiImg.alt = `${student.name} chibi character`;
    chibiImg.classList.add('is-entering');
    bdayInfo.classList.add('is-entering');

    // Update active dot
    studentDotEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === studentIndex);
    });
  }

  // Click character for playful kinetic bounce, click rest of stage for next student
  chibiImg.addEventListener('click', (e) => {
    e.stopPropagation();
    chibiImg.classList.remove('is-entering', 'is-boing');
    void chibiImg.offsetWidth;
    chibiImg.classList.add('is-boing');
  });

  bdayStage.addEventListener('click', () => {
    renderStudent(studentIndex + 1);
  });

  btnPrev.addEventListener('click', (e) => {
    e.stopPropagation();
    renderStudent(studentIndex - 1);
  });

  btnNext.addEventListener('click', (e) => {
    e.stopPropagation();
    renderStudent(studentIndex + 1);
  });

  viewModeToggle.addEventListener('click', () => {
    isSheetMode = !isSheetMode;
    bdayStage.classList.toggle('is-sheet-mode', isSheetMode);
    viewModeToggle.classList.toggle('is-sheet', isSheetMode);
    viewModeLabel.textContent = isSheetMode ? 'Character Only' : '3-View Sheet';
    renderStudent(studentIndex);
  });

  renderStudent(0);

  /* ========================================================================
     4. Scroll Navigation, Keyboard Controls, Theme & Fullscreen
     ======================================================================== */
  const deck = document.getElementById('deck');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const pills = Array.from(document.querySelectorAll('.section-pills .pill'));
  const railFill = document.getElementById('rail-fill');
  const scrollCue = document.getElementById('scroll-to-birthdays');
  let activeSection = 0;

  function goToSection(index) {
    const target = slides[index];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }

  pills.forEach((pill, idx) => {
    pill.addEventListener('click', () => goToSection(idx));
  });

  scrollCue.addEventListener('click', () => goToSection(1));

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

  // Keyboard Presentation Shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    if (e.code === 'Space' || e.code === 'ArrowRight') {
      e.preventDefault();
      if (activeSection === 0) {
        renderDateStep(dateStep + 1);
      } else {
        renderStudent(studentIndex + 1);
      }
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault();
      if (activeSection === 0) {
        renderDateStep(dateStep - 1);
      } else {
        renderStudent(studentIndex - 1);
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

  // Theme Toggle (Light / Dark)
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
