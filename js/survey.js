/**
 * TechFest Interactive Survey & Feedback Engine
 * Implements Module I Lab Exercise 3:
 * - Build an Interactive Survey Form storing form data locally (JSON)
 * - 5-Star Interactive Rating System with hover & active states
 * - Category breakdown ratings (Content, Logistics, Food, Mentorship)
 * - Net Promoter Score (NPS 1-10 scale)
 * - Real-time Sentiment Predictor (Unit IV AI preview)
 * - JSON Export & Import capabilities
 */

let currentOverallRating = 0;
let currentNpsScore = null;
const categoryRatings = {
  content: 0,
  logistics: 0,
  food: 0,
  mentorship: 0
};

// Rating labels
const RATING_LABELS = {
  0: 'Select your rating',
  1: '1 ★ - Poor',
  2: '2 ★ - Fair',
  3: '3 ★ - Good',
  4: '4 ★ - Very Good',
  5: '5 ★ - Exceptional!'
};

/**
 * Initialize Survey Form components
 */
function initSurveyEngine() {
  const surveyForm = document.getElementById('techfestSurveyForm');
  if (!surveyForm) return;

  setupStarRatings();
  setupCategoryStars();
  setupNpsButtons();
  setupSentimentPreview();
  setupJsonIO();
  prefillFromCurrentUser();

  surveyForm.addEventListener('submit', handleSurveySubmit);
  renderSavedResponsesTable();
}

/**
 * Main 5-Star Rating Setup with hover glow
 */
function setupStarRatings() {
  const starContainer = document.getElementById('mainStarRating');
  const ratingText = document.getElementById('ratingDescText');
  if (!starContainer) return;

  const stars = starContainer.querySelectorAll('.star-btn');

  stars.forEach((star, index) => {
    const starVal = index + 1;

    // Hover Enter
    star.addEventListener('mouseenter', () => {
      highlightStars(stars, starVal, 'hovered');
      if (ratingText) ratingText.textContent = RATING_LABELS[starVal];
    });

    // Hover Leave
    star.addEventListener('mouseleave', () => {
      clearHighlightClass(stars, 'hovered');
      highlightStars(stars, currentOverallRating, 'active');
      if (ratingText) ratingText.textContent = RATING_LABELS[currentOverallRating];
    });

    // Click to select
    star.addEventListener('click', () => {
      currentOverallRating = starVal;
      highlightStars(stars, currentOverallRating, 'active');
      if (ratingText) ratingText.textContent = RATING_LABELS[currentOverallRating];
      const errorMsg = document.getElementById('ratingErrorMsg');
      if (errorMsg) errorMsg.textContent = '';
    });
  });
}

/**
 * Setup Category Rating Stars (Content, Logistics, Food, Mentorship)
 */
function setupCategoryStars() {
  const catContainers = document.querySelectorAll('.category-star-group');
  catContainers.forEach(group => {
    const catName = group.getAttribute('data-category');
    const stars = group.querySelectorAll('.cat-star');

    stars.forEach((star, index) => {
      star.addEventListener('click', () => {
        categoryRatings[catName] = index + 1;
        stars.forEach((s, i) => {
          s.classList.toggle('active', i <= index);
        });
      });
    });
  });
}

function highlightStars(starsList, count, className) {
  starsList.forEach((s, i) => {
    if (i < count) {
      s.classList.add(className);
    } else {
      s.classList.remove(className);
    }
  });
}

function clearHighlightClass(starsList, className) {
  starsList.forEach(s => s.classList.remove(className));
}

/**
 * Setup Net Promoter Score (1-10) Selector
 */
function setupNpsButtons() {
  const container = document.getElementById('npsScaleContainer');
  if (!container) return;

  const buttons = container.querySelectorAll('.nps-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentNpsScore = parseInt(btn.getAttribute('data-score'), 10);
    });
  });
}

/**
 * Real-time Feedback Comments Character Counter & Client-Side Sentiment Predictor
 * Fulfills Module 4 AI Form Analyzer requirement in the browser
 */
