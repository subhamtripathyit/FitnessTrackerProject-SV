/* ============================================
   FITTRACK — Main JavaScript
   ============================================ */

// ---- Navbar Scroll Effect ----
const navbar = document.getElementById('navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// ---- Mobile Hamburger ----
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  // close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });
}

// ---- Animated Counter ----
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  if (!target) return;
  const duration = 1800;
  const start = performance.now();
  const startVal = 0;

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(startVal + (target - startVal) * eased);
    el.textContent = current.toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// Observe counters
const counterEls = document.querySelectorAll('[data-target]');
if (counterEls.length) {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(e.target);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });
  counterEls.forEach(el => obs.observe(el));
}

// ---- Progress Bar Animation ----
const progressBars = document.querySelectorAll('.progress-bar-fill[data-width]');
if (progressBars.length) {
  const barObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.width;
        barObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  progressBars.forEach(b => barObs.observe(b));
}

// ---- Weekly Progress Grid ----
const weeklyGrid = document.getElementById('weeklyGrid');
if (weeklyGrid) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const actives = [true, false, true, true, true, false, true];
  const cals = [320, 0, 410, 280, 510, 0, 620];
  const maxCal = Math.max(...cals);

  days.forEach((d, i) => {
    const barH = cals[i] ? Math.round((cals[i] / maxCal) * 48) : 4;
    const card = document.createElement('div');
    card.className = `day-card${actives[i] ? ' active' : ''}`;
    card.innerHTML = `
      <div class="day-name">${d}</div>
      <div class="day-bar-wrap">
        <div class="day-bar" style="height:${barH}px"></div>
      </div>
      <div class="day-cal">${cals[i] ? cals[i] + ' cal' : '—'}</div>
    `;
    weeklyGrid.appendChild(card);
  });
}

// ---- Motivational Quotes ----
const quotes = [
  { text: "The pain you feel today will be the strength you feel tomorrow.", author: "Arnold Schwarzenegger" },
  { text: "Don't count the days. Make the days count.", author: "Muhammad Ali" },
  { text: "Success is usually the culmination of controlling failure.", author: "Sylvester Stallone" },
  { text: "The last three or four reps is what makes the muscle grow.", author: "Arnold Schwarzenegger" },
  { text: "If it doesn't challenge you, it doesn't change you.", author: "Fred DeVito" },
  { text: "Wake up. Work out. Look hot. Kick ass.", author: "FitTrack Creed" },
  { text: "Your body can stand almost anything. It's your mind you have to convince.", author: "Unknown" },
  { text: "Strength does not come from the physical capacity. It comes from indomitable will.", author: "Mahatma Gandhi" },
  { text: "You don't have to be extreme, just consistent.", author: "Unknown" },
  { text: "The only bad workout is the one that didn't happen.", author: "Unknown" }
];

const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const quoteDots = document.getElementById('quoteDots');

if (quoteText && quoteAuthor && quoteDots) {
  let currentQuote = 0;

  function renderDots() {
    quoteDots.innerHTML = quotes.map((_, i) =>
      `<div class="quote-dot${i === currentQuote ? ' active' : ''}" onclick="goToQuote(${i})"></div>`
    ).join('');
  }

  function showQuote(index) {
    quoteText.style.opacity = '0';
    quoteAuthor.style.opacity = '0';
    setTimeout(() => {
      quoteText.textContent = quotes[index].text;
      quoteAuthor.textContent = '— ' + quotes[index].author;
      quoteText.style.opacity = '1';
      quoteAuthor.style.opacity = '1';
      renderDots();
    }, 400);
  }

  window.goToQuote = function(i) {
    currentQuote = i;
    showQuote(i);
  };

  showQuote(0);
  setInterval(() => {
    currentQuote = (currentQuote + 1) % quotes.length;
    showQuote(currentQuote);
  }, 5000);
}

// ---- WORKOUT LOGGING (localStorage) ----
const STORAGE_KEY = 'fittrack_workouts';

function getWorkouts() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function saveWorkouts(workouts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workouts));
}

