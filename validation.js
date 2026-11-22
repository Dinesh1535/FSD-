/**
 * TechFest Registration Form Validation Engine
 * Implements Module I Lab Exercise 1 & 2:
 * - Responsive Registration Form handling
 * - Client-side form validation (Email regex, Phone, Name, Department)
 * - Dynamic 5-level Password Strength Meter with visual entropy and criteria checklist
 * - LocalStorage JSON persistence & Duplicate checking
 * - Digital TechFest Pass generation
 */

// Storage Keys
const STORAGE_KEYS = {
  REGISTRATIONS: 'techfest_registrations_v2',
  FEEDBACKS: 'techfest_feedbacks_v2',
  CURRENT_USER: 'techfest_current_user_v2',
  THEME: 'techfest_theme'
};

// Validation Rules & Regular Expressions
const VALIDATION_RULES = {
  fullName: {
    validate: (val) => /^[A-Za-z\s]{3,50}$/.test(val.trim()),
    message: 'Please enter your full name (at least 3 letters, alphabets only).'
  },
  email: {
    validate: (val) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(val.trim()),
    message: 'Enter a valid email address (e.g., student@college.edu).'
  },
  phone: {
    validate: (val) => /^[6-9]\d{9}$/.test(val.trim()),
    message: 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
  },
  college: {
    validate: (val) => val.trim().length >= 3,
    message: 'College name must be at least 3 characters long.'
  },
  rollNo: {
    validate: (val) => /^[A-Za-z0-9]{5,15}$/.test(val.trim()),
    message: 'Enter a valid Roll No / Student ID (5-15 alphanumeric characters).'
  },
  dept: {
    validate: (val) => val !== '' && val !== null,
    message: 'Please select your department / branch.'
  },
  year: {
    validate: (val) => val !== '' && val !== null,
    message: 'Please select your current year of study.'
  },
  eventTrack: {
    validate: (val) => val !== '' && val !== null,
    message: 'Please select an event track to participate in.'
  },
  password: {
    validate: (val) => evaluatePasswordStrength(val).score >= 3,
    message: 'Password is too weak. Ensure at least 8 chars with uppercase, lowercase, number & symbol.'
  },
  confirmPassword: {
    validate: (val, form) => {
      const pwd = form.querySelector('#regPassword') ? form.querySelector('#regPassword').value : '';
      return val === pwd && val.length > 0;
    },
    message: 'Passwords do not match.'
  },
  terms: {
    validate: (val, form) => {
      const chk = form.querySelector('#regTerms');
      return chk ? chk.checked : false;
    },
    message: 'You must agree to the TechFest Code of Conduct and Rules.'
  }
};

/**
 * Advanced Password Strength Evaluator
 * Returns score (0-5), status label, color code, and criteria breakdown
 */
function evaluatePasswordStrength(password) {
  const criteria = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password)
  };

  let score = 0;
  if (criteria.length) score++;
  if (criteria.lowercase) score++;
  if (criteria.uppercase) score++;
  if (criteria.number) score++;
  if (criteria.special) score++;

  // Extra bonus for long complex passwords
  if (password.length >= 12 && score === 5) {
    score = 5;
  }

  const levels = [
    { label: 'Too Weak', color: '#f43f5e', width: '10%' },
    { label: 'Weak', color: '#f97316', width: '25%' },
    { label: 'Moderate', color: '#f59e0b', width: '50%' },
    { label: 'Good', color: '#10b981', width: '75%' },
    { label: 'Strong', color: '#06b6d4', width: '90%' },
    { label: 'Rock Solid!', color: '#8b5cf6', width: '100%' }
  ];

  return {
    score,
    criteria,
    ...levels[score]
  };
}

/**
 * Validate a single form field and render inline status
 */
function validateField(fieldInput, form) {
  const fieldName = fieldInput.name || fieldInput.id;
  const rule = VALIDATION_RULES[fieldName];
  if (!rule) return true;

  const formGroup = fieldInput.closest('.form-group');
  if (!formGroup) return true;

  const errorMsgEl = formGroup.querySelector('.error-msg');
  const isValid = rule.validate(fieldInput.value, form);

  if (isValid) {
    formGroup.classList.remove('error');
    formGroup.classList.add('success');
    if (errorMsgEl) errorMsgEl.textContent = '';
  } else {
    formGroup.classList.remove('success');
    formGroup.classList.add('error');
    if (errorMsgEl) errorMsgEl.textContent = rule.message;
  }

  return isValid;
}

