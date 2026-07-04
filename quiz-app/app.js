// --- STATE & CONFIGURATION ---
let currentScreen = 'welcome-screen';
let quizConfig = {
  category: 'mixed',
  difficulty: 'all',
  length: 10
};

let currentQuiz = {
  questions: [],
  currentIndex: 0,
  score: 0,
  answersRecord: [], // Tracks user choices
  timerInterval: null,
  timeLeft: 20,
  startTime: null,
  totalTimeSpent: 0
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  initPWA();
  initWelcomeScreen();
  initQuizControls();
  initResultsScreen();
  initReviewScreen();
  loadHighScore();
});

// --- PWA SETUP & OFFLINE DETECTION ---
function initPWA() {
  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then((reg) => console.log('Service Worker registered successfully with scope:', reg.scope))
        .catch((err) => console.error('Service Worker registration failed:', err));
    });
  }

  // Network Status Monitor
  const statusBadge = document.getElementById('connection-status');
  
  function updateOnlineStatus() {
    if (navigator.onLine) {
      statusBadge.textContent = 'Online';
      statusBadge.classList.remove('offline');
    } else {
      statusBadge.textContent = 'Offline';
      statusBadge.classList.add('offline');
    }
  }

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus(); // Initial check
}

// --- NAVIGATION (VIEW TRANSITIONS) ---
function navigateToScreen(targetScreenId, direction = 'forward') {
  const screens = document.querySelectorAll('.screen');
  const targetScreen = document.getElementById(targetScreenId);
  
  const updateDOM = () => {
    screens.forEach(s => s.classList.remove('active'));
    targetScreen.classList.add('active');
    currentScreen = targetScreenId;
  };

  // Check if browser supports View Transitions
  if (!document.startViewTransition) {
    updateDOM();
    return;
  }

  document.startViewTransition({
    update: updateDOM,
    types: [direction]
  });
}

// --- WELCOME SCREEN CONTROLS ---
function initWelcomeScreen() {
  // Category Selection
  setupSelectorGroup('category-selector', (val) => {
    quizConfig.category = val;
  });

  // Difficulty Selection
  setupSelectorGroup('difficulty-selector', (val) => {
    quizConfig.difficulty = val;
  });

  // Quiz Length Selection
  setupSelectorGroup('length-selector', (val) => {
    quizConfig.length = parseInt(val, 10);
  });

  // Start Button
  document.getElementById('start-btn').addEventListener('click', () => {
    startNewQuiz();
  });
}

function setupSelectorGroup(parentId, callback) {
  const container = document.getElementById(parentId);
  const buttons = container.querySelectorAll('.sel-btn');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      callback(btn.dataset.value);
    });
  });
}

function loadHighScore() {
  const score = localStorage.getItem('quiz_high_score') || 0;
  document.getElementById('high-score-display').textContent = `${score} pts`;
}

// --- QUIZ ENGINE ---
function startNewQuiz() {
  // 1. Filter Questions
  let filtered = QUIZ_QUESTIONS;
  
  if (quizConfig.category !== 'mixed') {
    filtered = filtered.filter(q => q.category === quizConfig.category);
  }
  
  if (quizConfig.difficulty !== 'all') {
    filtered = filtered.filter(q => q.difficulty === quizConfig.difficulty);
  }

  // Fallback check if filter results in 0 questions (shouldn't happen with our rich pool)
  if (filtered.length === 0) {
    alert("No questions found with matching filters! Resetting to all categories.");
    filtered = QUIZ_QUESTIONS;
  }

  // 2. Shuffle Questions
  const shuffled = shuffleArray([...filtered]);

  // 3. Take Quiz Length
  const finalQuestions = shuffled.slice(0, Math.min(quizConfig.length, shuffled.length));

  // 4. Initialize Quiz State
  currentQuiz.questions = finalQuestions;
  currentQuiz.currentIndex = 0;
  currentQuiz.score = 0;
  currentQuiz.answersRecord = [];
  currentQuiz.startTime = Date.now();

  // 5. Navigate & Load
  navigateToScreen('quiz-screen', 'forward');
  loadQuestion();
}

