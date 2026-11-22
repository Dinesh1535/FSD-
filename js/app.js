/**
 * TechFest Registration and Feedback Portal - Core Application Orchestrator
 * Coordinates Navigation, Themes, Countdown Timer, Digital Pass Modal & QR Generator
 */

document.addEventListener('DOMContentLoaded', () => {
  initThemeEngine();
  initNavigationTabs();
  initCountdownTimer();
  initPassModal();

  // Initialize Modules
  if (typeof initRegistrationValidation === 'function') initRegistrationValidation();
  if (typeof initSurveyEngine === 'function') initSurveyEngine();
  if (typeof initAnalyticsDashboard === 'function') initAnalyticsDashboard();
  if (typeof initAiAssistant === 'function') initAiAssistant();
});

/**
 * Tab Navigation Controller
 */
function initNavigationTabs() {
  const tabButtons = document.querySelectorAll('.nav-tab-btn');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTabId = btn.getAttribute('data-tab');
      switchPortalTab(targetTabId);
    });
  });

  // Action links in hero or cards that switch tabs
  document.querySelectorAll('[data-goto-tab]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = link.getAttribute('data-goto-tab');
      switchPortalTab(tabId);
    });
  });
}

function switchPortalTab(tabId) {
  const buttons = document.querySelectorAll('.nav-tab-btn');
  const sections = document.querySelectorAll('.tab-section');

  buttons.forEach(btn => {
    const isTarget = btn.getAttribute('data-tab') === tabId;
    btn.classList.toggle('active', isTarget);
  });

  sections.forEach(sec => {
    const isTarget = sec.id === tabId;
    sec.classList.toggle('active', isTarget);
  });

  // If entering analytics, redraw charts
  if (tabId === 'tab-analytics' && typeof refreshDashboardMetrics === 'function') {
    setTimeout(refreshDashboardMetrics, 50);
  }

  // Smooth scroll to top of section
  window.scrollTo({ top: 120, behavior: 'smooth' });
}

/**
 * Theme Engine (Dark / Light Theme)
 */
function initThemeEngine() {
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const savedTheme = localStorage.getItem('techfest_theme') || 'dark';

  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('techfest_theme', next);
      updateThemeIcon(next);

      // Redraw charts with new theme colors
      if (typeof refreshDashboardMetrics === 'function') {
        refreshDashboardMetrics();
      }
    });
  }
}

function updateThemeIcon(theme) {
  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    btn.setAttribute('title', `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`);
  }
}

/**
 * Countdown Timer to TechFest 2026 Opening Day
 */
function initCountdownTimer() {
  const daysEl = document.getElementById('countDays');
  const hoursEl = document.getElementById('countHours');
  const minsEl = document.getElementById('countMins');
  const secsEl = document.getElementById('countSecs');

  if (!daysEl) return;

  // Set target date: Dec 18, 2026
  const targetDate = new Date('December 18, 2026 09:30:00').getTime();

  function updateClock() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minsEl.textContent = '00';
      secsEl.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minsEl.textContent = String(minutes).padStart(2, '0');
    secsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/**
 * Digital TechFest Event Pass Modal & QR Code Rendering
 */
function initPassModal() {
  const modal = document.getElementById('digitalPassModal');
  const closeBtn = document.getElementById('closePassModalBtn');
  const printBtn = document.getElementById('printPassBtn');
  const surveyDirectBtn = document.getElementById('passGoToSurveyBtn');

  if (closeBtn && modal) {
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('active');
    });
  }

  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  if (surveyDirectBtn) {
    surveyDirectBtn.addEventListener('click', () => {
      if (modal) modal.classList.remove('active');
      switchPortalTab('tab-survey');
      if (typeof prefillFromCurrentUser === 'function') prefillFromCurrentUser();
    });
  }
}

/**
 * Display the Digital Event Pass with dynamic QR Code
 */
function showDigitalPass(participant) {
  const modal = document.getElementById('digitalPassModal');
  if (!modal || !participant) return;

  const setPassText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val || '';
  };

  setPassText('passParticipantName', participant.fullName);
  setPassText('passParticipantId', participant.id);
  setPassText('passEventTrack', participant.eventTrack);
  setPassText('passCollege', participant.college);
  setPassText('passRollDept', `${participant.rollNo || ''} | ${participant.dept || 'CSE'}`);
  setPassText('passMode', participant.participationMode || 'Individual');

  // Render Dynamic Canvas QR Code
  const qrCanvas = document.getElementById('passQrCanvas');
  if (qrCanvas) {
    renderCanvasQrCode(qrCanvas, participant);
  }

  modal.classList.add('active');
}

/**
 * Render a simulated Dynamic QR Code on HTML5 Canvas
 */
function renderCanvasQrCode(canvas, participant) {
  const ctx = canvas.getContext('2d');
  const size = 100;
  canvas.width = size;
  canvas.height = size;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);

  // Generate deterministic pattern based on participant ID
  const hash = simpleHash(participant.id + participant.email);
  const gridSize = 10;
  const cellSize = size / gridSize;

  ctx.fillStyle = '#0f172a';

  // Corner Position Markers (Standard QR Pattern)
  drawQrMarker(ctx, 0, 0, cellSize);
  drawQrMarker(ctx, (gridSize - 3) * cellSize, 0, cellSize);
  drawQrMarker(ctx, 0, (gridSize - 3) * cellSize, cellSize);

  // Interior matrix
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      // Avoid corner squares
      if ((r < 3 && c < 3) || (r < 3 && c >= gridSize - 3) || (r >= gridSize - 3 && c < 3)) {
        continue;
      }
      const bit = ((hash >> ((r * gridSize + c) % 31)) & 1);
      if (bit === 1) {
        ctx.fillRect(c * cellSize, r * cellSize, cellSize - 0.5, cellSize - 0.5);
      }
    }
  }
}

function drawQrMarker(ctx, x, y, cs) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x, y, cs * 3, cs * 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + cs * 0.5, y + cs * 0.5, cs * 2, cs * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x + cs, y + cs, cs, cs);
}

function simpleHash(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

window.switchPortalTab = switchPortalTab;
window.showDigitalPass = showDigitalPass;