/**
 * Setup Realtime Form Validation Listeners
 */
function initRegistrationValidation() {
  const form = document.getElementById('techfestRegForm');
  if (!form) return;

  const passwordInput = document.getElementById('regPassword');
  const meterFill = document.getElementById('pwdMeterFill');
  const meterText = document.getElementById('pwdMeterText');
  const criteriaPills = {
    length: document.getElementById('critLength'),
    upper: document.getElementById('critUpper'),
    lower: document.getElementById('critLower'),
    number: document.getElementById('critNumber'),
    special: document.getElementById('critSpecial')
  };

  // Live password strength updates
  if (passwordInput && meterFill && meterText) {
    passwordInput.addEventListener('input', (e) => {
      const pwd = e.target.value;
      if (!pwd) {
        meterFill.style.width = '0%';
        meterFill.style.backgroundColor = 'var(--border-color)';
        meterText.textContent = 'Enter a password';
        Object.values(criteriaPills).forEach(pill => pill && pill.classList.remove('met'));
        return;
      }

      const res = evaluatePasswordStrength(pwd);
      meterFill.style.width = res.width;
      meterFill.style.backgroundColor = res.color;
      meterText.textContent = `Strength: ${res.label}`;
      meterText.style.color = res.color;

      if (criteriaPills.length) criteriaPills.length.classList.toggle('met', res.criteria.length);
      if (criteriaPills.upper) criteriaPills.upper.classList.toggle('met', res.criteria.uppercase);
      if (criteriaPills.lower) criteriaPills.lower.classList.toggle('met', res.criteria.lowercase);
      if (criteriaPills.number) criteriaPills.number.classList.toggle('met', res.criteria.number);
      if (criteriaPills.special) criteriaPills.special.classList.toggle('met', res.criteria.special);
    });
  }

  // Password visibility toggle
  const toggleBtns = form.querySelectorAll('.toggle-pwd');
  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetInput = btn.closest('.input-wrap').querySelector('input');
      if (targetInput) {
        const isPassword = targetInput.type === 'password';
        targetInput.type = isPassword ? 'text' : 'password';
        btn.textContent = isPassword ? '🔒' : '👁️';
      }
    });
  });

  // Attach real-time input & blur events to fields
  const inputs = form.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    input.addEventListener('blur', () => {
      if (input.value.trim() !== '' || input.required) {
        validateField(input, form);
      }
    });

    input.addEventListener('input', () => {
      const group = input.closest('.form-group');
      if (group && group.classList.contains('error')) {
        validateField(input, form);
      }
      // If confirming password, validate on input
      if (input.id === 'regConfirmPassword') {
        validateField(input, form);
      }
    });
  });

  // File Upload Preview & Validation
  const fileInput = document.getElementById('regIdCard');
  const fileDropzone = document.getElementById('idCardDropzone');
  const filePreview = document.getElementById('filePreview');
  const previewImg = document.getElementById('previewImg');
  const previewName = document.getElementById('previewName');

  if (fileInput && filePreview) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        showToast('File size must be under 2MB', 'error');
        fileInput.value = '';
        filePreview.style.display = 'none';
        return;
      }

      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (loadEvent) => {
          if (previewImg) previewImg.src = loadEvent.target.result;
          if (previewName) previewName.textContent = file.name;
          filePreview.style.display = 'flex';
        };
        reader.readAsDataURL(file);
      } else {
        if (previewImg) previewImg.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="%233b82f6" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>';
        if (previewName) previewName.textContent = file.name;
        filePreview.style.display = 'flex';
      }
    });
  }

  // Handle Form Submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let allValid = true;
    let firstInvalidField = null;

    // Validate all registered rules
    Object.keys(VALIDATION_RULES).forEach(fieldId => {
      const input = form.querySelector(`[name="${fieldId}"], #${fieldId}`);
      if (input) {
        const isFieldValid = validateField(input, form);
        if (!isFieldValid) {
          allValid = false;
          if (!firstInvalidField) firstInvalidField = input;
        }
      }
    });

    if (!allValid) {
      showToast('Please correct the highlighted errors before submitting.', 'error');
      if (firstInvalidField) firstInvalidField.focus();
      return;
    }

    // Check for duplicate registration by email or rollNo
    const emailVal = form.querySelector('#regEmail').value.trim().toLowerCase();
    const rollNoVal = form.querySelector('#regRollNo').value.trim().toUpperCase();
    const existing = getStoredRegistrations();

    const isDuplicate = existing.some(u => 
      u.email.toLowerCase() === emailVal || 
      (u.rollNo && u.rollNo.toUpperCase() === rollNoVal)
    );

    if (isDuplicate) {
      showToast('A participant with this Email or Roll Number is already registered!', 'error');
      const emailField = form.querySelector('#regEmail');
      const emailGroup = emailField.closest('.form-group');
      if (emailGroup) {
        emailGroup.classList.add('error');
        emailGroup.querySelector('.error-msg').textContent = 'Email or Roll Number already registered.';
      }
      return;
    }

    // Build Registration Record
    const deptVal = form.querySelector('#regDept').value;
    const participantId = generateParticipantId(deptVal);
    const regData = {
      id: participantId,
      fullName: form.querySelector('#regFullName').value.trim(),
      email: emailVal,
      phone: form.querySelector('#regPhone').value.trim(),
      college: form.querySelector('#regCollege').value.trim(),
      rollNo: rollNoVal,
      dept: deptVal,
      year: form.querySelector('#regYear').value,
      eventTrack: form.querySelector('#regEventTrack').value,
      participationMode: form.querySelector('input[name="participationMode"]:checked') ? form.querySelector('input[name="participationMode"]:checked').value : 'Individual',
      accommodation: form.querySelector('input[name="accommodation"]:checked') ? form.querySelector('input[name="accommodation"]:checked').value : 'No',
      registeredAt: new Date().toISOString()
    };

    // Save to LocalStorage JSON
    existing.unshift(regData);
    saveRegistrations(existing);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(regData));

    // Reset Form & show success
    form.reset();
    form.querySelectorAll('.form-group').forEach(grp => grp.classList.remove('success', 'error'));
    if (meterFill) meterFill.style.width = '0%';
    if (meterText) meterText.textContent = 'Enter a password';
    Object.values(criteriaPills).forEach(p => p && p.classList.remove('met'));
    if (filePreview) filePreview.style.display = 'none';

    showToast('Registration Successful! Your TechFest Pass is ready.', 'success');

    // Trigger Digital Pass Modal
    showDigitalPass(regData);

    // Refresh Dashboard if open
    if (typeof refreshDashboardMetrics === 'function') {
      refreshDashboardMetrics();
    }
  });
}