function setupSentimentPreview() {
  const textarea = document.getElementById('surveyComments');
  const charCounter = document.getElementById('commentCharCount');
  const sentimentBadge = document.getElementById('sentimentBadge');
  if (!textarea) return;

  textarea.addEventListener('input', () => {
    const val = textarea.value;
    if (charCounter) charCounter.textContent = `${val.length}/400`;

    if (!val.trim()) {
      if (sentimentBadge) sentimentBadge.style.display = 'none';
      return;
    }

    // Heuristic sentiment analysis engine
    const analysis = analyzeSentiment(val);
    if (sentimentBadge) {
      sentimentBadge.style.display = 'inline-flex';
      sentimentBadge.className = `badge-pill ${analysis.cssClass}`;
      sentimentBadge.textContent = `Predicted Sentiment: ${analysis.label} (${analysis.score > 0 ? '+' : ''}${analysis.score})`;
    }
  });
}

/**
 * Lightweight NLP Sentiment Evaluator
 */
function analyzeSentiment(text) {
  const positiveWords = ['good', 'great', 'awesome', 'excellent', 'fantastic', 'amazing', 'helpful', 'informative', 'fun', 'love', 'liked', 'superb', 'best', 'inspiring', 'well', 'smooth', 'organized'];
  const negativeWords = ['bad', 'poor', 'terrible', 'horrible', 'worst', 'disappointed', 'late', 'confusing', 'boring', 'crowded', 'delay', 'issue', 'problem', 'slow', 'fail', 'waste'];

  const words = text.toLowerCase().match(/\b\w+\b/g) || [];
  let score = 0;

  words.forEach(w => {
    if (positiveWords.includes(w)) score += 1;
    if (negativeWords.includes(w)) score -= 1;
  });

  if (score > 0) return { label: 'Positive 😊', score, cssClass: 'badge-ai' };
  if (score < 0) return { label: 'Constructive / Negative 🙁', score, cssClass: 'badge-cyber' };
  return { label: 'Neutral 😐', score, cssClass: 'badge-web' };
}

/**
 * Pre-fill participant data if they just registered
 */
function prefillFromCurrentUser() {
  try {
    const currentUser = JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
    if (currentUser) {
      const emailField = document.getElementById('surveyEmail');
      const eventField = document.getElementById('surveyEvent');
      const welcomeNote = document.getElementById('surveyWelcomeNote');

      if (emailField && !emailField.value) emailField.value = currentUser.email;
      if (eventField && !eventField.value) eventField.value = currentUser.eventTrack;
      if (welcomeNote) {
        welcomeNote.textContent = `Welcome back, ${currentUser.fullName.split(' ')[0]}! Share your honest feedback on TechFest 2026.`;
        welcomeNote.style.display = 'block';
      }
    }
  } catch (e) {
    console.warn(e);
  }
}

/**
 * Handle Survey Form Submit
 */
