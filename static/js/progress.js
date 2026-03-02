// ================================
//   PROGRESS TRACKER — progress.js
//   FitCheck Health Tracker
// ================================

let currentPeriod = 'week';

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

// ---- PERIOD TOGGLE ----
function setPeriod(period, btn) {
  currentPeriod = period;
  document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateCharts(period);
}

// ================================
//   GOAL RINGS
// ================================
function drawRing(canvasId, pct, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [pct, 100 - pct],
        backgroundColor: [color, '#f0f5ff'],
        borderWidth: 0,
      }]
    },
    options: {
      cutout: '72%',
      responsive: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: { animateRotate: true, duration: 1000 }
    }
  });
}

function initGoalRings() {
  drawRing('weightRing',  75, '#1a6fff');
  drawRing('calorieRing', 62, '#f97316');
  drawRing('workoutRing', 80, '#9333ea');
  drawRing('waterRing',   72, '#06b6d4');
}

// ================================
//   CHARTS
// ================================
let weightChartObj  = null;
let calorieChartObj = null;
let bmiChartObj     = null;

const chartData = {
  week: {
    labels:   ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    weight:   [72.5, 72.4, 72.3, 72.2, 72.1, 72.0, 72.0],
    calories: [1900, 2100, 1750, 1980, 2200, 1850, 1240],
    bmi:      [23.7, 23.6, 23.6, 23.5, 23.5, 23.4, 23.4],
  },
  month: {
    labels:   ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    weight:   [73.5, 73.0, 72.5, 72.0],
    calories: [1950, 1900, 1870, 1880],
    bmi:      [24.0, 23.8, 23.6, 23.4],
  },
  year: {
    labels:   ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    weight:   [78, 76.5, 75, 74.2, 73.5, 72.8, 72.0, null, null, null, null, null],
    calories: [2200, 2100, 2000, 1950, 1920, 1890, 1880, null, null, null, null, null],
    bmi:      [25.5, 25.0, 24.5, 24.2, 24.0, 23.7, 23.4, null, null, null, null, null],
  }
};

function initCharts() {
  // Weight Chart
  const wCtx = document.getElementById('weightChart').getContext('2d');
  weightChartObj = new Chart(wCtx, {
    type: 'line',
    data: {
      labels: chartData.week.labels,
      datasets: [{
        label: 'Weight (kg)',
        data: chartData.week.weight,
        borderColor: '#1a6fff',
        backgroundColor: 'rgba(26,111,255,0.08)',
        borderWidth: 2.5,
        pointBackgroundColor: '#1a6fff',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        fill: true,
        tension: 0.4,
      }]
    },
    options: chartOptions('kg')
  });

  // Calorie Chart
  const cCtx = document.getElementById('calorieChart').getContext('2d');
  calorieChartObj = new Chart(cCtx, {
    type: 'bar',
    data: {
      labels: chartData.week.labels,
      datasets: [
        {
          label: 'Consumed',
          data: chartData.week.calories,
          backgroundColor: 'rgba(249,115,22,0.85)',
          borderRadius: 7, borderSkipped: false,
        },
        {
          label: 'Goal',
          data: Array(7).fill(2000),
          type: 'line',
          borderColor: '#1a6fff',
          borderWidth: 1.5,
          borderDash: [5, 4],
          pointRadius: 0,
          fill: false,
        }
      ]
    },
    options: chartOptions('kcal')
  });

  // BMI Chart
  const bCtx = document.getElementById('bmiChart').getContext('2d');
  bmiChartObj = new Chart(bCtx, {
    type: 'line',
    data: {
      labels: chartData.week.labels,
      datasets: [{
        label: 'BMI',
        data: chartData.week.bmi,
        borderColor: '#9333ea',
        backgroundColor: 'rgba(147,51,234,0.08)',
        borderWidth: 2.5,
        pointBackgroundColor: '#9333ea',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 4,
        fill: true,
        tension: 0.4,
      }]
    },
    options: chartOptions('')
  });
}

function chartOptions(unit) {
  return {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0d1b4b',
        titleFont: { family: 'Poppins', size: 11 },
        bodyFont:  { family: 'Poppins', size: 11 },
        padding: 8, cornerRadius: 8,
        callbacks: { label: ctx => ` ${ctx.parsed.y} ${unit}` }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Poppins', size: 10 }, color: '#7a8ba6' }
      },
      y: {
        grid: { color: '#f0f5ff' },
        ticks: { font: { family: 'Poppins', size: 10 }, color: '#7a8ba6' }
      }
    }
  };
}

function updateCharts(period) {
  const d = chartData[period];

  weightChartObj.data.labels = d.labels;
  weightChartObj.data.datasets[0].data = d.weight.filter(v => v !== null);
  weightChartObj.data.labels = d.labels.slice(0, d.weight.filter(v => v !== null).length);
  weightChartObj.update();

  const calFiltered = d.calories.filter(v => v !== null);
  calorieChartObj.data.labels = d.labels.slice(0, calFiltered.length);
  calorieChartObj.data.datasets[0].data = calFiltered;
  calorieChartObj.data.datasets[1].data = Array(calFiltered.length).fill(2000);
  calorieChartObj.update();

  const bmiFiltered = d.bmi.filter(v => v !== null);
  bmiChartObj.data.labels = d.labels.slice(0, bmiFiltered.length);
  bmiChartObj.data.datasets[0].data = bmiFiltered;
  bmiChartObj.update();
}

// ================================
//   INIT
// ================================
document.addEventListener('DOMContentLoaded', () => {
  setTodayDate();
  initGoalRings();
  initCharts();
});