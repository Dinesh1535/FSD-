/**
 * TechFest Live Analytics & "Form-to-Insight" Dashboard Engine
 * Implements Module 1 & Module 5 (Data Analytics & Visualization):
 * - Real-time KPI statistics calculation (Registrations, Surveys, Avg Rating, NPS)
 * - Dynamic HTML5 Canvas Data Visualizations (Bar Chart & Donut Chart)
 * - Searchable, Filterable & Sortable Registrations Table
 * - Export to CSV & JSON
 * - Sample Demo Data Generator for examiners/demonstrations
 */

let currentTableFilter = 'ALL';
let currentSearchQuery = '';

/**
 * Initialize Dashboard
 */
function initAnalyticsDashboard() {
  refreshDashboardMetrics();
  setupTableControls();
  setupDemoDataButton();
}

/**
 * Recalculate metrics and redraw charts
 */
function refreshDashboardMetrics() {
  const registrations = (typeof getStoredRegistrations === 'function') ? getStoredRegistrations() : [];
  const feedbacks = (typeof getStoredFeedbacks === 'function') ? getStoredFeedbacks() : [];

  // 1. Calculate KPI Metrics
  const totalReg = registrations.length;
  const totalFeed = feedbacks.length;

  let avgRating = 0;
  let npsScore = 'N/A';

  if (feedbacks.length > 0) {
    const sumRatings = feedbacks.reduce((acc, f) => acc + (f.overallRating || 0), 0);
    avgRating = (sumRatings / feedbacks.length).toFixed(1);

    // Net Promoter Score: % Promoters (9-10) - % Detractors (1-6)
    const npsResponses = feedbacks.filter(f => f.npsScore !== null && f.npsScore !== undefined);
    if (npsResponses.length > 0) {
      const promoters = npsResponses.filter(f => f.npsScore >= 9).length;
      const detractors = npsResponses.filter(f => f.npsScore <= 6).length;
      const nps = Math.round(((promoters - detractors) / npsResponses.length) * 100);
      npsScore = `${nps > 0 ? '+' : ''}${nps}`;
    }
  }

  // Update KPI Elements
  const elReg = document.getElementById('kpiTotalReg');
  const elFeed = document.getElementById('kpiTotalFeed');
  const elRating = document.getElementById('kpiAvgRating');
  const elNps = document.getElementById('kpiNps');

  if (elReg) elReg.textContent = totalReg;
  if (elFeed) elFeed.textContent = totalFeed;
  if (elRating) elRating.textContent = totalFeed > 0 ? `${avgRating} ★` : '0.0 ★';
  if (elNps) elNps.textContent = npsScore;

  // 2. Render Charts
  renderEventTrackChart(registrations);
  renderSentimentDonutChart(feedbacks);

  // 3. Render Registrations Table
  renderRegistrationsTable(registrations);
}

/**
 * HTML5 Canvas Bar Chart: Registrations by Event Track
 */