function handleSurveySubmit(e) {
  e.preventDefault();
  const form = e.target;

  // Validation
  let isValid = true;
  const ratingError = document.getElementById('ratingErrorMsg');
  const sourceError = document.getElementById('sourceErrorMsg');

  if (currentOverallRating === 0) {
    if (ratingError) ratingError.textContent = 'Please select a star rating.';
    isValid = false;
  } else {
    if (ratingError) ratingError.textContent = '';
  }

  const selectedSource = form.querySelector('input[name="hearSource"]:checked');
  if (!selectedSource) {
    if (sourceError) sourceError.textContent = 'Please choose how you heard about TechFest.';
    isValid = false;
  } else {
    if (sourceError) sourceError.textContent = '';
  }

  if (!isValid) {
    showToast('Please complete the required survey questions.', 'error');
    return;
  }

  // Collect checked interests
  const interests = Array.from(form.querySelectorAll('input[name="techInterests"]:checked')).map(cb => cb.value);
  const comments = document.getElementById('surveyComments').value.trim();
  const sentiment = analyzeSentiment(comments);

  const feedbackRecord = {
    id: `FB-${Date.now()}`,
    email: document.getElementById('surveyEmail').value.trim() || 'anonymous@techfest.org',
    eventTrack: document.getElementById('surveyEvent').value || 'General',
    hearSource: selectedSource.value,
    overallRating: currentOverallRating,
    categoryRatings: { ...categoryRatings },
    npsScore: currentNpsScore,
    interests: interests,
    comments: comments,
    sentiment: sentiment.label,
    submittedAt: new Date().toISOString()
  };

  // Save to JSON in LocalStorage
  const existingFeedbacks = getStoredFeedbacks();
  existingFeedbacks.unshift(feedbackRecord);
  saveFeedbacks(existingFeedbacks);

  // Reset form
  form.reset();
  currentOverallRating = 0;
  currentNpsScore = null;
  const stars = document.querySelectorAll('#mainStarRating .star-btn');
  clearHighlightClass(stars, 'active');
  document.getElementById('ratingDescText').textContent = RATING_LABELS[0];
  document.querySelectorAll('.nps-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.category-star-group .cat-star').forEach(s => s.classList.remove('active'));
  document.getElementById('sentimentBadge').style.display = 'none';
  document.getElementById('commentCharCount').textContent = '0/400';

  showToast('Thank you! Your survey responses have been stored locally as JSON.', 'success');
  renderSavedResponsesTable();

  // Refresh Dashboard
  if (typeof refreshDashboardMetrics === 'function') {
    refreshDashboardMetrics();
  }
}

/**
 * Storage helpers for Feedbacks
 */
function getStoredFeedbacks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.FEEDBACKS) || '[]');
  } catch (e) {
    console.error(e);
    return [];
  }
}

function saveFeedbacks(data) {
  try {
    localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(data));
  } catch (e) {
    console.error(e);
  }
}

/**
 * JSON Download and Import Setup (Module I Exercise 3)
 */
function setupJsonIO() {
  const downloadBtn = document.getElementById('downloadSurveyJsonBtn');
  const importInput = document.getElementById('importSurveyJsonInput');
  const clearBtn = document.getElementById('clearSurveyDataBtn');

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const data = getStoredFeedbacks();
      if (data.length === 0) {
        showToast('No survey data to export yet.', 'error');
        return;
      }
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `techfest_survey_data_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('Downloaded survey responses JSON file!', 'success');
    });
  }

  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedData = JSON.parse(event.target.result);
          if (Array.isArray(importedData)) {
            const current = getStoredFeedbacks();
            const merged = [...importedData, ...current];
            saveFeedbacks(merged);
            showToast(`Imported ${importedData.length} survey responses successfully!`, 'success');
            renderSavedResponsesTable();
            if (typeof refreshDashboardMetrics === 'function') refreshDashboardMetrics();
          } else {
            showToast('Invalid JSON structure: expected an array of survey records.', 'error');
          }
        } catch (err) {
          showToast('Failed to parse uploaded JSON file.', 'error');
        }
      };
      reader.readAsText(file);
      importInput.value = '';
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to delete all saved survey responses from local storage?')) {
        localStorage.removeItem(STORAGE_KEYS.FEEDBACKS);
        renderSavedResponsesTable();
        showToast('Survey storage cleared.', 'info');
        if (typeof refreshDashboardMetrics === 'function') refreshDashboardMetrics();
      }
    });
  }
}

/**
 * Render the raw JSON and count preview in the survey panel
 */
function renderSavedResponsesTable() {
  const data = getStoredFeedbacks();
  const countEl = document.getElementById('savedSurveyCount');
  const jsonPreviewEl = document.getElementById('surveyJsonRawOutput');

  if (countEl) countEl.textContent = data.length;
  if (jsonPreviewEl) {
    jsonPreviewEl.textContent = JSON.stringify(data.slice(0, 5), null, 2);
  }
}

window.initSurveyEngine = initSurveyEngine;
window.getStoredFeedbacks = getStoredFeedbacks;
window.saveFeedbacks = saveFeedbacks;
