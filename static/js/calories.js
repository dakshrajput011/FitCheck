// ================================
//   CALORIE TRACKER — calories.js
//   FitCheck Health Tracker
// ================================

// ---- DATA STORE ----
let meals = {
  breakfast: [],
  lunch: [],
  dinner: [],
  snacks: []
};

const DAILY_GOAL = 2000;
const BURNED     = 350;

// ---- SET TODAY'S DATE ----
function setTodayDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent = 'Today, ' + now.toLocaleDateString('en-IN', options);
}

// ---- SIDEBAR TOGGLE ----
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('active');
}

// ---- ADD FOOD ----
function addFood() {
  const name = document.getElementById('foodName').value.trim();
  const cal  = parseInt(document.getElementById('foodCal').value);
  const qty  = document.getElementById('foodQty').value || '—';
  const meal = document.getElementById('mealType').value;

  if (!name) { alert('Please enter food name!'); return; }
  if (!cal || cal <= 0) { alert('Please enter valid calories!'); return; }

  meals[meal].push({ name, cal, qty });

  // Clear inputs
  document.getElementById('foodName').value = '';
  document.getElementById('foodCal').value  = '';
  document.getElementById('foodQty').value  = '';

  renderMeal(meal);
  updateTotals();
  updateRingChart();
}

// ---- QUICK ADD ----
function quickAdd(name, cal, meal) {
  meals[meal].push({ name, cal, qty: '1 serving' });
  renderMeal(meal);
  updateTotals();
  updateRingChart();
}

// ---- DELETE FOOD ----
function deleteFood(meal, index) {
  meals[meal].splice(index, 1);
  renderMeal(meal);
  updateTotals();
  updateRingChart();
}

// ---- RENDER MEAL LIST ----
function renderMeal(meal) {
  const list  = document.getElementById(`${meal}-list`);
  const total = document.getElementById(`${meal}-total`);
  const items = meals[meal];

  if (items.length === 0) {
    list.innerHTML = '<div class="empty-msg">No items added yet</div>';
    total.textContent = '0 kcal';
    return;
  }

  let totalCal = 0;
  list.innerHTML = '';

  items.forEach((item, i) => {
    totalCal += item.cal;
    const div = document.createElement('div');
    div.className = 'food-item';
    div.innerHTML = `
      <span class="food-name">🍽 ${item.name} <small style="color:#b0bdd4">(${item.qty})</small></span>
      <span class="food-kcal">${item.cal} kcal</span>
      <button class="food-delete" onclick="deleteFood('${meal}', ${i})">
        <i class="fas fa-trash"></i>
      </button>
    `;
    list.appendChild(div);
  });

  total.textContent = `${totalCal} kcal`;
}

// ---- GET TOTAL CONSUMED ----
function getTotalConsumed() {
  return Object.values(meals).flat().reduce((sum, item) => sum + item.cal, 0);
}

// ---- UPDATE SUMMARY TOTALS ----
function updateTotals() {
  const consumed  = getTotalConsumed();
  const remaining = Math.max(0, DAILY_GOAL - consumed + BURNED);

  document.getElementById('consumedVal').textContent  = consumed.toLocaleString();
  document.getElementById('remainingVal').textContent = remaining.toLocaleString();
}

// ---- RING CHART ----
let ringChart = null;

function initRingChart() {
  const ctx = document.getElementById('ringChart').getContext('2d');
  const consumed  = getTotalConsumed();
  const remaining = Math.max(0, DAILY_GOAL - consumed);

  ringChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [consumed, remaining],
        backgroundColor: ['#1a6fff', '#f0f5ff'],
        borderWidth: 0,
        hoverOffset: 4,
      }]
    },
    options: {
      cutout: '75%',
      responsive: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } }
    }
  });
}

function updateRingChart() {
  const consumed  = getTotalConsumed();
  const remaining = Math.max(0, DAILY_GOAL - consumed);
  ringChart.data.datasets[0].data = [consumed, remaining];

  // Change color if over goal
  if (consumed > DAILY_GOAL) {
    ringChart.data.datasets[0].backgroundColor = ['#f87171', '#fff5f5'];
  } else {
    ringChart.data.datasets[0].backgroundColor = ['#1a6fff', '#f0f5ff'];
  }

  ringChart.update();
  updateTotals();
}

// ---- WEEKLY CHART ----
function initWeeklyChart() {
  const ctx = document.getElementById('weeklyChart').getContext('2d');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Calories',
        data: [1800, 2100, 1650, 1900, 2200, 1750, 1240],
        borderColor: '#1a6fff',
        backgroundColor: 'rgba(26,111,255,0.08)',
        borderWidth: 2.5,
        pointBackgroundColor: '#1a6fff',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Goal',
        data: [2000, 2000, 2000, 2000, 2000, 2000, 2000],
        borderColor: '#f97316',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false,
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0d1b4b',
          titleFont: { family: 'Poppins', size: 11 },
          bodyFont:  { family: 'Poppins', size: 11 },
          padding: 8,
          cornerRadius: 8,
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Poppins', size: 10 }, color: '#7a8ba6' }
        },
        y: {
          grid: { color: '#f0f5ff' },
          ticks: { font: { family: 'Poppins', size: 10 }, color: '#7a8ba6' },
          beginAtZero: false,
          min: 1000,
        }
      }
    }
  });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setTodayDate();
  initRingChart();
  initWeeklyChart();

  // Load some sample data
  quickAdd('Oats + Milk', 320, 'breakfast');
  quickAdd('Boiled Egg', 78, 'breakfast');
  quickAdd('Chicken Rice', 520, 'lunch');
  quickAdd('Dal + Roti', 320, 'lunch');
});