function renderEventTrackChart(registrations) {
  const canvas = document.getElementById('eventTrackChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;

  // Handle High-DPI screens
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = 240 * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = 240;

  ctx.clearRect(0, 0, width, height);

  // Tracks aggregation
  const trackCounts = {
    'AI & ML': 0,
    'Web3 & Full Stack': 0,
    'Robotics & IoT': 0,
    'Cyber Security': 0,
    'Cloud & DevOps': 0,
    'Tech Quiz': 0
  };

  registrations.forEach(r => {
    const track = r.eventTrack || '';
    if (track.includes('AI')) trackCounts['AI & ML']++;
    else if (track.includes('Web')) trackCounts['Web3 & Full Stack']++;
    else if (track.includes('Robotics')) trackCounts['Robotics & IoT']++;
    else if (track.includes('Cyber')) trackCounts['Cyber Security']++;
    else if (track.includes('Cloud')) trackCounts['Cloud & DevOps']++;
    else if (track.includes('Quiz')) trackCounts['Tech Quiz']++;
    else trackCounts['AI & ML']++;
  });

  const labels = Object.keys(trackCounts);
  const data = Object.values(trackCounts);
  const maxVal = Math.max(...data, 5);

  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const textColor = isDark ? '#94a3b8' : '#475569';
  const barColors = ['#8b5cf6', '#06b6d4', '#f59e0b', '#f43f5e', '#3b82f6', '#10b981'];

  const paddingLeft = 40;
  const paddingBottom = 45;
  const chartWidth = width - paddingLeft - 20;
  const chartHeight = height - paddingBottom - 20;
  const barWidth = Math.min(38, (chartWidth / labels.length) - 14);

  // Grid lines
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 1;
  ctx.font = '10px Segoe UI, sans-serif';
  ctx.fillStyle = textColor;

  for (let i = 0; i <= 4; i++) {
    const yVal = Math.round((maxVal / 4) * i);
    const yPos = height - paddingBottom - (chartHeight / 4) * i;
    ctx.beginPath();
    ctx.moveTo(paddingLeft, yPos);
    ctx.lineTo(width - 20, yPos);
    ctx.stroke();
    ctx.fillText(yVal, 10, yPos + 3);
  }

  // Draw Bars
  labels.forEach((label, idx) => {
    const count = data[idx];
    const barHeight = (count / maxVal) * chartHeight;
    const x = paddingLeft + (idx * (chartWidth / labels.length)) + ((chartWidth / labels.length - barWidth) / 2);
    const y = height - paddingBottom - barHeight;

    // Bar fill
    ctx.fillStyle = barColors[idx % barColors.length];
    roundRect(ctx, x, y, barWidth, barHeight, 4);
    ctx.fill();

    // Value on top
    if (count > 0) {
      ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
      ctx.font = 'bold 11px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(count, x + barWidth / 2, y - 5);
    }

    // Label below
    ctx.fillStyle = textColor;
    ctx.font = '9px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    const shortLabel = label.split(' ')[0];
    ctx.fillText(shortLabel, x + barWidth / 2, height - paddingBottom + 16);
  });
}

/**
 * HTML5 Canvas Donut Chart: Feedback Sentiment Breakdown
 */
function renderSentimentDonutChart(feedbacks) {
  const canvas = document.getElementById('sentimentDonutChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;

  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = 240 * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = 240;
  ctx.clearRect(0, 0, width, height);

  const counts = { positive: 0, neutral: 0, negative: 0 };
  feedbacks.forEach(f => {
    const s = (f.sentiment || '').toLowerCase();
    if (s.includes('positive')) counts.positive++;
    else if (s.includes('constructive') || s.includes('negative')) counts.negative++;
    else counts.neutral++;
  });

  const total = counts.positive + counts.neutral + counts.negative;
  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const textColor = isDark ? '#f8fafc' : '#0f172a';

  if (total === 0) {
    ctx.fillStyle = isDark ? '#64748b' : '#94a3b8';
    ctx.font = '13px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No feedback data yet', width / 2, height / 2);
    return;
  }

  const slices = [
    { label: 'Positive', count: counts.positive, color: '#10b981' },
    { label: 'Neutral', count: counts.neutral, color: '#3b82f6' },
    { label: 'Constructive', count: counts.negative, color: '#f43f5e' }
  ];

  const centerX = width / 2 - 35;
  const centerY = height / 2;
  const outerRadius = 75;
  const innerRadius = 45;

  let startAngle = -Math.PI / 2;

  slices.forEach(slice => {
    if (slice.count === 0) return;
    const sliceAngle = (slice.count / total) * 2 * Math.PI;

    ctx.beginPath();
    ctx.arc(centerX, centerY, outerRadius, startAngle, startAngle + sliceAngle);
    ctx.arc(centerX, centerY, innerRadius, startAngle + sliceAngle, startAngle, true);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();

    startAngle += sliceAngle;
  });

  // Center text (total feedbacks)
  ctx.textAlign = 'center';
  ctx.fillStyle = textColor;
  ctx.font = 'bold 18px Segoe UI, sans-serif';
  ctx.fillText(total, centerX, centerY + 2);
  ctx.font = '10px Segoe UI, sans-serif';
  ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
  ctx.fillText('Reviews', centerX, centerY + 18);

  // Legend on right
  const legendX = width - 110;
  let legendY = height / 2 - 25;

  slices.forEach(slice => {
    ctx.fillStyle = slice.color;
    ctx.beginPath();
    ctx.arc(legendX, legendY, 5, 0, 2 * Math.PI);
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.font = '11px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    const percent = Math.round((slice.count / total) * 100);
    ctx.fillText(`${slice.label} (${percent}%)`, legendX + 10, legendY + 4);
    legendY += 24;
  });
}

function roundRect(ctx, x, y, width, height, radius) {
  if (height <= 0) return;
  if (width < 2 * radius) radius = width / 2;
  if (height < 2 * radius) radius = height / 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, 0);
  ctx.arcTo(x, y + height, x, y, 0);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/**
 * Render Searchable & Filterable Table
 */
function renderRegistrationsTable(registrations) {
  const tbody = document.getElementById('regTableBody');
  const countBadge = document.getElementById('tableRowCountBadge');
  if (!tbody) return;

  tbody.innerHTML = '';

  // Apply filters & search query
  let filtered = registrations.filter(r => {
    // Event Track filter
    if (currentTableFilter !== 'ALL' && (!r.eventTrack || !r.eventTrack.includes(currentTableFilter))) {
      return false;
    }
    // Search query
    if (currentSearchQuery.trim()) {
      const q = currentSearchQuery.toLowerCase();
      const match = (r.fullName && r.fullName.toLowerCase().includes(q)) ||
                    (r.email && r.email.toLowerCase().includes(q)) ||
                    (r.rollNo && r.rollNo.toLowerCase().includes(q)) ||
                    (r.college && r.college.toLowerCase().includes(q)) ||
                    (r.id && r.id.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  if (countBadge) countBadge.textContent = `${filtered.length} of ${registrations.length}`;

  if (filtered.length === 0) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="7" style="text-align:center;padding:2rem;color:var(--text-muted)">No registrations match your search criteria.</td>`;
    tbody.appendChild(tr);
    return;
  }

  filtered.forEach(item => {
    const tr = document.createElement('tr');
    const badgeClass = getTrackBadgeClass(item.eventTrack);

    tr.innerHTML = `
      <td><strong>${item.id}</strong></td>
      <td>
        <div><strong>${item.fullName}</strong></div>
        <div style="font-size:0.75rem;color:var(--text-muted)">${item.email}</div>
      </td>
      <td>${item.rollNo || 'N/A'}</td>
      <td>${item.dept || 'CSE'} - Yr ${item.year || 'III'}</td>
      <td><span class="badge-pill ${badgeClass}">${item.eventTrack || 'General'}</span></td>
      <td style="font-size:0.75rem;color:var(--text-muted)">${formatDate(item.registeredAt)}</td>
      <td>
        <button class="btn-secondary btn-sm" onclick="viewParticipantPass('${item.id}')" title="View Digital Pass">🎟️ Pass</button>
        <button class="btn-secondary btn-sm btn-danger" onclick="deleteParticipantRecord('${item.id}')" title="Delete">🗑️</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function getTrackBadgeClass(track = '') {
  if (track.includes('AI')) return 'badge-ai';
  if (track.includes('Web')) return 'badge-web';
  if (track.includes('Robotics')) return 'badge-robotics';
  if (track.includes('Cyber')) return 'badge-cyber';
  return 'badge-web';
}

function formatDate(isoStr) {
  if (!isoStr) return 'Just now';
  try {
    const d = new Date(isoStr);
    return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Recent';
  }
}

/**
 * Setup Table Toolbar Controls (Search, Filter, Export)
 */
function setupTableControls() {
  const searchInput = document.getElementById('tableSearchInput');
  const filterSelect = document.getElementById('tableTrackFilter');
  const exportCsvBtn = document.getElementById('exportCsvBtn');

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearchQuery = e.target.value;
      const regs = (typeof getStoredRegistrations === 'function') ? getStoredRegistrations() : [];
      renderRegistrationsTable(regs);
    });
  }

  if (filterSelect) {
    filterSelect.addEventListener('change', (e) => {
      currentTableFilter = e.target.value;
      const regs = (typeof getStoredRegistrations === 'function') ? getStoredRegistrations() : [];
      renderRegistrationsTable(regs);
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', exportRegistrationsToCSV);
  }
}

/**
 * Export Registrations to CSV
 */
function exportRegistrationsToCSV() {
  const registrations = (typeof getStoredRegistrations === 'function') ? getStoredRegistrations() : [];
  if (registrations.length === 0) {
    showToast('No registrations to export.', 'error');
    return;
  }

  const headers = ['Participant ID', 'Full Name', 'Email', 'Phone', 'College', 'Roll No', 'Department', 'Year', 'Event Track', 'Participation Mode', 'Accommodation', 'Registered Date'];
  const rows = registrations.map(r => [
    `"${r.id}"`,
    `"${r.fullName}"`,
    `"${r.email}"`,
    `"${r.phone}"`,
    `"${r.college}"`,
    `"${r.rollNo || ''}"`,
    `"${r.dept || ''}"`,
    `"${r.year || ''}"`,
    `"${r.eventTrack}"`,
    `"${r.participationMode || 'Individual'}"`,
    `"${r.accommodation || 'No'}"`,
    `"${r.registeredAt}"`
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `techfest_registrations_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('Exported registrations to CSV!', 'success');
}

/**
 * Actions on individual records
 */
function viewParticipantPass(participantId) {
  const registrations = (typeof getStoredRegistrations === 'function') ? getStoredRegistrations() : [];
  const participant = registrations.find(r => r.id === participantId);
  if (participant && typeof showDigitalPass === 'function') {
    showDigitalPass(participant);
  } else {
    showToast('Participant details not found.', 'error');
  }
}

function deleteParticipantRecord(participantId) {
  if (confirm(`Are you sure you want to delete participant ${participantId}?`)) {
    let registrations = (typeof getStoredRegistrations === 'function') ? getStoredRegistrations() : [];
    registrations = registrations.filter(r => r.id !== participantId);
    if (typeof saveRegistrations === 'function') saveRegistrations(registrations);
    showToast(`Record ${participantId} deleted.`, 'info');
    refreshDashboardMetrics();
  }
}

/**
 * Seed realistic Sample Demo Data for Teachers & Viva Evaluators
 */
function setupDemoDataButton() {
  const btn = document.getElementById('seedDemoDataBtn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const sampleRegistrations = [
      {
        id: 'TF26-CSE-1024',
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@jntua.ac.in',
        phone: '9848012345',
        college: 'JNTUA College of Engineering',
        rollNo: '23001A0501',
        dept: 'Computer Science and Engineering',
        year: 'III',
        eventTrack: 'AI & Machine Learning Hackathon',
        participationMode: 'Team Leader',
        accommodation: 'No',
        registeredAt: new Date(Date.now() - 3600000 * 48).toISOString()
      },
      {
        id: 'TF26-CSE-1025',
        fullName: 'Priya Kulkarni',
        email: 'priya.k@jntua.ac.in',
        phone: '9876543210',
        college: 'JNTUA College of Engineering',
        rollNo: '23001A0532',
        dept: 'Computer Science and Engineering',
        year: 'III',
        eventTrack: 'Web3 & Full-Stack Sprint',
        participationMode: 'Individual',
        accommodation: 'No',
        registeredAt: new Date(Date.now() - 3600000 * 36).toISOString()
      },
      {
        id: 'TF26-ECE-2048',
        fullName: 'Rohan Varma',
        email: 'rohan.v@vit.edu',
        phone: '9123456789',
        college: 'VIT Vellore',
        rollNo: '22ECE089',
        dept: 'Electronics and Communication',
        year: 'IV',
        eventTrack: 'Robotics & IoT Arena',
        participationMode: 'Team Member',
        accommodation: 'Yes',
        registeredAt: new Date(Date.now() - 3600000 * 24).toISOString()
      },
      {
        id: 'TF26-AID-3072',
        fullName: 'Sneha Reddy',
        email: 'sneha.reddy@cbit.ac.in',
        phone: '9789012345',
        college: 'CBIT Hyderabad',
        rollNo: '24AID045',
        dept: 'Artificial Intelligence & Data Science',
        year: 'II',
        eventTrack: 'AI & Machine Learning Hackathon',
        participationMode: 'Individual',
        accommodation: 'Yes',
        registeredAt: new Date(Date.now() - 3600000 * 12).toISOString()
      },
      {
        id: 'TF26-CSE-4096',
        fullName: 'Karthik Nair',
        email: 'karthik.n@nitc.ac.in',
        phone: '9654321987',
        college: 'NIT Calicut',
        rollNo: '21CSB112',
        dept: 'Computer Science and Engineering',
        year: 'IV',
        eventTrack: 'Cyber Security Capture The Flag (CTF)',
        participationMode: 'Individual',
        accommodation: 'Yes',
        registeredAt: new Date(Date.now() - 3600000 * 4).toISOString()
      }
    ];

    const sampleFeedbacks = [
      {
        id: 'FB-1700000001',
        email: 'aarav.sharma@jntua.ac.in',
        eventTrack: 'AI & Machine Learning Hackathon',
        hearSource: 'Campus Posters',
        overallRating: 5,
        categoryRatings: { content: 5, logistics: 4, food: 5, mentorship: 5 },
        npsScore: 10,
        interests: ['AI and ML', 'Web Development'],
        comments: 'Outstanding hackathon organization! Problem statements were industry-relevant and mentors were very helpful.',
        sentiment: 'Positive 😊',
        submittedAt: new Date(Date.now() - 3600000 * 10).toISOString()
      },
      {
        id: 'FB-1700000002',
        email: 'priya.k@jntua.ac.in',
        eventTrack: 'Web3 & Full-Stack Sprint',
        hearSource: 'Social Media',
        overallRating: 4,
        categoryRatings: { content: 5, logistics: 4, food: 4, mentorship: 4 },
        npsScore: 9,
        interests: ['Web Development', 'Cloud Computing'],
        comments: 'Great competition and smooth registration process. Enjoyed building modern full-stack prototypes!',
        sentiment: 'Positive 😊',
        submittedAt: new Date(Date.now() - 3600000 * 5).toISOString()
      },
      {
        id: 'FB-1700000003',
        email: 'rohan.v@vit.edu',
        eventTrack: 'Robotics & IoT Arena',
        hearSource: 'Friends & Peers',
        overallRating: 4,
        categoryRatings: { content: 4, logistics: 3, food: 4, mentorship: 4 },
        npsScore: 8,
        interests: ['Robotics and IoT'],
        comments: 'The arena setup was thrilling! Slight delay in morning kits, but overall an inspiring technical festival.',
        sentiment: 'Positive 😊',
        submittedAt: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ];

    if (typeof saveRegistrations === 'function') saveRegistrations(sampleRegistrations);
    if (typeof saveFeedbacks === 'function') saveFeedbacks(sampleFeedbacks);

    showToast('Loaded realistic sample data for TechFest 2026!', 'success');
    refreshDashboardMetrics();
  });
}

// Window exports
window.initAnalyticsDashboard = initAnalyticsDashboard;
window.refreshDashboardMetrics = refreshDashboardMetrics;
window.viewParticipantPass = viewParticipantPass;
window.deleteParticipantRecord = deleteParticipantRecord;
