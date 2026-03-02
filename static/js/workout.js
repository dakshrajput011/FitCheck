// ================================
//   WORKOUT PLAN — workout.js
//   FitCheck Health Tracker
//   Powered by Claude AI (Anthropic)
// ================================

// ---- TIMER VARS ----
let timerSeconds = 0;
let timerInterval = null;
let timerRunning  = false;

// ---- EXERCISE LIBRARY ----
const exercises = {
  chest: [
    { icon: '🏋️', name: 'Push-Ups',         detail: '3 sets × 15 reps', tags: ['Bodyweight', 'Beginner'] },
    { icon: '🤸', name: 'Bench Press',       detail: '4 sets × 10 reps', tags: ['Gym', 'Strength'] },
    { icon: '💪', name: 'Incline Dumbbell',  detail: '3 sets × 12 reps', tags: ['Dumbbell', 'Upper Chest'] },
    { icon: '🔄', name: 'Cable Flyes',       detail: '3 sets × 15 reps', tags: ['Gym', 'Isolation'] },
    { icon: '🤜', name: 'Dips',              detail: '3 sets × 12 reps', tags: ['Bodyweight', 'Lower Chest'] },
    { icon: '📐', name: 'Decline Push-Ups',  detail: '3 sets × 12 reps', tags: ['Bodyweight', 'Lower Chest'] },
  ],
  back: [
    { icon: '🏊', name: 'Pull-Ups',          detail: '4 sets × 8 reps',  tags: ['Bodyweight', 'Compound'] },
    { icon: '🔙', name: 'Bent Over Row',     detail: '4 sets × 10 reps', tags: ['Barbell', 'Strength'] },
    { icon: '🪝', name: 'Lat Pulldown',      detail: '3 sets × 12 reps', tags: ['Gym', 'Lats'] },
    { icon: '💺', name: 'Seated Cable Row',  detail: '3 sets × 12 reps', tags: ['Gym', 'Mid Back'] },
    { icon: '🤸', name: 'Superman Hold',     detail: '3 sets × 15 reps', tags: ['Bodyweight', 'Lower Back'] },
    { icon: '🏋️', name: 'Deadlift',         detail: '4 sets × 6 reps',  tags: ['Barbell', 'Compound'] },
  ],
  legs: [
    { icon: '🦵', name: 'Squats',            detail: '4 sets × 12 reps', tags: ['Compound', 'Quads'] },
    { icon: '🚶', name: 'Walking Lunges',    detail: '3 sets × 20 reps', tags: ['Bodyweight', 'Glutes'] },
    { icon: '🔄', name: 'Leg Press',         detail: '4 sets × 12 reps', tags: ['Gym', 'Quads'] },
    { icon: '🦶', name: 'Calf Raises',       detail: '4 sets × 20 reps', tags: ['Calves', 'Isolation'] },
    { icon: '🪑', name: 'Wall Sit',          detail: '3 sets × 60 sec',  tags: ['Bodyweight', 'Endurance'] },
    { icon: '🏃', name: 'Jump Squats',       detail: '3 sets × 15 reps', tags: ['HIIT', 'Power'] },
  ],
  cardio: [
    { icon: '🏃', name: 'Running',           detail: '20–30 min',        tags: ['Outdoors', 'Fat Burn'] },
    { icon: '🚴', name: 'Cycling',           detail: '30–45 min',        tags: ['Low Impact', 'Endurance'] },
    { icon: '⛹️', name: 'Jump Rope',        detail: '3 × 5 min rounds', tags: ['HIIT', 'Coordination'] },
    { icon: '🏊', name: 'Swimming',          detail: '30 min laps',      tags: ['Full Body', 'Low Impact'] },
    { icon: '⚡', name: 'Burpees',           detail: '4 sets × 15 reps', tags: ['HIIT', 'Full Body'] },
    { icon: '🚶', name: 'Brisk Walking',     detail: '40–60 min',        tags: ['Beginner', 'Fat Burn'] },
  ],
  core: [
    { icon: '🧘', name: 'Plank',             detail: '3 sets × 60 sec',  tags: ['Core', 'Stability'] },
    { icon: '🔄', name: 'Bicycle Crunches',  detail: '3 sets × 20 reps', tags: ['Abs', 'Obliques'] },
    { icon: '🦵', name: 'Leg Raises',        detail: '3 sets × 15 reps', tags: ['Lower Abs'] },
    { icon: '⭕', name: 'Russian Twists',    detail: '3 sets × 20 reps', tags: ['Obliques', 'Core'] },
    { icon: '🏋️', name: 'Mountain Climbers', detail: '3 sets × 30 reps', tags: ['HIIT', 'Cardio Core'] },
    { icon: '🔃', name: 'Dead Bug',          detail: '3 sets × 12 reps', tags: ['Core', 'Stability'] },
  ]
};

