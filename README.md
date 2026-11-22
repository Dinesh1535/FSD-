# ⚡ TechFest Registration and Feedback Portal

> **Full Stack Development Using MERN (Skill Enhancement Course - 25D51107)**  
> **Jawaharlal Nehru Technological University Anantapur — College of Engineering (Autonomous), Ananthapuramu**  
> **Department of Computer Science and Engineering**

---

## 📌 1. Project Overview

The **TechFest Registration and Feedback Portal** is an end-to-end, creative, responsive, and data-driven full-stack web application designed for a premier collegiate technical festival (**TechFest 2026**). It fulfills all five modules of the JNTUA Autonomous CSE Full Stack Development curriculum, connecting web foundations, server-side REST APIs, client-side validation, local JSON storage, AI NLP sentiment prediction, and a Python "Form-to-Insight" analytics pipeline.

---

## 🎯 2. Curriculum & Syllabus Mapping (Modules 1 to 5)

| Module / Unit | Syllabus Requirement & Lab Experiments | Portal Implementation |
| :--- | :--- | :--- |
| **Module I** *(Web Foundations)* | 1. Responsive Registration Form using HTML5, CSS3, & JS<br>2. Client-side form validation (email regex, password strength)<br>3. Interactive Survey Form storing data locally (JSON)<br>4. Host on GitHub Pages using Git | `index.html`, `survey.html`, `css/style.css`, `js/validation.js`, `js/survey.js`, Digital Event Pass with dynamic QR code |
| **Module II** *(Backend & DB)* | 1. Contact / Registration Form using Express routes<br>2. Feedback Management System with MongoDB persistence<br>3. CRUD Dashboard (Add, View, Update, Delete) | `backend/server.js`, `backend/models/Registration.js`, `backend/models/Feedback.js` REST endpoints |
| **Module III** *(React / MERN Integration)* | 1. Dynamic data display<br>2. Form submission feedback & modals<br>3. Search & Filter CRUD operations<br>4. Online deployment ready | Real-time Searchable Table, Filter by Track, CSV/JSON Export, Dynamic Modal Badges |
| **Unit IV** *(Artificial Intelligence)* | 1. Implement BFS, DFS, and A* search algorithms<br>2. Form Analyzer App (predicts sentiment & rating)<br>3. Train & test Linear Regression on form data<br>4. AI Chatbot to assist / auto-fill form data | `python_ai_analytics/form_analyzer.py`<br>`python_ai_analytics/linear_regression_model.py`<br>`python_ai_analytics/graph_algorithms.py`<br>`js/ai-assistant.js` |
| **Unit V** *(Python Implementation)* | 1. Analyze form data using Pandas/NumPy<br>2. Campus path traversal visualization<br>3. Data Analytics Dashboard using Streamlit<br>4. **Final Project: Form-to-Insight Pipeline** | `python_ai_analytics/form_to_insight_pipeline.py`<br>`python_ai_analytics/app_streamlit.py`<br>Live HTML5 Canvas Charts |

---

## 🌟 3. Key Features

### 📝 Module I: TechFest Registration Engine
- **Semantic HTML5 & Modern CSS3**: CSS Grid, Flexbox, custom CSS tokens (Variables), and ambient background mesh.
- **Dark & Light Mode Switcher**: Seamless theme toggling with `localStorage` state persistence.
- **Advanced Client-Side Form Validation**:
  - Full Name: Alphabetic check and length constraints.
  - Email: RFC-compliant email regex pattern with duplicate checks.
  - Mobile Number: 10-digit Indian mobile pattern (`^[6-9]\d{9}$`).
  - College & Roll Number verification.
  - Event Track selector (AI & ML, Web3, Robotics, Cyber Security, Cloud, Tech Quiz).
  - Participation Mode (Solo / Team Leader / Team Member) & Accommodation selector.
  - College ID Card upload dropzone simulation with live thumbnail preview.
