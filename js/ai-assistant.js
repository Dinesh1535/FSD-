/**
 * TechFest AI Chatbot & Form Assistant Engine
 * Implements Unit IV (Artificial Intelligence & Advanced Algorithms):
 * - AI Chatbot to assist or auto-fill form data (Unit IV Lab 4)
 * - AI Form Analyzer - sentiment predictor & track recommendation (Unit IV Lab 2)
 */

const AI_KNOWLEDGE_BASE = [
  {
    triggers: ['track', 'recommend', 'choose', 'which event', 'select'],
    response: "🤖 Based on your skills:\n• Python / ML / Stats ➔ 🧠 AI & Machine Learning Hackathon\n• React / Node / Web ➔ 🌐 Web3 & Full-Stack Sprint\n• Microcontrollers / Arduino ➔ 🤖 Robotics & IoT Arena\n• Linux / Networking / Security ➔ 🛡️ Cyber Security CTF"
  },
  {
    triggers: ['date', 'time', 'when', 'schedule'],
    response: "📅 TechFest 2026 takes place on December 18-20, 2026 at the JNTUA Autonomous campus, Ananthapuramu. Registrations close 48 hours prior to the opening ceremony."
  },
  {
    triggers: ['prize', 'cash', 'reward', 'certificate'],
    response: "🏆 TechFest 2026 features a total prize pool of ₹1,50,000 across tracks! Every verified participant receives an official Digital Certificate of Participation and tech swag."
  },
  {
    triggers: ['team', 'solo', 'members', 'group'],
    response: "👥 You can participate Solo or in Teams of 2 to 4 members. Select 'Team Leader' or 'Team Member' on the registration form."
  },
  {
    triggers: ['syllabus', 'jntua', 'regulation', 'modules'],
    response: "📚 This portal satisfies JNTUA 25 Regulations Full Stack Development SEC Course (25D51107): Modules I (HTML/CSS/JS/GitHub Pages), II & III (MERN backend), IV (AI Form Analyzer) and V (Python Analytics)."
  }
];

function initAiAssistant() {
  const fabBtn = document.getElementById('aiAssistantFab');
  const chatDrawer = document.getElementById('aiChatDrawer');
  const closeBtn = document.getElementById('closeAiChat');
  const sendBtn = document.getElementById('sendAiMsgBtn');
  const inputField = document.getElementById('aiMsgInput');
  const chatBody = document.getElementById('aiChatMessages');
  const quickChips = document.querySelectorAll('.quick-chip');

  if (fabBtn && chatDrawer) {
    fabBtn.addEventListener('click', () => {
      chatDrawer.classList.toggle('open');
      if (chatDrawer.classList.contains('open') && inputField) {
        inputField.focus();
      }
    });
  }

  if (closeBtn && chatDrawer) {
    closeBtn.addEventListener('click', () => {
      chatDrawer.classList.remove('open');
    });
  }

  const handleSend = () => {
    if (!inputField) return;
    const msg = inputField.value.trim();
    if (!msg) return;

    appendChatMessage(chatBody, msg, 'user');
    inputField.value = '';

    // Assistant response simulation
    setTimeout(() => {
      const botReply = generateAiResponse(msg);
      appendChatMessage(chatBody, botReply, 'bot');
      chatBody.scrollTop = chatBody.scrollHeight;
    }, 450);
  };

  if (sendBtn) sendBtn.addEventListener('click', handleSend);
  if (inputField) {
    inputField.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSend();
    });
  }

  // Quick Prompt Chips
  quickChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const action = chip.getAttribute('data-action');
      if (action === 'autofill') {
        autoFillTestStudent();
        appendChatMessage(chatBody, "✨ Automatically populated test participant data into the Registration Form!", 'bot');
      } else if (action === 'recommend') {
        appendChatMessage(chatBody, "Which track suits my skills?", 'user');
        setTimeout(() => {
          appendChatMessage(chatBody, AI_KNOWLEDGE_BASE[0].response, 'bot');
          chatBody.scrollTop = chatBody.scrollHeight;
        }, 300);
      } else if (action === 'schedule') {
        appendChatMessage(chatBody, "When is TechFest 2026?", 'user');
        setTimeout(() => {
          appendChatMessage(chatBody, AI_KNOWLEDGE_BASE[1].response, 'bot');
          chatBody.scrollTop = chatBody.scrollHeight;
        }, 300);
      }
    });
  });

  // Setup standalone analyzer test if present
  setupStandaloneAnalyzer();
}