function loadQuestion() {
  // Clear any active timers
  clearInterval(currentQuiz.timerInterval);
  
  const hudTimer = document.getElementById('timer-hud-container');
  hudTimer.classList.remove('warning');

  const question = currentQuiz.questions[currentQuiz.currentIndex];
  
  // Update HUD
  document.getElementById('question-index-hud').textContent = `${currentQuiz.currentIndex + 1}/${currentQuiz.questions.length}`;
  document.getElementById('score-hud').textContent = currentQuiz.score;
  
  const progressPercent = ((currentQuiz.currentIndex) / currentQuiz.questions.length) * 100;
  document.getElementById('progress-bar').style.width = `${progressPercent}%`;

  // Question Text
  document.getElementById('question-text').textContent = question.question;

  // Code Block
  const codeBlock = document.getElementById('question-code-block');
  if (question.code) {
    codeBlock.querySelector('code').textContent = question.code;
    codeBlock.style.display = 'block';
  } else {
    codeBlock.style.display = 'none';
  }

  // Render Options
  const optionsContainer = document.getElementById('options-container');
  optionsContainer.innerHTML = '';

  question.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerHTML = `
      <span>${optText}</span>
      <span class="option-indicator">${String.fromCharCode(65 + idx)}</span>
    `;
    
    btn.addEventListener('click', () => {
      evaluateAnswer(idx);
    });

    optionsContainer.appendChild(btn);
  });

  // Start Timer based on difficulty
  let seconds = 20; // default medium
  if (question.difficulty === 'easy') seconds = 15;
  if (question.difficulty === 'hard') seconds = 30;
  
  currentQuiz.timeLeft = seconds;
  updateTimerUI();

  currentQuiz.timerInterval = setInterval(() => {
    currentQuiz.timeLeft--;
    updateTimerUI();

    if (currentQuiz.timeLeft <= 5) {
      hudTimer.classList.add('warning');
    }

    if (currentQuiz.timeLeft <= 0) {
      clearInterval(currentQuiz.timerInterval);
      handleTimeOut();
    }
  }, 1000);
}

function updateTimerUI() {
  document.getElementById('timer-hud').textContent = `${currentQuiz.timeLeft}s`;
}

function evaluateAnswer(selectedIndex) {
  clearInterval(currentQuiz.timerInterval);
  
  const question = currentQuiz.questions[currentQuiz.currentIndex];
  const isCorrect = (selectedIndex === question.answer);
  const optionButtons = document.querySelectorAll('.option-btn');

  // Disable all option clicks
  optionButtons.forEach(btn => btn.disabled = true);

  // Record Answer
  currentQuiz.answersRecord.push({
    question: question,
    selectedIndex: selectedIndex,
    correctIndex: question.answer,
    isCorrect: isCorrect,
    skipped: false
  });

  // Apply Feedback Classes
  if (isCorrect) {
    optionButtons[selectedIndex].classList.add('correct');
    // Calculate Score with Speed Bonus: correct = 10 pts + extra speed points
    const speedBonus = Math.max(0, Math.ceil(currentQuiz.timeLeft * 0.5));
    currentQuiz.score += 10 + speedBonus;
  } else {
    optionButtons[selectedIndex].classList.add('incorrect');
    optionButtons[question.answer].classList.add('correct');
    
    // Trigger Card Shake
    const cardContainer = document.getElementById('quiz-card-container');
    cardContainer.classList.add('shake');
    setTimeout(() => {
      cardContainer.classList.remove('shake');
    }, 400);
  }

  // Update Score HUD live
  document.getElementById('score-hud').textContent = currentQuiz.score;

  // Auto-advance after 1.8 seconds delay
  setTimeout(() => {
    advanceQuiz();
  }, 1800);
}

function handleTimeOut() {
  const question = currentQuiz.questions[currentQuiz.currentIndex];
  const optionButtons = document.querySelectorAll('.option-btn');

  // Disable all
  optionButtons.forEach(btn => btn.disabled = true);

  // Mark correct option
  optionButtons[question.answer].classList.add('correct');

  // Record Answer as skipped/incorrect due to timeout
  currentQuiz.answersRecord.push({
    question: question,
    selectedIndex: -1,
    correctIndex: question.answer,
    isCorrect: false,
    skipped: true
  });

  // Trigger Card Shake
  const cardContainer = document.getElementById('quiz-card-container');
  cardContainer.classList.add('shake');
  setTimeout(() => {
    cardContainer.classList.remove('shake');
  }, 400);

  // Auto-advance after 1.8 seconds delay
  setTimeout(() => {
    advanceQuiz();
  }, 1800);
}

function skipQuestion() {
  clearInterval(currentQuiz.timerInterval);
  
  const question = currentQuiz.questions[currentQuiz.currentIndex];

  // Record Answer as skipped
  currentQuiz.answersRecord.push({
    question: question,
    selectedIndex: -1,
    correctIndex: question.answer,
    isCorrect: false,
    skipped: true
  });

  // Advance immediately without delay
  advanceQuiz();
}

function advanceQuiz() {
  currentQuiz.currentIndex++;
  
  if (currentQuiz.currentIndex < currentQuiz.questions.length) {
    loadQuestion();
  } else {
    showResults();
  }
}