/**
 * Generate a distinctive Participant ID: TF26-<DEPT>-<RANDOM 4 DIGITS>
 */
function generateParticipantId(dept) {
  const deptCode = dept ? dept.split(' ')[0].replace(/[^A-Z]/gi, '').substring(0, 3).toUpperCase() : 'CSE';
  const randNum = Math.floor(1000 + Math.random() * 9000);
  return `TF26-${deptCode}-${randNum}`;
}

/**
 * Storage Helpers
 */
function getStoredRegistrations() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.REGISTRATIONS) || '[]');
  } catch (e) {
    console.error('Failed reading registrations', e);
    return [];
  }
}

function saveRegistrations(data) {
  try {
    localStorage.setItem(STORAGE_KEYS.REGISTRATIONS, JSON.stringify(data));
  } catch (e) {
    console.error('Failed saving registrations', e);
  }
}

// Global Toast Notification Helper
function showToast(message, type = 'info') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icon = type === 'success' ? '✓' : (type === 'error' ? '⚠️' : 'ℹ️');
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3200);
}

// Export functions to window
window.initRegistrationValidation = initRegistrationValidation;
window.getStoredRegistrations = getStoredRegistrations;
window.saveRegistrations = saveRegistrations;
window.showToast = showToast;
window.evaluatePasswordStrength = evaluatePasswordStrength;
