/**
 * Mindful Spending — Interactive Presentation
 * Navigation, interactivity, calculator, counters
 */

(function () {
  'use strict';

  // === STATE ===
  const state = {
    current: 0,
    total: 0,
    slides: [],
    overviewOpen: false,
    touchStartX: 0,
    touchStartY: 0,
    animating: false,
  };

  // === DOM REFS ===
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const progressBar = $('#progressBar');
  const currentSlideEl = $('#currentSlide');
  const totalSlidesEl = $('#totalSlides');
  const prevBtn = $('#prevBtn');
  const nextBtn = $('#nextBtn');
  const slideOverview = $('#slideOverview');

  // === INIT ===
  function init() {
    state.slides = Array.from($$('.slide'));
    state.total = state.slides.length;
    totalSlidesEl.textContent = state.total;

    buildOverview();
    updateSlide(0);
    bindKeys();
    bindTouch();
    bindNav();
    bindPoll();
    bindCalculator();
    startFakeCountdown();
  }

  // === SLIDE NAVIGATION ===
  function goTo(index) {
    if (state.animating || index < 0 || index >= state.total || index === state.current) return;

    state.animating = true;
    const oldSlide = state.slides[state.current];
    const newSlide = state.slides[index];
    const direction = index > state.current ? 'next' : 'prev';

    // Remove active from old
    oldSlide.classList.remove('active');
    oldSlide.classList.toggle('prev', direction === 'next');

    // Activate new
    newSlide.classList.remove('prev');
    newSlide.classList.add('active');

    state.current = index;
    updateSlide(index);

    // Trigger counter animations
    animateCounters(newSlide);

    setTimeout(() => {
      state.animating = false;
    }, 700);
  }

  function next() {
    goTo(state.current + 1);
  }

  function prev() {
    goTo(state.current - 1);
  }

  function updateSlide(index) {
    // Progress bar
    const pct = ((index + 1) / state.total) * 100;
    progressBar.style.width = pct + '%';

    // Counter
    currentSlideEl.textContent = index + 1;

    // Nav buttons
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === state.total - 1;

    // Overview highlight
    $$('.overview-thumb').forEach((thumb, i) => {
      thumb.classList.toggle('active', i === index);
    });
  }

  // === KEYBOARD ===
  function bindKeys() {
    document.addEventListener('keydown', (e) => {
      if (state.overviewOpen) {
        if (e.key === 'Escape' || e.key === 'o' || e.key === 'O') {
          toggleOverview();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
          e.preventDefault();
          next();
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          prev();
          break;
        case 'Home':
          e.preventDefault();
          goTo(0);
          break;
        case 'End':
          e.preventDefault();
          goTo(state.total - 1);
          break;
        case 'o':
        case 'O':
          toggleOverview();
          break;
        case 'Escape':
          if (state.overviewOpen) toggleOverview();
          break;
      }
    });
  }

  // === TOUCH / SWIPE ===
  function bindTouch() {
    const presentation = $('#presentation');
    const SWIPE_THRESHOLD = 50;

    presentation.addEventListener('touchstart', (e) => {
      state.touchStartX = e.changedTouches[0].screenX;
      state.touchStartY = e.changedTouches[0].screenY;
    }, { passive: true });

    presentation.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].screenX - state.touchStartX;
      const dy = e.changedTouches[0].screenY - state.touchStartY;

      // Only handle horizontal swipes
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE_THRESHOLD) {
        if (dx < 0) next();
        else prev();
      }
    }, { passive: true });
  }

  // === NAV BUTTONS ===
  function bindNav() {
    prevBtn.addEventListener('click', prev);
    nextBtn.addEventListener('click', next);
  }

  // === SLIDE OVERVIEW ===
  function buildOverview() {
    const titles = [
      'Title & Opening',
      'Ice Breaking (Poll)',
      'Ice Breaking (Fakta)',
      'Invisible Money',
      'Mental Model',
      'Pain of Paying',
      '4 Jebakan + Inflation',
      'Dark Patterns',
      'Refleksi',
      'Tech as Friend',
      'E-Wallet Rules',
      'Paylater + Calculator',
      '30-Day Challenge',
      'Key Takeaway',
    ];

    slideOverview.innerHTML = titles
      .map(
        (title, i) => `
      <div class="overview-thumb${i === 0 ? ' active' : ''}" data-index="${i}">
        <div class="thumb-number">${i + 1}</div>
        <div class="thumb-title">${title}</div>
      </div>
    `
      )
      .join('');

    slideOverview.addEventListener('click', (e) => {
      const thumb = e.target.closest('.overview-thumb');
      if (!thumb) return;
      const index = parseInt(thumb.dataset.index, 10);
      goTo(index);
      toggleOverview();
    });
  }

  function toggleOverview() {
    state.overviewOpen = !state.overviewOpen;
    slideOverview.classList.toggle('visible', state.overviewOpen);
  }

  // === ANIMATED COUNTERS ===
  function animateCounters(slide) {
    const counters = slide.querySelectorAll('[data-count]');
    counters.forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      const duration = 1500;
      const startTime = performance.now();

      el.textContent = '0';

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;

        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      }

      requestAnimationFrame(tick);
    });
  }

  // === POLL ===
  function bindPoll() {
    const pollBtns = $$('.poll-btn');
    const pollResult = $('#pollResult');

    pollBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        // Remove previous selection
        pollBtns.forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        pollResult.classList.add('visible');
      });
    });
  }

  // === CALCULATOR ===
  function bindCalculator() {
    const expenseInput = $('#monthlyExpense');
    const slider = $('#monthsSlider');
    const monthsValue = $('#monthsValue');
    const result = $('#emergencyResult');

    if (!expenseInput || !slider) return;

    function parseRupiah(str) {
      return parseInt(str.replace(/\D/g, ''), 10) || 0;
    }

    function formatRupiah(num) {
      return 'Rp ' + num.toLocaleString('id-ID');
    }

    function calculate() {
      const expense = parseRupiah(expenseInput.value);
      const months = parseInt(slider.value, 10);
      monthsValue.textContent = months;
      const total = expense * months;
      result.textContent = formatRupiah(total);
    }

    expenseInput.addEventListener('input', () => {
      // Auto-format
      const raw = parseRupiah(expenseInput.value);
      if (raw > 0) {
        expenseInput.value = raw.toLocaleString('id-ID');
      }
      calculate();
    });

    expenseInput.addEventListener('focus', () => {
      expenseInput.select();
    });

    slider.addEventListener('input', calculate);
    calculate(); // Initial
  }

  // === FAKE COUNTDOWN (Dark Pattern demo) ===
  function startFakeCountdown() {
    const el = $('#fakeCountdown');
    if (!el) return;

    let seconds = 299; // 4:59

    setInterval(() => {
      seconds--;
      if (seconds <= 0) seconds = 299; // Reset — that's the point!
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      el.textContent = `00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }, 1000);
  }

  // === Trigger first slide counters ===
  document.addEventListener('DOMContentLoaded', () => {
    init();
    // Delay first slide counter animation
    setTimeout(() => {
      animateCounters(state.slides[0]);
    }, 800);
  });
})();