// --- RESULTS DISPLAY ---
function showResults() {
  currentQuiz.totalTimeSpent = Math.round((Date.now() - currentQuiz.startTime) / 1000);

  const totalQuestions = currentQuiz.questions.length;
  const correctCount = currentQuiz.answersRecord.filter(rec => rec.isCorrect).length;
  const skippedCount = currentQuiz.answersRecord.filter(rec => rec.skipped).length;
  
  // Percentage & Score Calculation
  const percent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  
  document.getElementById('results-percentage').textContent = `${percent}%`;
  document.getElementById('results-score-pts').textContent = `${currentQuiz.score} pts`;

  // Update Stats Box
  document.getElementById('stat-correct').textContent = correctCount;
  document.getElementById('stat-skipped').textContent = skippedCount;
  document.getElementById('stat-accuracy').textContent = `${percent}%`;
  document.getElementById('stat-time').textContent = formatTime(currentQuiz.totalTimeSpent);

  // Verdict text
  let verdict = "Apprentice Developer";
  if (percent >= 90) {
    verdict = "JS & HTML Architect! 👑";
  } else if (percent >= 75) {
    verdict = "Senior Web Developer! 🚀";
  } else if (percent >= 50) {
    verdict = "Junior Developer! 👍";
  }
  document.getElementById('results-verdict').textContent = verdict;

  // Check High Score
  const currentHighScore = parseInt(localStorage.getItem('quiz_high_score') || 0, 10);
  if (currentQuiz.score > currentHighScore) {
    localStorage.setItem('quiz_high_score', currentQuiz.score);
    loadHighScore();
    document.getElementById('results-verdict').innerHTML = `🏆 NEW HIGH SCORE! 🏆<br>${verdict}`;
  }

  // Update Progress Bar to 100% on final HUD
  document.getElementById('progress-bar').style.width = '100%';

  navigateToScreen('results-screen', 'forward');
}

// --- REVIEW DISPLAY ---
function populateReviewList() {
  const container = document.getElementById('review-list-container');
  container.innerHTML = '';

  currentQuiz.answersRecord.forEach((rec, idx) => {
    const item = document.createElement('div');
    const correctnessClass = rec.isCorrect ? 'correct-item' : 'incorrect-item';
    item.className = `review-item ${correctnessClass}`;

    let codeHTML = '';
    if (rec.question.code) {
      codeHTML = `<pre class="code-block"><code>${escapeHTML(rec.question.code)}</code></pre>`;
    }

    let answersHTML = '';
    rec.question.options.forEach((optText, optIdx) => {
      let pillClass = '';
      let statusIndicator = '';

      if (optIdx === rec.correctIndex) {
        pillClass = 'is-correct';
        statusIndicator = '✓ (Correct)';
      } else if (optIdx === rec.selectedIndex) {
        pillClass = 'user-incorrect';
        statusIndicator = '✗ (Your Choice)';
      }

      answersHTML += `
        <div class="review-answer-pill ${pillClass}">
          <span>${String.fromCharCode(65 + optIdx)}. ${optText}</span>
          ${statusIndicator ? `<strong style="margin-left:auto; font-size:0.75rem;">${statusIndicator}</strong>` : ''}
        </div>
      `;
    });

    item.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
        <span style="font-size:0.75rem; text-transform:uppercase; font-weight:700; color:var(--primary)">Q. ${idx + 1}</span>
        <span style="font-size:0.75rem; text-transform:uppercase; color:var(--text-muted)">${rec.question.category} | ${rec.question.difficulty}</span>
      </div>
      <div class="review-question">${rec.question.question}</div>
      ${codeHTML}
      <div class="review-answers-grid">
        ${answersHTML}
      </div>
      <div class="explanation-box">
        <div class="explanation-title">Explanation</div>
        <div>${rec.question.explanation}</div>
      </div>
    `;

    container.appendChild(item);
  });
}

// --- EVENT CONTROLS ---
function initQuizControls() {
  // Skip button
  document.getElementById('skip-btn').addEventListener('click', skipQuestion);

  // Quit modal triggers
  const quitModal = document.getElementById('quit-modal');
  
  document.getElementById('quit-btn').addEventListener('click', () => {
    quitModal.showModal();
  });

  document.getElementById('cancel-quit-btn').addEventListener('click', () => {
    quitModal.close();
  });

  document.getElementById('confirm-quit-btn').addEventListener('click', () => {
    quitModal.close();
    clearInterval(currentQuiz.timerInterval);
    navigateToScreen('welcome-screen', 'backward');
  });
}

function initResultsScreen() {
  document.getElementById('restart-btn').addEventListener('click', () => {
    startNewQuiz();
  });

  document.getElementById('menu-btn').addEventListener('click', () => {
    navigateToScreen('welcome-screen', 'backward');
  });

  document.getElementById('view-review-btn').addEventListener('click', () => {
    populateReviewList();
    navigateToScreen('review-screen', 'forward');
  });
}

function initReviewScreen() {
  document.getElementById('back-to-results-btn').addEventListener('click', () => {
    navigateToScreen('results-screen', 'backward');
  });

  document.getElementById('review-done-btn').addEventListener('click', () => {
    navigateToScreen('welcome-screen', 'backward');
  });
}

// --- HELPERS ---
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function formatTime(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