- **Dynamic 5-Level Password Strength Meter**:
  - Real-time entropy calculation: Too Weak, Weak, Moderate, Good, Strong, Rock Solid!
  - Visual criteria pills checklist: *8+ Chars*, *Uppercase*, *Lowercase*, *Number*, *Special Symbol*.
  - Show / Hide password visibility toggle.
- **Digital TechFest Event Pass Generator**:
  - Automatically generates a unique Participant ID (e.g. `TF26-CSE-1024`).
  - Renders a **Dynamic QR Code** directly on an HTML5 Canvas.
  - Features Print Pass / Save as PDF capability.

### ⭐ Module I: Interactive Survey & Feedback System
- **5-Star Interactive Rating System**: Hover glow animation, click selection, and dynamic descriptive labels.
- **Aspect Ratings**: Dedicated breakdown ratings for Workshops, Logistics, Food, and Mentorship.
- **Net Promoter Score (NPS 1-10)**: Interactive button group calculating promoters vs. detractors.
- **Client-Side Real-Time Sentiment Predictor**: Evaluates comments as you type (Positive, Neutral, or Constructive/Negative).
- **Local JSON Data Persistence**:
  - Saves all responses in `localStorage` in valid JSON format.
  - **Download JSON**: Exports responses to `techfest_survey_data.json`.
  - **Import JSON**: Upload and merge existing feedback data from disk.

### 📊 Module I & V: "Form-to-Insight" Live Dashboard
- **Real-Time KPI Cards**: Total Registrations, Total Reviews, Average Satisfaction, and NPS.
- **Dynamic HTML5 Canvas Charts**:
  - Registrations by Event Track (Bar Chart).
  - Feedback Sentiment Distribution (Donut Chart).
- **Searchable & Filterable Directory**: Instant text search by name, email, roll number, or department, with track dropdown filter.
- **Export to CSV**: Download full participant registration records in `.csv` format.
- **⚡ Populate Demo Data Button**: Instantly loads realistic student records and feedback so evaluators can test immediately.

### 🤖 Unit IV: AI Assistant & Form Analyzer
- Floating AI Assistant with pre-programmed festival rules and dates.
- **Track Advisor**: Suggests ideal tracks based on participant skillset.
- **Autofill Test Student**: 1-click test data population for examiner viva checks.
- **Interactive Sentiment Analyzer Playground**: Test custom feedback text.

---

## 🚀 4. How to Run the Project

### Option A: Direct Browser Preview (Zero Installation)
Simply open `index.html` or `survey.html` in any modern web browser:
```bash
# In Windows PowerShell:
Start-Process index.html
```
Or right-click `index.html` ➔ **Open with** ➔ **Google Chrome** / **Microsoft Edge**.

---

### Option B: Host on GitHub Pages (Module I Lab Exercise 4)
Follow these git commands to deploy your project publicly:
```bash
# 1. Initialize git repository
git init

# 2. Add all project files
git add .

# 3. Create initial commit
git commit -m "Initial commit: TechFest Registration and Feedback Portal"

# 4. Link to your GitHub repository
git remote add origin https://github.com/<your-username>/techfest-portal.git

# 5. Push to main branch
git branch -M main
git push -u origin main
```
**To activate GitHub Pages:**
1. Navigate to your repository on GitHub.
2. Go to **Settings** ➔ **Pages**.
3. Under **Branch**, select `main` and root `/`, then click **Save**.
4. Your site will be live at `https://<your-username>.github.io/techfest-portal/`!

---

### Option C: Run Node.js & MongoDB Backend (Module II & III)
```bash
cd backend
npm install
npm start
```
- API Server runs at: `http://localhost:5000`
- REST Health Check: `http://localhost:5000/api/health`

---

