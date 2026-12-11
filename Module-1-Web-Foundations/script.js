/**
 * TechFest 2026 - Client-Side Validation & Local JSON Survey Logic
 */

const USERS_KEY = "techfest_users";
const CURRENT_USER_KEY = "techfest_current_user";
const SURVEY_KEY = "techfest_surveys";

document.addEventListener("DOMContentLoaded", () => {
  initRegistrationPage();
  initSurveyPage();
});

/* ==========================================================================
   1. REGISTRATION FORM & VALIDATION (index.html)
   ========================================================================== */
function initRegistrationPage() {
  const form = document.getElementById("regForm");
  if (!form) return;

  const $ = (id) => document.getElementById(id);

  const rules = {
    fullName: (v) => /^[A-Za-z][A-Za-z .'-]{2,}$/.test(v.trim()) || "Enter your full name (at least 3 letters).",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Enter a valid email address.",
    phone: (v) => /^[6-9]\d{9}$/.test(v.trim()) || "Enter a valid 10-digit mobile number.",
    college: (v) => v.trim().length >= 3 || "Enter your college name.",
    event: (v) => v !== "" || "Please select an event.",
    password: (v) => getPasswordStrength(v).score >= 4 || "Use 8+ chars with upper, lower, number & symbol.",
    confirmPassword: (v) => (v === $("password").value && v !== "") || "Passwords do not match."
  };

  function validateField(id) {
    const input = $(id);
    const group = input.closest(".form-group");
    const result = rules[id](input.value);
    const isOk = result === true;

    group.classList.toggle("valid", isOk);
    group.classList.toggle("invalid", !isOk);
    group.querySelector(".error-msg").textContent = isOk ? "" : result;
    return isOk;
  }

  // Real-time field listeners
  Object.keys(rules).forEach((id) => {
    $(id).addEventListener("blur", () => validateField(id));
    $(id).addEventListener("input", () => {
      if ($(id).closest(".form-group").classList.contains("invalid")) {
        validateField(id);
      }
    });
  });

  // Live password strength meter
  $("password").addEventListener("input", (e) => {
    const res = getPasswordStrength(e.target.value);
    $("strengthBar").style.width = `${(res.score / 5) * 100}%`;
    $("strengthBar").style.backgroundColor = res.color;
    $("strengthText").textContent = e.target.value
      ? `Password Strength: ${res.label}`
      : "Use 8+ chars with upper, lower, number & symbol";
    $("strengthText").style.color = e.target.value ? res.color : "var(--muted)";
  });

  // Submit registration
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const allValid = Object.keys(rules).map(validateField).every(Boolean);

    if (!allValid) {
      const firstBad = form.querySelector(".invalid input, .invalid select");
      if (firstBad) firstBad.focus();
      return;
    }

    const user = {
      fullName: $("fullName").value.trim(),
      email: $("email").value.trim().toLowerCase(),
      phone: $("phone").value.trim(),
      college: $("college").value.trim(),
      event: $("event").value,
      registeredAt: new Date().toISOString()
    };

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
    if (users.some((u) => u.email === user.email)) {
      const emailGroup = $("email").closest(".form-group");
      emailGroup.classList.remove("valid");
      emailGroup.classList.add("invalid");
      emailGroup.querySelector(".error-msg").textContent = "This email is already registered.";
      $("email").focus();
      return;
    }

    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

    window.location.href = "survey.html";
  });
}

function getPasswordStrength(pwd) {
  const checks = [
    pwd.length >= 8,
    /[a-z]/.test(pwd),
    /[A-Z]/.test(pwd),
    /\d/.test(pwd),
    /[^A-Za-z0-9]/.test(pwd)
  ];
  const score = checks.filter(Boolean).length;
  const labels = ["Too Short", "Very Weak", "Weak", "Fair", "Good", "Strong"];
  const colors = ["#f43f5e", "#f43f5e", "#f97316", "#f59e0b", "#10b981", "#38bdf8"];
  return { score, label: labels[score], color: colors[score] };
}

function togglePwd(id, btn) {
  const input = document.getElementById(id);
  if (!input) return;
  const hidden = input.type === "password";
  input.type = hidden ? "text" : "password";
  btn.textContent = hidden ? "🙈" : "👁️";
}

/* ==========================================================================
   2. INTERACTIVE SURVEY FORM & LOCAL JSON STORAGE (survey.html)
   ========================================================================== */
function initSurveyPage() {
  const form = document.getElementById("surveyForm");
  if (!form) return;

  let rating = 0;
  const ratingLabels = ["Select a rating", "1 ★ - Poor", "2 ★ - Fair", "3 ★ - Good", "4 ★ - Very Good", "5 ★ - Excellent!"];

  // Greet registered student if available
  try {
    const user = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    if (user && user.fullName) {
      document.getElementById("welcomeUser").textContent =
        `Welcome, ${user.fullName.split(" ")[0]} (${user.event})! Responses are saved locally as JSON.`;
    }
  } catch {}

  // Star rating interaction
  const stars = document.querySelectorAll("#starContainer .star-btn");
  stars.forEach((star) => {
    star.addEventListener("click", () => {
      rating = Number(star.dataset.val);
      stars.forEach((s, i) => s.classList.toggle("active", i < rating));
      document.getElementById("ratingLabel").textContent = ratingLabels[rating];
      document.getElementById("ratingError").textContent = "";
    });
  });

  const loadSurveys = () => {
    try {
      return JSON.parse(localStorage.getItem(SURVEY_KEY) || "[]");
    } catch {
      return [];
    }
  };

  const renderSurveys = () => {
    const data = loadSurveys();
    document.getElementById("responseCount").textContent = data.length;
    document.getElementById("jsonOutput").textContent = JSON.stringify(data, null, 2);
  };

  // Submit survey
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const source = form.querySelector('input[name="source"]:checked');

    document.getElementById("sourceError").textContent = source ? "" : "Please choose an option.";
    document.getElementById("ratingError").textContent = rating ? "" : "Please select a star rating.";
    if (!source || !rating) return;

    let currentUser = null;
    try {
      currentUser = JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    } catch {}

    const entry = {
      id: Date.now(),
      fullName: currentUser ? currentUser.fullName : "Guest",
      phone: currentUser ? currentUser.phone : "N/A",
      college: currentUser ? currentUser.college : "N/A",
      email: currentUser ? currentUser.email : "anonymous",
      event: currentUser ? currentUser.event : "General",
      source: source.value,
      interests: [...form.querySelectorAll('input[name="interests"]:checked')].map((c) => c.value),
      rating,
      comments: document.getElementById("comments").value.trim(),
      submittedAt: new Date().toISOString()
    };

    const data = loadSurveys();
    data.unshift(entry);
    localStorage.setItem(SURVEY_KEY, JSON.stringify(data));

    form.reset();
    rating = 0;
    stars.forEach((s) => s.classList.remove("active"));
    document.getElementById("ratingLabel").textContent = ratingLabels[0];
    renderSurveys();

    const toast = document.getElementById("surveyToast");
    toast.style.display = "block";
    setTimeout(() => (toast.style.display = "none"), 3000);
  });

  // Download JSON
  document.getElementById("downloadJsonBtn").addEventListener("click", () => {
    const data = loadSurveys();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "techfest-survey-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Clear local JSON
  document.getElementById("clearJsonBtn").addEventListener("click", () => {
    if (confirm("Clear all locally saved survey responses?")) {
      localStorage.removeItem(SURVEY_KEY);
      renderSurveys();
    }
  });

  renderSurveys();
}
