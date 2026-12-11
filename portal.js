/**
 * TechFest 2026 — Unified 5-Module Step-by-Step Controller
 * Connects Module 1 (Forms & JSON) -> Module 2 (Express/MongoDB/JWT)
 * -> Module 3 (CRUD & GridFS) -> Module 4 (AI & Algorithms) -> Module 5 (Analytics)
 */

const API_M2 = 'http://localhost:5000/api';
const STORAGE = {
  STUDENTS: 'techfest_unified_students',
  SURVEYS: 'techfest_unified_surveys',
  CONTACTS: 'techfest_unified_contacts',
  FILES: 'techfest_unified_files',
  JWT: 'techfest_unified_jwt'
};

let currentStep = 1;
let surveyRating = 0;
let editingId = null;
let backendOnline = false;

document.addEventListener('DOMContentLoaded', () => {
  initRegistration();
  initSurvey();
  initBackendStep();
  initCrudStep();
  checkBackendHealth();
  refreshAllViews();
});

function showToast(msg, isError = false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = isError ? 'toast error' : 'toast';
  t.style.display = 'block';
  setTimeout(() => (t.style.display = 'none'), 3500);
}

function goToStep(step) {
  currentStep = step;
  document.querySelectorAll('.step-btn').forEach((b) => b.classList.toggle('active', Number(b.dataset.step) === step));
  document.querySelectorAll('.step-panel').forEach((p, idx) => p.classList.toggle('active', idx + 1 === step));

  if (step === 3) renderCrudTable();
  if (step === 5) renderAnalyticsCharts();
}