// ---- SET DATE ----
function setTodayDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent =
    'Today, ' + now.toLocaleDateString('en-IN', options);
}

// ---- SIDEBAR ----
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('active');
}

// ================================
//   GENERATE WORKOUT PLAN (AI)
// ================================
async function generateWorkoutPlan() {
  const goal     = document.getElementById('workoutGoal').value;
  const level    = document.getElementById('fitnessLevel').value;
  const days     = document.getElementById('workoutDays').value;
  const duration = document.getElementById('workoutDuration').value;
  const equip    = document.getElementById('equipment').value;
  const age      = document.getElementById('workoutAge').value || '25';
  const injuries = document.getElementById('injuries').value || 'none';
  const style    = document.getElementById('workoutStyle').value;

  // Show loading
  document.getElementById('resultArea').style.display      = 'block';
  document.getElementById('loadingCard').style.display     = 'flex';
  document.getElementById('workoutOutputCard').style.display = 'none';

  // Disable button
  const btn = document.getElementById('generateBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';

  const prompt = `
You are a certified personal trainer and fitness coach. Create a detailed ${days}-day workout plan for this person:

- Age: ${age} years
- Goal: ${goal}
- Fitness Level: ${level}
- Session Duration: ${duration}
- Equipment: ${equip}
- Preferred Style: ${style}
- Injuries/Limitations: ${injuries}

Provide a complete week plan with:
1. A brief overview of the plan and weekly structure
2. For each workout day: day name, focus area, warm-up, main exercises (with sets, reps, rest time), cool-down
3. Rest days with active recovery suggestions
4. Key tips for achieving the goal
5. Estimated calories burned per session

Format clearly with day headers, exercise details. Be specific and practical. Include Indian-friendly exercises when possible.
`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // NOTE: Add API key via Flask backend in production!
        // 'x-api-key': 'YOUR_API_KEY_HERE',
        // 'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    document.getElementById('loadingCard').style.display = 'none';

    if (data.content && data.content[0]) {
      renderAIPlan(data.content[0].text, goal, level, days);
    } else {
      renderDemoPlan(goal, level, days, duration, equip);
    }
  } catch (err) {
    document.getElementById('loadingCard').style.display = 'none';
    renderDemoPlan(goal, level, days, duration, equip);
  }

  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-robot"></i> Generate My AI Workout Plan';
}