### Option D: Run Python AI & Analytics Scripts (Unit IV & V)
```bash
# 1. AI Form Analyzer (Sentiment & Rating prediction)
python python_ai_analytics/form_analyzer.py

# 2. Linear Regression Model on Form Data
python python_ai_analytics/linear_regression_model.py

# 3. Graph Traversal Algorithms (BFS, DFS, A*)
python python_ai_analytics/graph_algorithms.py

# 4. Form-to-Insight Data Analytics Pipeline
python python_ai_analytics/form_to_insight_pipeline.py

# 5. Interactive Streamlit Dashboard (Optional)
streamlit run python_ai_analytics/app_streamlit.py
```

---

## 📂 5. Directory Structure

```
├── index.html                   # Master Portal (Registration, Survey, Dashboard, AI, Syllabus)
├── survey.html                  # Standalone Survey & Feedback Page (Module 1 Ex 3)
├── style.css                    # Root mirror stylesheet for universal compatibility
├── validation.js                # Root mirror validation engine
├── survey.js                    # Root mirror survey engine
│
├── css/
│   └── style.css                # CSS3 styles (Variables, Grid/Flexbox, Dark/Light, Pass, Charts)
│
├── js/
│   ├── validation.js            # Registration validation & Password strength evaluator
│   ├── survey.js                # Survey rating, local JSON storage, Export/Import
│   ├── analytics.js             # Live KPI metrics, Canvas Bar & Donut charts, Table filters
│   ├── ai-assistant.js          # AI Chatbot, Track Advisor & Sentiment Analyzer playground
│   └── app.js                   # Tab router, Theme manager, Countdown timer & QR Pass generator
│
├── backend/                     # Node.js & Express REST API (Module II & III)
│   ├── server.js                # Express REST Server
│   ├── package.json             # Dependencies
│   └── models/
│       ├── Registration.js      # Mongoose Schema for Participant Registration
│       └── Feedback.js          # Mongoose Schema for Survey Feedback
│
├── python_ai_analytics/         # Python AI & Visualization Suite (Unit IV & V)
│   ├── requirements.txt         # Python dependencies
│   ├── form_analyzer.py         # AI Sentiment & Rating Predictor (Unit IV Lab 2)
│   ├── linear_regression_model.py # Linear Regression Model on Form Data (Unit IV Lab 3)
│   ├── graph_algorithms.py      # BFS, DFS, and A* Campus Pathfinding (Unit IV Lab 1)
│   ├── form_to_insight_pipeline.py # Final Project: Form-to-Insight Pipeline (Unit V Lab 4)
│   └── app_streamlit.py         # Streamlit Interactive Dashboard (Unit V Lab 3)
│
└── README.md                    # Complete Documentation & Lab Mapping
```

---

## 🎓 6. Lab Exam / Viva Preparation Q&A

**Q1: How is client-side form validation different from server-side validation?**  
*Answer:* Client-side validation runs in the browser immediately via JavaScript to give instant visual feedback to the user without sending network requests. Server-side validation (in Express.js) ensures security and data integrity even if client scripts are bypassed.

**Q2: How does the password strength evaluator work?**  
*Answer:* It checks five distinct criteria: minimum length (>=8), lowercase letters (`/[a-z]/`), uppercase letters (`/[A-Z]/`), numerical digits (`/\d/`), and special symbols (`/[^A-Za-z0-9]/`). Each met condition increments the score to drive an animated progress bar and checklist pills.

**Q3: How are survey responses stored and exported as JSON?**  
*Answer:* Submissions are serialized using `JSON.stringify()` and persisted in the browser's `localStorage` under key `techfest_feedbacks_v2`. The download feature converts this into a `Blob` with MIME type `application/json` and triggers a programmatic anchor click.

**Q4: How does the "Form-to-Insight Pipeline" work?**  
*Answer:* User responses submitted via the web form are ingested into MongoDB or JSON storage, processed in Python using Pandas for statistical aggregation, and transformed into graphical insights (charts and KPI metrics) on a visualization dashboard.

---

*Developed for JNTUACEA CSE — Full Stack Development Laboratory Course.*