function appendChatMessage(container, text, sender) {
  if (!container) return;
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  bubble.innerText = text;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function generateAiResponse(query) {
  const q = query.toLowerCase();

  for (const item of AI_KNOWLEDGE_BASE) {
    if (item.triggers.some(t => q.includes(t))) {
      return item.response;
    }
  }

  return "🤖 I'm your TechFest Assistant! You can ask me about event tracks, registration rules, festival dates, prizes, or click 'Auto-fill Demo Form' to test the portal.";
}

/**
 * Auto-fill test participant for instant lab examination
 */
function autoFillTestStudent() {
  const randomNames = ['Vikram Chandra', 'Ananya Deshmukh', 'Siddharth Roy', 'Divya Balakrishnan', 'Manish Reddy'];
  const colleges = ['JNTUA Autonomous', 'NIT Warangal', 'IIT Tirupati', 'SV University', 'CBIT Hyderabad'];
  const tracks = [
    'AI & Machine Learning Hackathon',
    'Web3 & Full-Stack Sprint',
    'Robotics & IoT Arena',
    'Cyber Security Capture The Flag (CTF)',
    'Cloud & DevOps Challenge'
  ];

  const chosenName = randomNames[Math.floor(Math.random() * randomNames.length)];
  const randNum = Math.floor(100 + Math.random() * 899);
  const email = `${chosenName.toLowerCase().replace(' ', '.')}${randNum}@jntua.edu`;

  const form = document.getElementById('techfestRegForm');
  if (!form) return;

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };

  setVal('regFullName', chosenName);
  setVal('regEmail', email);
  setVal('regPhone', '9' + Math.floor(100000000 + Math.random() * 899999999));
  setVal('regCollege', colleges[Math.floor(Math.random() * colleges.length)]);
  setVal('regRollNo', `23001A0${Math.floor(501 + Math.random() * 80)}`);
  setVal('regDept', 'Computer Science and Engineering');
  setVal('regYear', 'III');
  setVal('regEventTrack', tracks[Math.floor(Math.random() * tracks.length)]);
  setVal('regPassword', 'TechFest@2026!');
  setVal('regConfirmPassword', 'TechFest@2026!');

  const terms = document.getElementById('regTerms');
  if (terms) terms.checked = true;

  // Trigger password meter update
  const pwdInput = document.getElementById('regPassword');
  if (pwdInput) pwdInput.dispatchEvent(new Event('input'));

  // Switch to registration tab
  if (typeof switchPortalTab === 'function') {
    switchPortalTab('tab-registration');
  }

  showToast('Form autofilled with test student data!', 'info');
}

/**
 * Setup Standalone AI Sentiment Analyzer Playground
 */
function setupStandaloneAnalyzer() {
  const testInput = document.getElementById('aiTestInput');
  const testBtn = document.getElementById('aiTestBtn');
  const resultBox = document.getElementById('aiTestResult');

  if (testBtn && testInput && resultBox) {
    testBtn.addEventListener('click', () => {
      const text = testInput.value.trim();
      if (!text) return;

      const sentiment = (typeof analyzeSentiment === 'function') ? analyzeSentiment(text) : { label: 'Neutral', score: 0 };
      resultBox.innerHTML = `
        <div style="margin-top:0.8rem;padding:0.8rem;background:var(--bg-secondary);border-radius:var(--radius-md);border:1px solid var(--border-color)">
          <div style="font-size:0.85rem;font-weight:700">Analysis Result:</div>
          <div style="font-size:1.1rem;margin-top:0.3rem">${sentiment.label} (Polarity Score: ${sentiment.score})</div>
          <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.2rem">Analyzed using rule-based lexical NLP classifier.</div>
        </div>
      `;
    });
  }
}

window.initAiAssistant = initAiAssistant;
window.autoFillTestStudent = autoFillTestStudent;