function loadList(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

function saveList(key, arr) {
  localStorage.setItem(key, JSON.stringify(arr));
}

function refreshAllViews() {
  renderSurveyJson();
  renderContacts();
  renderCrudTable();
  renderFiles();
  renderAnalyticsCharts();
}

/* ==========================================================================
   STEP 1: MODULE 1 — REGISTRATION FORM & SURVEY
   ========================================================================== */
function getPwdStrength(p) {
  const checks = [p.length >= 8, /[a-z]/.test(p), /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)];
  const score = checks.filter(Boolean).length;
  const labels = ['Too Short', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['#f43f5e', '#f43f5e', '#f97316', '#f59e0b', '#10b981', '#38bdf8'];
  return { score, label: labels[score], color: colors[score] };
}

function initRegistration() {
  const form = document.getElementById('regForm');
  const $ = (id) => document.getElementById(id);

  const rules = {
    fullName: (v) => /^[A-Za-z][A-Za-z .'-]{2,}$/.test(v.trim()) || 'Enter full name (min 3 letters).',
    rollNo: (v) => v.trim().length >= 5 || 'Enter valid roll number.',
    phone: (v) => /^[6-9]\d{9}$/.test(v.trim()) || 'Enter 10-digit mobile number.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Enter valid email address.',
    college: (v) => v.trim().length >= 3 || 'Enter college name.',
    event: (v) => v !== '' || 'Select an event.',
    password: (v) => getPwdStrength(v).score >= 4 || 'Use 8+ chars with upper, lower, digit & symbol.',
    confirmPassword: (v) => (v === $('password').value && v !== '') || 'Passwords do not match.'
  };

  function validate(id) {
    const el = $(id);
    const grp = el.closest('.form-group');
    const res = rules[id](el.value);
    const ok = res === true;
    grp.classList.toggle('valid', ok);
    grp.classList.toggle('invalid', !ok);
    grp.querySelector('.error-msg').textContent = ok ? '' : res;
    return ok;
  }

  Object.keys(rules).forEach((id) => {
    $(id).addEventListener('blur', () => validate(id));
    $(id).addEventListener('input', () => {
      if ($(id).closest('.form-group').classList.contains('invalid')) validate(id);
    });
  });

  $('password').addEventListener('input', (e) => {
    const s = getPwdStrength(e.target.value);
    $('strengthBar').style.width = `${(s.score / 5) * 100}%`;
    $('strengthBar').style.backgroundColor = s.color;
    $('strengthText').textContent = e.target.value ? `Strength: ${s.label}` : '8+ chars, upper, lower, digit & symbol';
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!Object.keys(rules).map(validate).every(Boolean)) {
      showToast('Please fix the highlighted form errors.', true);
      return;
    }

    const student = {
      _id: 'stu_' + Date.now(),
      fullName: $('fullName').value.trim(),
      rollNo: $('rollNo').value.trim().toUpperCase(),
      phone: $('phone').value.trim(),
      email: $('email').value.trim().toLowerCase(),
      college: $('college').value.trim(),
      event: $('event').value,
      password: $('password').value,
      createdAt: new Date().toISOString()
    };

    // Save locally
    const list = loadList(STORAGE.STUDENTS);
    if (list.some((s) => s.email === student.email)) {
      showToast('This email is already registered.', true);
      return;
    }
    list.unshift(student);
    saveList(STORAGE.STUDENTS, list);
    localStorage.setItem('techfest_unified_current_student', JSON.stringify(student));

    // Also POST to Node/MongoDB backend if online
    if (backendOnline) {
      try {
        const res = await fetch(`${API_M2}/students/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(student)
        });
        const json = await res.json();
        if (json.token) {
          localStorage.setItem(STORAGE.JWT, json.token);
          updateJwtUi(student.email);
        }
      } catch {}
    }

    // Pre-fill Step 2 JWT login email
    $('jwtEmail').value = student.email;
    form.reset();
    $('strengthBar').style.width = '0%';
    form.querySelectorAll('.form-group').forEach((g) => g.classList.remove('valid', 'invalid'));

    showToast(`Registered ${student.fullName} for ${student.event}!`);
    refreshAllViews();
  });
}

function autofillStudent() {
  const rand = Math.floor(100 + Math.random() * 899);
  document.getElementById('fullName').value = 'Aarav Sharma';
  document.getElementById('rollNo').value = `23001A0${rand}`;
  document.getElementById('phone').value = '9848012345';
  document.getElementById('email').value = `aarav.${rand}@jntua.edu`;
  document.getElementById('college').value = 'JNTUA College of Engineering';
  document.getElementById('event').value = 'Hackathon';
  document.getElementById('password').value = 'TechFest@2026';
  document.getElementById('confirmPassword').value = 'TechFest@2026';
  document.getElementById('password').dispatchEvent(new Event('input'));
  showToast('Demo student details filled!');
}

function initSurvey() {
  const stars = document.querySelectorAll('#starContainer .star-btn');
  const labels = ['Select rating', '1 ★ Poor', '2 ★ Fair', '3 ★ Good', '4 ★ Very Good', '5 ★ Excellent!'];
  stars.forEach((s) => {
    s.addEventListener('click', () => {
      surveyRating = Number(s.dataset.val);
      stars.forEach((b, i) => b.classList.toggle('active', i < surveyRating));
      document.getElementById('ratingLabel').textContent = labels[surveyRating];
      document.getElementById('ratingErr').textContent = '';
    });
  });

  document.getElementById('surveyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const src = e.target.querySelector('input[name="source"]:checked');
    document.getElementById('sourceErr').textContent = src ? '' : 'Choose one option.';
    document.getElementById('ratingErr').textContent = surveyRating ? '' : 'Select a star rating.';
    if (!src || !surveyRating) return;

    let activeStudent = null;
    try {
      activeStudent = JSON.parse(localStorage.getItem('techfest_unified_current_student'));
    } catch {}
    if (!activeStudent) {
      const allStudents = loadList(STORAGE.STUDENTS);
      activeStudent = allStudents.length ? allStudents[0] : null;
    }

    const comments = document.getElementById('surveyComments').value.trim();
    const sentiment = analyzeSentimentText(comments).label;
    const surveys = loadList(STORAGE.SURVEYS);
    surveys.unshift({
      id: Date.now(),
      fullName: activeStudent ? activeStudent.fullName : 'Guest',
      rollNo: activeStudent ? activeStudent.rollNo : 'N/A',
      phone: activeStudent ? activeStudent.phone : 'N/A',
      email: activeStudent ? activeStudent.email : 'N/A',
      college: activeStudent ? activeStudent.college : 'N/A',
      event: activeStudent ? activeStudent.event : 'General',
      source: src.value,
      rating: surveyRating,
      comments,
      sentiment,
      submittedAt: new Date().toISOString()
    });
    saveList(STORAGE.SURVEYS, surveys);
    e.target.reset();
    surveyRating = 0;
    stars.forEach((b) => b.classList.remove('active'));
    document.getElementById('ratingLabel').textContent = labels[0];
    showToast('Survey saved locally in JSON!');
    refreshAllViews();
  });
}

function renderSurveyJson() {
  const data = loadList(STORAGE.SURVEYS);
  document.getElementById('surveyCount').textContent = data.length;
  document.getElementById('surveyJsonPreview').textContent = JSON.stringify(data.slice(0, 4), null, 2);
}

function downloadSurveyJson() {
  const data = loadList(STORAGE.SURVEYS);
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'techfest-surveys.json';
  a.click();
}

/* ==========================================================================
   STEP 2: MODULE 2 — NODE.JS, MONGODB, JWT & CONTACT FORM
   ========================================================================== */
async function checkBackendHealth() {
  const dbChip = document.getElementById('dbStatusChip');
  const dbModeText = document.getElementById('dbModeText');
  try {
    const res = await fetch(`${API_M2}/health`);
    const data = await res.json();
    backendOnline = true;
    dbChip.textContent = data.dbConnected ? 'Node + MongoDB: Connected' : 'Node API: Online (Hybrid Store)';
    dbChip.classList.add('online');
    dbModeText.textContent = data.dbConnected ? 'Live MongoDB (Mongoose)' : 'Express In-Memory + Local Sync';
  } catch {
    backendOnline = false;
    dbChip.textContent = 'Browser Mode (Local JSON Sync)';
    dbChip.classList.remove('online');
    dbModeText.textContent = 'Offline Local Sync (Start Module 2 server.js for live MongoDB)';
  }
}

function updateJwtUi(email) {
  document.getElementById('jwtStatusChip').textContent = `JWT: ${email}`;
  document.getElementById('jwtStatusChip').classList.add('online');
  document.getElementById('jwtPreviewText').textContent = `Active Bearer Token (${email})`;
}

function initBackendStep() {
  document.getElementById('jwtLoginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('jwtEmail').value.trim().toLowerCase();
    const password = document.getElementById('jwtPassword').value;

    if (backendOnline) {
      try {
        const res = await fetch(`${API_M2}/students/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error);
        localStorage.setItem(STORAGE.JWT, json.token);
        updateJwtUi(email);
        showToast('JWT issued by Node.js Express server!');
        return;
      } catch (err) {
        showToast(err.message, true);
        return;
      }
    }

    const students = loadList(STORAGE.STUDENTS);
    const found = students.find((s) => s.email === email && s.password === password);
    if (!found) {
      showToast('Invalid email or password (register in Step 1 first).', true);
      return;
    }
    localStorage.setItem(STORAGE.JWT, 'local_jwt_' + btoa(email));
    updateJwtUi(email);
    showToast('JWT Session Activated!');
  });

  document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const contact = {
      name: document.getElementById('contactName').value.trim(),
      email: document.getElementById('contactEmail').value.trim(),
      subject: document.getElementById('contactSubject').value.trim(),
      message: document.getElementById('contactMessage').value.trim()
    };
    if (!contact.name || !contact.email || !contact.subject || !contact.message) {
      showToast('Fill all contact fields.', true);
      return;
    }
    if (backendOnline) {
      try {
        await fetch(`${API_M2}/contacts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(contact)
        });
      } catch {}
    }
    const list = loadList(STORAGE.CONTACTS);
    list.unshift(contact);
    saveList(STORAGE.CONTACTS, list);
    e.target.reset();
    showToast('Contact message saved!');
    renderContacts();
  });
}

function renderContacts() {
  const list = loadList(STORAGE.CONTACTS);
  const box = document.getElementById('contactListBox');
  if (!list.length) {
    box.textContent = 'No contact inquiries yet.';
    return;
  }
  box.innerHTML = list
    .slice(0, 5)
    .map((c) => `<div style="margin-bottom:0.4rem;"><strong>${c.subject}</strong> — ${c.name}: ${c.message}</div>`)
    .join('');
}

/* ==========================================================================
   STEP 3: MODULE 3 — CRUD DASHBOARD & GRIDFS FILE UPLOAD
   ========================================================================== */
function initCrudStep() {
  document.getElementById('crudSearch').addEventListener('input', renderCrudTable);
  document.getElementById('gridfsFileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const files = loadList(STORAGE.FILES);
    files.unshift({ name: file.name, size: Math.round(file.size / 1024) + ' KB', uploadedAt: new Date().toLocaleTimeString() });
    saveList(STORAGE.FILES, files);
    e.target.value = '';
    showToast(`Uploaded ${file.name} to GridFS store!`);
    refreshAllViews();
  });
}

function renderCrudTable() {
  const tbody = document.getElementById('crudTableBody');
  const q = (document.getElementById('crudSearch').value || '').toLowerCase();
  const list = loadList(STORAGE.STUDENTS).filter(
    (s) =>
      s.fullName.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.event.toLowerCase().includes(q)
  );

  tbody.innerHTML = '';
  if (!list.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);">No students registered yet. Register in Step 1!</td></tr>';
    return;
  }

  list.forEach((s) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${s.fullName}</strong></td>
      <td>${s.rollNo}</td>
      <td>${s.email}</td>
      <td>${s.college}</td>
      <td><span class="tag">${s.event}</span></td>
      <td>
        <button type="button" class="btn-secondary" onclick="startCrudEdit('${s._id}')">Edit</button>
        <button type="button" class="btn-danger" onclick="deleteCrudRecord('${s._id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function startCrudEdit(id) {
  const s = loadList(STORAGE.STUDENTS).find((x) => x._id === id);
  if (!s) return;
  editingId = id;
  document.getElementById('editName').value = s.fullName;
  document.getElementById('editEvent').value = s.event;
  document.getElementById('editBox').style.display = 'block';
}

function cancelCrudEdit() {
  editingId = null;
  document.getElementById('editBox').style.display = 'none';
}

function saveCrudEdit() {
  if (!editingId) return;
  const list = loadList(STORAGE.STUDENTS);
  const idx = list.findIndex((x) => x._id === editingId);
  if (idx !== -1) {
    list[idx].fullName = document.getElementById('editName').value.trim() || list[idx].fullName;
    list[idx].event = document.getElementById('editEvent').value;
    saveList(STORAGE.STUDENTS, list);
  }
  cancelCrudEdit();
  showToast('Student record updated!');
  refreshAllViews();
}

function deleteCrudRecord(id) {
  if (!confirm('Delete this student record?')) return;
  const list = loadList(STORAGE.STUDENTS).filter((x) => x._id !== id);
  saveList(STORAGE.STUDENTS, list);
  showToast('Record deleted!');
  refreshAllViews();
}

function renderFiles() {
  const files = loadList(STORAGE.FILES);
  const box = document.getElementById('gridfsFileList');
  box.innerHTML = files.length
    ? files.map((f) => `<div>📄 <strong>${f.name}</strong> (${f.size}) — ${f.uploadedAt}</div>`).join('')
    : 'No files uploaded yet.';
}

/* ==========================================================================
   STEP 4: MODULE 4 — AI FORM ANALYZER, REGRESSION & GRAPH SEARCH
   ========================================================================== */
function analyzeSentimentText(text) {
  const pos = ['awesome', 'great', 'good', 'excellent', 'helpful', 'best', 'smooth', 'love', 'amazing'];
  const neg = ['bad', 'poor', 'terrible', 'worst', 'crowded', 'delayed', 'slow', 'boring'];
  const words = (text || '').toLowerCase().match(/\b\w+\b/g) || [];
  let score = 0;
  words.forEach((w) => {
    if (pos.includes(w)) score++;
    if (neg.includes(w)) score--;
  });
  const label = score > 0 ? 'Positive' : score < 0 ? 'Negative' : 'Neutral';
  const rating = Math.max(1, Math.min(5, 3 + score)).toFixed(1);
  return { label, score, rating };
}

function runAiAnalyzer() {
  const text = document.getElementById('aiInputText').value.trim();
  if (!text) {
    showToast('Enter feedback text to analyze.', true);
    return;
  }
  const res = analyzeSentimentText(text);
  document.getElementById('aiOutputBox').innerHTML = `
    <strong>Predicted Sentiment:</strong> ${res.label} (Score: ${res.score})<br>
    <strong>Predicted Star Rating:</strong> ${res.rating} / 5.0 ★
  `;
}

function runLinearRegression() {
  const team = Number(document.getElementById('regTeamSize').value) || 1;
  const hrs = Number(document.getElementById('regHours').value) || 10;
  const pred = Math.min(10, Math.max(1, 2.106 + 0.937 * team + 0.076 * hrs + 0.289 * 4)).toFixed(2);
  document.getElementById('regressionOutput').textContent = `Predicted Satisfaction Score: ${pred} / 10.0 (R² = 0.9566)`;
}

function runGraphSearch() {
  const target = document.getElementById('targetVenue').value;
  const routes = {
    'Incubation Center': {
      bfs: 'Main Gate -> Parking Area -> Food Court -> Incubation Center',
      dfs: 'Main Gate -> Registration Desk -> Hackathon Arena -> Robotics Lab -> Incubation Center',
      astar: 'Main Gate -> Parking Area -> Food Court -> Incubation Center (245m)'
    },
    'Hackathon Arena': {
      bfs: 'Main Gate -> Registration Desk -> Hackathon Arena',
      dfs: 'Main Gate -> Registration Desk -> Hackathon Arena',
      astar: 'Main Gate -> Registration Desk -> Hackathon Arena (170m)'
    },
    'Robotics Lab': {
      bfs: 'Main Gate -> Registration Desk -> Hackathon Arena -> Robotics Lab',
      dfs: 'Main Gate -> Registration Desk -> Hackathon Arena -> Robotics Lab',
      astar: 'Main Gate -> Registration Desk -> Hackathon Arena -> Robotics Lab (230m)'
    },
    'Food Court': {
      bfs: 'Main Gate -> Parking Area -> Food Court',
      dfs: 'Main Gate -> Parking Area -> Food Court',
      astar: 'Main Gate -> Parking Area -> Food Court (170m)'
    }
  };
  const r = routes[target];
  document.getElementById('graphOutput').innerHTML = `
    <div><strong>BFS Path:</strong> ${r.bfs}</div>
    <div style="margin-top:0.35rem;"><strong>DFS Path:</strong> ${r.dfs}</div>
    <div style="margin-top:0.35rem; color:var(--ok);"><strong>A* Optimal:</strong> ${r.astar}</div>
  `;
}

/* ==========================================================================
   STEP 5: MODULE 5 — FORM-TO-INSIGHT ANALYTICS DASHBOARD
   ========================================================================== */
function renderAnalyticsCharts() {
  const students = loadList(STORAGE.STUDENTS);
  const surveys = loadList(STORAGE.SURVEYS);
  const files = loadList(STORAGE.FILES);

  document.getElementById('kpiRegs').textContent = students.length;
  document.getElementById('kpiSurveys').textContent = surveys.length;
  document.getElementById('kpiFiles').textContent = files.length;

  const avg = surveys.length
    ? (surveys.reduce((a, b) => a + Number(b.rating || 0), 0) / surveys.length).toFixed(1)
    : '0.0';
  document.getElementById('kpiAvg').textContent = `${avg} ★`;

  drawBarChart(students);
  drawPieChart(surveys);
}

function drawBarChart(students) {
  const canvas = document.getElementById('eventBarChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = (canvas.width = canvas.offsetWidth || 400);
  const h = (canvas.height = 220);
  ctx.clearRect(0, 0, w, h);

  const tracks = ['Hackathon', 'Robotics', 'Games', 'Dancing', 'Coding Quiz'];
  const counts = tracks.map((t) => students.filter((s) => s.event === t).length);
  const max = Math.max(...counts, 4);
  const colors = ['#4f46e5', '#38bdf8', '#10b981', '#ec4899', '#f59e0b'];

  const barW = Math.min(44, (w - 60) / tracks.length - 12);
  tracks.forEach((label, i) => {
    const x = 35 + i * ((w - 50) / tracks.length);
    const barH = (counts[i] / max) * (h - 55);
    const y = h - 30 - barH;
    ctx.fillStyle = colors[i];
    ctx.fillRect(x, y, barW, barH);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(counts[i], x + barW / 2 - 4, y - 5);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText(label.split(' ')[0], x, h - 12);
  });
}

function drawPieChart(surveys) {
  const canvas = document.getElementById('sentimentPieChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = (canvas.width = canvas.offsetWidth || 400);
  const h = (canvas.height = 220);
  ctx.clearRect(0, 0, w, h);

  if (!surveys.length) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px sans-serif';
    ctx.fillText('Submit a survey in Step 1 or click Populate Sample Dataset', 30, h / 2);
    return;
  }

  const counts = [
    { label: 'Positive', val: surveys.filter((s) => s.sentiment === 'Positive').length, color: '#10b981' },
    { label: 'Neutral', val: surveys.filter((s) => s.sentiment === 'Neutral').length, color: '#38bdf8' },
    { label: 'Negative', val: surveys.filter((s) => s.sentiment === 'Negative').length, color: '#f43f5e' }
  ];
  const total = surveys.length;
  let angle = -Math.PI / 2;
  const cx = w / 2 - 40;
  const cy = h / 2;

  counts.forEach((c, idx) => {
    if (c.val > 0) {
      const slice = (c.val / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 70, angle, angle + slice);
      ctx.closePath();
      ctx.fillStyle = c.color;
      ctx.fill();
      angle += slice;
    }
    ctx.fillStyle = c.color;
    ctx.fillRect(w - 125, 65 + idx * 24, 10, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '11px sans-serif';
    ctx.fillText(`${c.label}: ${c.val}`, w - 108, 74 + idx * 24);
  });
}

function seedDemoDataset() {
  saveList(STORAGE.STUDENTS, [
    { _id: 'd1', fullName: 'Aarav Sharma', rollNo: '23001A0501', email: 'aarav@jntua.edu', college: 'JNTUA', event: 'Hackathon' },
    { _id: 'd2', fullName: 'Priya Kulkarni', rollNo: '23001A0512', email: 'priya@jntua.edu', college: 'JNTUA', event: 'Robotics' },
    { _id: 'd3', fullName: 'Rohan Varma', rollNo: '23001A0524', email: 'rohan@jntua.edu', college: 'VIT', event: 'Games' },
    { _id: 'd4', fullName: 'Sneha Reddy', rollNo: '23001A0536', email: 'sneha@jntua.edu', college: 'CBIT', event: 'Dancing' },
    { _id: 'd5', fullName: 'Karthik Nair', rollNo: '23001A0548', email: 'karthik@jntua.edu', college: 'NITC', event: 'Hackathon' }
  ]);
  saveList(STORAGE.SURVEYS, [
    { id: 1, source: 'Friends', rating: 5, comments: 'Awesome Hackathon!', sentiment: 'Positive' },
    { id: 2, source: 'Social Media', rating: 4, comments: 'Good Robotics event', sentiment: 'Positive' },
    { id: 3, source: 'College Poster', rating: 3, comments: 'Average queue', sentiment: 'Neutral' }
  ]);
  showToast('Sample dataset loaded across all 5 modules!');
  refreshAllViews();
}