// ---- RENDER AI PLAN ----
function renderAIPlan(text, goal, level, days) {
  document.getElementById('workoutOutputCard').style.display = 'block';
  document.getElementById('planSubtitle').textContent =
    `${days}-day plan for ${goal} • ${level} level`;

  let html = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^### (.*$)/gm, '<h3 style="color:#f97316;font-size:0.95rem;margin:14px 0 8px">$1</h3>')
    .replace(/^## (.*$)/gm,  '<h2 style="color:#0d1b4b;font-size:1rem;margin:18px 0 10px;border-bottom:2px solid #f0f5ff;padding-bottom:6px">$1</h2>')
    .replace(/^- (.*$)/gm,   '<li style="padding:4px 0;font-size:0.83rem">$1</li>')
    .replace(/\n\n/g, '<br/><br/>');

  document.getElementById('workoutPlanContent').innerHTML = html;
  document.getElementById('workoutOutputCard').scrollIntoView({ behavior: 'smooth' });
}

// ---- DEMO PLAN ----
function renderDemoPlan(goal, level, days, duration, equip) {
  document.getElementById('workoutOutputCard').style.display = 'block';
  document.getElementById('planSubtitle').textContent =
    `Demo ${days}-day plan • ${level} level • ${duration}`;

  const isGym     = equip.includes('gym');
  const isBeginner = level === 'beginner';

  const weekPlan = [
    {
      day: 'Day 1 — Monday',
      focus: '💪 Chest & Triceps',
      color: '#fff3e0',
      exercises: [
        { name: isBeginner ? 'Push-Ups' : 'Bench Press',    detail: isBeginner ? '3×12' : '4×10', kcal: 80  },
        { name: 'Incline Push-Ups',                          detail: '3×15',                         kcal: 60  },
        { name: isGym ? 'Cable Flyes' : 'Dumbbell Flyes',   detail: '3×12',                         kcal: 70  },
        { name: 'Tricep Dips',                               detail: '3×12',                         kcal: 55  },
        { name: 'Skull Crushers',                            detail: '3×10',                         kcal: 50  },
      ]
    },
    {
      day: 'Day 2 — Tuesday',
      focus: '🦵 Legs & Glutes',
      color: '#f0fff4',
      exercises: [
        { name: 'Squats',         detail: '4×12', kcal: 120 },
        { name: 'Lunges',         detail: '3×20', kcal: 90  },
        { name: 'Leg Press',      detail: '4×12', kcal: 100 },
        { name: 'Calf Raises',    detail: '4×20', kcal: 50  },
        { name: 'Glute Bridges',  detail: '3×15', kcal: 60  },
      ]
    },
    {
      day: 'Day 3 — Wednesday',
      focus: '🏃 Cardio & Core',
      color: '#e8f5ff',
      exercises: [
        { name: '20 min Brisk Walk / Run', detail: '1 round', kcal: 180 },
        { name: 'Plank',                   detail: '3×60s',   kcal: 40  },
        { name: 'Bicycle Crunches',        detail: '3×20',    kcal: 50  },
        { name: 'Leg Raises',              detail: '3×15',    kcal: 45  },
        { name: 'Mountain Climbers',       detail: '3×30',    kcal: 80  },
      ]
    },
    {
      day: 'Day 4 — Thursday',
      focus: '🔙 Back & Biceps',
      color: '#faf5ff',
      exercises: [
        { name: isBeginner ? 'Assisted Pull-Ups' : 'Pull-Ups', detail: '4×8',  kcal: 90  },
        { name: 'Bent Over Rows',  detail: '4×10', kcal: 100 },
        { name: 'Lat Pulldown',    detail: '3×12', kcal: 80  },
        { name: 'Bicep Curls',     detail: '3×12', kcal: 55  },
        { name: 'Hammer Curls',    detail: '3×12', kcal: 50  },
      ]
    },
  ];

  let totalKcal = 0;
  let html = `
    <div style="background:linear-gradient(135deg,#fff8f0,#fff);border-radius:12px;padding:14px 18px;margin-bottom:18px;border:1px solid #fed7aa;">
      <strong style="color:#f97316">🏋️ Plan Overview:</strong>
      ${days} days/week • ${duration} per session • ${level} level
      <br/><strong style="color:#f97316">🎯 Goal: ${goal}</strong>
    </div>
  `;

  weekPlan.slice(0, parseInt(days)).forEach(day => {
    const dayCal = day.exercises.reduce((s, e) => s + e.kcal, 0);
    totalKcal += dayCal;
    html += `
      <div class="workout-day-card" style="border-left:4px solid #f97316">
        <div class="workout-day-title">
          ${day.day}
          <span style="font-size:0.82rem;font-weight:500;color:#7a8ba6">${day.focus}</span>
          <span style="margin-left:auto;font-size:0.76rem;color:#f97316;font-weight:600">~${dayCal} kcal</span>
        </div>
        <div style="font-size:0.75rem;color:#7a8ba6;margin-bottom:10px">⏱ Warm up: 5 min light jog / jumping jacks</div>
    `;
    day.exercises.forEach((ex, i) => {
      html += `
        <div class="exercise-row">
          <div class="ex-check" id="ex-${day.day}-${i}" onclick="toggleExercise('ex-${day.day}-${i}', this)">
            <i class="fas fa-check" style="font-size:0.7rem;display:none"></i>
          </div>
          <span class="ex-name" id="exname-${day.day}-${i}">${ex.name}</span>
          <span class="ex-badge">${ex.detail}</span>
          <span class="ex-kcal">${ex.kcal} kcal</span>
        </div>
      `;
    });
    html += `<div style="font-size:0.75rem;color:#7a8ba6;margin-top:10px">🧘 Cool down: 5 min stretching</div></div>`;
  });

  html += `
    <div class="workout-summary">
      <div class="ws-box"><div class="ws-val">${days}</div><div class="ws-label">Days/Week</div></div>
      <div class="ws-box"><div class="ws-val">${duration.split(' ')[0]}</div><div class="ws-label">Min/Session</div></div>
      <div class="ws-box"><div class="ws-val">~${Math.round(totalKcal/parseInt(days))}</div><div class="ws-label">kcal/Session</div></div>
      <div class="ws-box"><div class="ws-val">${totalKcal}</div><div class="ws-label">kcal/Week</div></div>
    </div>
    <div style="margin-top:14px;background:#f0fff4;border-radius:12px;padding:14px 18px;border:1px solid #86efac;">
      <strong style="color:#16a34a">💡 Pro Tips:</strong>
      <ul style="margin-top:8px;padding-left:16px;font-size:0.82rem;color:#374151">
        <li>Always warm up for 5–10 min before exercising</li>
        <li>Rest 60–90 seconds between sets</li>
        <li>Drink water throughout your workout</li>
      </ul>
    </div>
    <div style="margin-top:12px;background:#fff8e1;border-radius:12px;padding:12px 16px;border:1px solid #fde68a;font-size:0.78rem;color:#92400e;">
      ⚠️ <strong>Note:</strong> Connect Flask backend with Anthropic API key to get fully AI-generated plans. This is a demo plan.
    </div>
  `;

  document.getElementById('workoutPlanContent').innerHTML = html;
  document.getElementById('workoutOutputCard').scrollIntoView({ behavior: 'smooth' });
}

// ---- TOGGLE EXERCISE DONE ----
function toggleExercise(checkId, el) {
  el.classList.toggle('checked');
  const icon = el.querySelector('i');
  icon.style.display = el.classList.contains('checked') ? 'block' : 'none';
  const nameEl = document.getElementById('exname-' + checkId.replace('ex-', ''));
  if (nameEl) nameEl.classList.toggle('done', el.classList.contains('checked'));
}

// ================================
//   TIMER
// ================================
function updateTimerDisplay() {
  const mins = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
  const secs = String(timerSeconds % 60).padStart(2, '0');
  document.getElementById('timerDisplay').textContent = `${mins}:${secs}`;
}

function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  timerInterval = setInterval(() => {
    timerSeconds++;
    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
}

function resetTimer() {
  clearInterval(timerInterval);
  timerRunning  = false;
  timerSeconds  = 0;
  updateTimerDisplay();
}

// ================================
//   EXERCISE LIBRARY
// ================================
function showCategory(cat, btn) {
  document.querySelectorAll('.cat-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const grid = document.getElementById('exerciseGrid');
  const list = exercises[cat];
  grid.innerHTML = '';

  list.forEach(ex => {
    const div = document.createElement('div');
    div.className = 'ex-card';
    div.innerHTML = `
      <div class="ex-card-icon">${ex.icon}</div>
      <div class="ex-card-name">${ex.name}</div>
      <div class="ex-card-detail">${ex.detail}</div>
      <div class="ex-card-tags">
        ${ex.tags.map(t => `<span class="ex-tag">${t}</span>`).join('')}
      </div>
    `;
    grid.appendChild(div);
  });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setTodayDate();
  showCategory('chest', document.querySelector('.cat-tab'));
});