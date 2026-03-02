// ================================
//   WEIGHT TRACKER — weight.js
//   FitCheck Health Tracker
// ================================

// ---- SAMPLE DATA ----
let weightLog = [
  { date: '2024-01-10', weight: 78.0, note: 'Start weight' },
  { date: '2024-02-05', weight: 76.5, note: 'After diet' },
  { date: '2024-03-01', weight: 75.0, note: 'Gym started' },
  { date: '2024-04-10', weight: 74.2, note: '' },
  { date: '2024-05-08', weight: 73.5, note: 'Feeling great' },
  { date: '2024-06-12', weight: 72.8, note: '' },
  { date: '2024-07-20', weight: 72.0, note: 'Current' },
];

let goalWeight = 68.0;
let weightChart = null;

// ---- SET DATE ----
function setTodayDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent = 'Today, ' + now.toLocaleDateString('en-IN', options);
  // Set default date input to today
  document.getElementById('weightDate').value = now.toISOString().split('T')[0];
}

// ---- SIDEBAR TOGGLE ----
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('active');
}

// ---- LOG WEIGHT ----
function logWeight() {
  const date   = document.getElementById('weightDate').value;
  const weight = parseFloat(document.getElementById('weightVal').value);
  const note   = document.getElementById('weightNote').value.trim();

  if (!date)            { alert('Please select a date!'); return; }
  if (!weight || weight <= 0) { alert('Please enter a valid weight!'); return; }

  // Check if date already exists
  const exists = weightLog.findIndex(e => e.date === date);
  if (exists !== -1) {
    weightLog[exists] = { date, weight, note };
  } else {
    weightLog.push({ date, weight, note });
  }

  // Sort by date
  weightLog.sort((a, b) => new Date(a.date) - new Date(b.date));

  // Clear inputs
  document.getElementById('weightVal').value  = '';
  document.getElementById('weightNote').value = '';

  updateStats();
  renderTable();
  updateChart();

  // Show success feedback
  const btn = document.querySelector('.btn-log');
  btn.innerHTML = '<i class="fas fa-check"></i> Logged!';
  btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
  setTimeout(() => {
    btn.innerHTML = '<i class="fas fa-plus"></i> Log Weight';
    btn.style.background = '';
  }, 1500);
}

// ---- SET GOAL ----
function setGoal() {
  const goal = parseFloat(document.getElementById('goalWeight').value);
  if (!goal || goal <= 0) { alert('Please enter a valid goal weight!'); return; }
  goalWeight = goal;
  document.getElementById('goalWeight').value = '';
  updateStats();
  updateChart();
  alert(`✅ Goal set to ${goal} kg!`);
}

// ---- UPDATE STAT CARDS ----
function updateStats() {
  if (weightLog.length === 0) return;

  const current   = weightLog[weightLog.length - 1].weight;
  const startVal  = weightLog[0].weight;
  const lost      = Math.max(0, startVal - current).toFixed(1);
  const toGoal    = Math.max(0, current - goalWeight).toFixed(1);

  document.getElementById('currentWeight').textContent    = `${current} kg`;
  document.getElementById('goalWeightDisplay').textContent = `${goalWeight} kg`;
  document.getElementById('weightLost').textContent        = `${lost} kg`;
  document.getElementById('weightRemaining').textContent   = `${toGoal} kg`;
}

// ---- RENDER HISTORY TABLE ----
function renderTable() {
  const tbody = document.getElementById('historyBody');

  if (weightLog.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-table">No weight entries yet. Start logging!</td></tr>`;
    return;
  }

  tbody.innerHTML = '';
  const reversed = [...weightLog].reverse();

  reversed.forEach((entry, i) => {
    const prevEntry = weightLog[weightLog.length - 1 - i - 1];
    let changeHTML  = '<span class="change-same">—</span>';

    if (prevEntry) {
      const diff = (entry.weight - prevEntry.weight).toFixed(1);
      if (diff > 0)      changeHTML = `<span class="change-up">▲ +${diff} kg</span>`;
      else if (diff < 0) changeHTML = `<span class="change-down">▼ ${diff} kg</span>`;
      else               changeHTML = `<span class="change-same">— 0 kg</span>`;
    }

    const formattedDate = new Date(entry.date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${weightLog.length - i}</td>
      <td>${formattedDate}</td>
      <td><strong>${entry.weight} kg</strong></td>
      <td>${changeHTML}</td>
      <td>${entry.note || '<span style="color:#b0bdd4">—</span>'}</td>
      <td>
        <button class="btn-delete-row" onclick="deleteEntry('${entry.date}')">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ---- DELETE ENTRY ----
function deleteEntry(date) {
  if (!confirm('Delete this entry?')) return;
  weightLog = weightLog.filter(e => e.date !== date);
  updateStats();
  renderTable();
  updateChart();
}

// ---- CLEAR ALL ----
function clearHistory() {
  if (!confirm('Clear all weight history? This cannot be undone!')) return;
  weightLog = [];
  updateStats();
  renderTable();
  updateChart();
}

// ---- INIT CHART ----
function initChart() {
  const ctx = document.getElementById('weightChart').getContext('2d');

  weightChart = new Chart(ctx, {
    type: 'line',
    data: getChartData(),
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#0d1b4b',
          titleFont: { family: 'Poppins', size: 12 },
          bodyFont:  { family: 'Poppins', size: 11 },
          padding: 10, cornerRadius: 8,
          callbacks: { label: ctx => ` ${ctx.parsed.y} kg` }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { family: 'Poppins', size: 11 }, color: '#7a8ba6' }
        },
        y: {
          grid: { color: '#f0f5ff' },
          ticks: { font: { family: 'Poppins', size: 11 }, color: '#7a8ba6',
                   callback: val => `${val} kg` },
        }
      }
    }
  });
}

function getChartData() {
  return {
    labels: weightLog.map(e => new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })),
    datasets: [
      {
        label: 'Weight',
        data: weightLog.map(e => e.weight),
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
        data: weightLog.map(() => goalWeight),
        borderColor: '#22c55e',
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        fill: false,
      }
    ]
  };
}

function updateChart() {
  if (!weightChart) return;
  weightChart.data = getChartData();
  weightChart.update();
}

// ---- FILTER CHART ----
function filterChart(period, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const now  = new Date();
  let filtered = weightLog;

  if (period === '1M') {
    const cutoff = new Date(now.setMonth(now.getMonth() - 1));
    filtered = weightLog.filter(e => new Date(e.date) >= cutoff);
  } else if (period === '3M') {
    const cutoff = new Date(now.setMonth(now.getMonth() - 3));
    filtered = weightLog.filter(e => new Date(e.date) >= cutoff);
  } else if (period === '6M') {
    const cutoff = new Date(now.setMonth(now.getMonth() - 6));
    filtered = weightLog.filter(e => new Date(e.date) >= cutoff);
  }

  weightChart.data.labels   = filtered.map(e => new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
  weightChart.data.datasets[0].data = filtered.map(e => e.weight);
  weightChart.data.datasets[1].data = filtered.map(() => goalWeight);
  weightChart.update();
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setTodayDate();
  updateStats();
  renderTable();
  initChart();
});