function addWorkout() {
  const name = document.getElementById('exerciseName')?.value.trim();
  const sets = document.getElementById('sets')?.value;
  const reps = document.getElementById('reps')?.value;
  const weight = document.getElementById('weight')?.value;
  const category = document.getElementById('category')?.value || 'General';
  const notes = document.getElementById('notes')?.value.trim() || '';

  if (!name || !sets || !reps || !weight) {
    showToast('⚠️ Please fill in all required fields', 'warning');
    return;
  }

  const workout = {
    id: Date.now(),
    name,
    sets: parseInt(sets),
    reps: parseInt(reps),
    weight: parseFloat(weight),
    category,
    notes,
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  };

  const workouts = getWorkouts();
  workouts.push(workout);
  saveWorkouts(workouts);

  // Clear form
  ['exerciseName', 'sets', 'reps', 'weight', 'notes'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });

  renderTodaysWorkouts();
  renderAllHistory();
  showToast('✅ Workout logged! Keep crushing it! 🔥');
}

function deleteWorkout(id) {
  const workouts = getWorkouts().filter(w => w.id !== id);
  saveWorkouts(workouts);
  renderTodaysWorkouts();
  renderAllHistory();
  showToast('🗑️ Workout removed');
}

function clearAll() {
  if (confirm('Clear all workouts? This cannot be undone.')) {
    saveWorkouts([]);
    renderTodaysWorkouts();
    renderAllHistory();
    showToast('🗑️ All workouts cleared');
  }
}

function getExerciseIcon(category) {
  const icons = {
    Chest: '💪', Back: '🔙', Legs: '🦵', Shoulders: '🏆',
    Arms: '💪', Core: '⚡', Cardio: '🏃', General: '🏋️'
  };
  return icons[category] || '🏋️';
}

function renderWorkoutItem(w, showDelete = true) {
  return `
    <div class="history-item" id="workout-${w.id}">
      <div class="history-item-left">
        <div class="history-item-icon">${getExerciseIcon(w.category)}</div>
        <div>
          <div class="history-item-name">${w.name}</div>
          <div class="history-item-meta">${w.category} · ${w.date} · ${w.time}${w.notes ? ' · ' + w.notes : ''}</div>
        </div>
      </div>
      <div class="history-item-right">
        <div class="history-item-stat"><div class="val">${w.sets}</div><div class="key">Sets</div></div>
        <div class="history-item-stat"><div class="val">${w.reps}</div><div class="key">Reps</div></div>
        <div class="history-item-stat"><div class="val">${w.weight}kg</div><div class="key">Weight</div></div>
        ${showDelete ? `<button class="btn btn-danger" onclick="deleteWorkout(${w.id})">🗑️</button>` : ''}
      </div>
    </div>`;
}

function renderTodaysWorkouts() {
  const container = document.getElementById('workoutHistory');
  if (!container) return;

  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const todaysWorkouts = getWorkouts().filter(w => w.date === today).reverse();

  if (todaysWorkouts.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="icon">🏋️</div><p>No workouts yet today.<br>Add your first exercise!</p></div>`;
  } else {
    container.innerHTML = todaysWorkouts.map(w => renderWorkoutItem(w)).join('');
  }
}

function renderAllHistory() {
  const container = document.getElementById('allHistory');
  if (!container) return;

  const all = getWorkouts().slice().reverse();
  if (all.length === 0) {
    container.innerHTML = `<div class="empty-state"><div class="icon">📅</div><p>Your history will appear here.<br>Start logging workouts above!</p></div>`;
  } else {
    container.innerHTML = all.map(w => renderWorkoutItem(w)).join('');
  }
}

// Init workout page
renderTodaysWorkouts();
renderAllHistory();

// ---- Toast Notification ----
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.style.background = type === 'warning' ? 'rgba(245,160,0,0.15)' : 'rgba(0,245,160,0.1)';
  toast.style.borderColor = type === 'warning' ? 'rgba(245,160,0,0.4)' : 'rgba(0,245,160,0.4)';
  toast.style.color = type === 'warning' ? '#f5a000' : 'var(--accent)';
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---- Expose globals ----
window.addWorkout = addWorkout;
window.deleteWorkout = deleteWorkout;
window.clearAll = clearAll;
window.showToast = showToast;