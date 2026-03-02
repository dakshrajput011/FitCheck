// ================================
//   BMI CALCULATOR — bmi.js
//   FitCheck Health Tracker
// ================================

let currentUnit   = 'metric';
let currentGender = 'male';
let bmiHistory    = [];
let gaugeChart    = null;

// ---- SET DATE ----
function setTodayDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent = 'Today, ' + now.toLocaleDateString('en-IN', options);
}

// ---- SIDEBAR ----
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('active');
}

// ---- SWITCH UNIT ----
function switchUnit(unit) {
  currentUnit = unit;
  document.getElementById('metricBtn').classList.toggle('active', unit === 'metric');
  document.getElementById('imperialBtn').classList.toggle('active', unit === 'imperial');
  document.getElementById('metricInputs').style.display   = unit === 'metric' ? 'block' : 'none';
  document.getElementById('imperialInputs').style.display = unit === 'imperial' ? 'block' : 'none';
}

// ---- SELECT GENDER ----
function selectGender(gender) {
  currentGender = gender;
  document.getElementById('maleBtn').classList.toggle('active',   gender === 'male');
  document.getElementById('femaleBtn').classList.toggle('active', gender === 'female');
}

// ---- CALCULATE BMI ----
function calculateBMI() {
  let heightM, weightKg;

  if (currentUnit === 'metric') {
    const heightCm = parseFloat(document.getElementById('heightCm').value);
    weightKg       = parseFloat(document.getElementById('weightKg').value);
    if (!heightCm || !weightKg) { alert('Please enter height and weight!'); return; }
    heightM = heightCm / 100;
  } else {
    const ft = parseFloat(document.getElementById('heightFt').value) || 0;
    const inches = parseFloat(document.getElementById('heightIn').value) || 0;
    weightKg = parseFloat(document.getElementById('weightLb').value) / 2.205;
    heightM  = ((ft * 12) + inches) * 0.0254;
    if (!heightM || !weightKg) { alert('Please enter height and weight!'); return; }
  }

  const bmi = parseFloat((weightKg / (heightM * heightM)).toFixed(1));
  const { category, badge, color, tips } = getBMIInfo(bmi);
  const idealWeight = getIdealWeight(heightM, currentGender);

  // Show result
  showResult(bmi, category, badge, color, idealWeight);
  showTips(tips);
  moveScalePointer(bmi);

  // Save to history
  const heightCmDisplay = currentUnit === 'metric'
    ? document.getElementById('heightCm').value + ' cm'
    : `${document.getElementById('heightFt').value}ft ${document.getElementById('heightIn').value}in`;

  bmiHistory.unshift({
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    height: heightCmDisplay,
    weight: weightKg.toFixed(1) + ' kg',
    bmi,
    category,
    badge
  });
  renderHistory();
}

// ---- GET BMI INFO ----
function getBMIInfo(bmi) {
  if (bmi < 18.5) return {
    category: 'Underweight', badge: 'badge-underweight', color: '#0284c7',
    tips: [
      { icon: '🥗', text: 'Increase calorie intake with nutritious foods like nuts, dairy, and whole grains.' },
      { icon: '💪', text: 'Do strength training to build muscle mass gradually.' },
      { icon: '🍳', text: 'Eat 5–6 small meals a day instead of 3 large ones.' },
      { icon: '🩺', text: 'Consult a doctor to rule out underlying health conditions.' },
    ]
  };
  if (bmi < 25) return {
    category: 'Normal Weight', badge: 'badge-normal', color: '#16a34a',
    tips: [
      { icon: '🎉', text: 'Great job! Your BMI is in the healthy range. Keep it up!' },
      { icon: '🏃', text: 'Maintain 150 min of moderate exercise per week.' },
      { icon: '🥦', text: 'Keep eating a balanced diet with fruits and vegetables.' },
      { icon: '💧', text: 'Stay hydrated — drink at least 2.5 liters of water daily.' },
    ]
  };
  if (bmi < 30) return {
    category: 'Overweight', badge: 'badge-overweight', color: '#d97706',
    tips: [
      { icon: '🚶', text: 'Start with 30 min of brisk walking daily to burn calories.' },
      { icon: '🍽️', text: 'Reduce portion sizes and avoid processed/junk food.' },
      { icon: '📉', text: 'Aim for 500 kcal deficit per day for gradual weight loss.' },
      { icon: '🧘', text: 'Manage stress — cortisol can cause weight gain.' },
    ]
  };
  return {
    category: 'Obese', badge: 'badge-obese', color: '#dc2626',
    tips: [
      { icon: '🩺', text: 'Consult a doctor or nutritionist for a personalized plan.' },
      { icon: '🥗', text: 'Switch to a low-calorie, high-fibre diet immediately.' },
      { icon: '🏊', text: 'Try low-impact exercises like swimming or cycling.' },
      { icon: '📅', text: 'Set small, realistic weekly goals to stay motivated.' },
    ]
  };
}

// ---- IDEAL WEIGHT RANGE ----
function getIdealWeight(heightM, gender) {
  const minWeight = (18.5 * heightM * heightM).toFixed(1);
  const maxWeight = (24.9 * heightM * heightM).toFixed(1);
  return `⚖️ Ideal weight range for your height: <strong>${minWeight} – ${maxWeight} kg</strong>`;
}

// ---- SHOW RESULT ----
function showResult(bmi, category, badge, color, idealWeight) {
  document.getElementById('resultPlaceholder').style.display = 'none';
  document.getElementById('resultContent').style.display     = 'flex';

  document.getElementById('bmiNumber').textContent       = bmi;
  document.getElementById('bmiLabel').textContent        = category;
  document.getElementById('bmiCategoryBadge').textContent = category;
  document.getElementById('bmiCategoryBadge').className  = `bmi-category-badge ${badge}`;
  document.getElementById('idealWeight').innerHTML        = idealWeight;

  // Highlight active range
  document.querySelectorAll('.range-item').forEach(el => el.classList.remove('active-range'));
  const rangeMap = { 'Underweight': 'underweight', 'Normal Weight': 'normal', 'Overweight': 'overweight', 'Obese': 'obese' };
  const activeClass = rangeMap[category];
  if (activeClass) document.querySelector(`.range-item.${activeClass}`)?.classList.add('active-range');

  drawGauge(bmi, color);
}

// ---- DRAW GAUGE CHART ----
function drawGauge(bmi, color) {
  const ctx = document.getElementById('gaugeChart').getContext('2d');
  if (gaugeChart) gaugeChart.destroy();

  const clamped = Math.min(Math.max(bmi, 10), 40);
  const pct     = (clamped - 10) / 30;

  gaugeChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [pct, 1 - pct, 1],
        backgroundColor: [color, '#f0f5ff', 'transparent'],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
      }]
    },
    options: {
      cutout: '72%',
      responsive: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } }
    }
  });
}

// ---- SHOW TIPS ----
function showTips(tips) {
  document.getElementById('tipsPlaceholder').style.display = 'none';
  const list = document.getElementById('tipsList');
  list.style.display = 'flex';
  list.innerHTML = '';
  tips.forEach(tip => {
    const div = document.createElement('div');
    div.className = 'tip-item';
    div.innerHTML = `<span class="tip-icon">${tip.icon}</span><span>${tip.text}</span>`;
    list.appendChild(div);
  });
}

// ---- MOVE SCALE POINTER ----
function moveScalePointer(bmi) {
  const pointer = document.getElementById('scalePointer');
  pointer.style.display = 'block';

  // Map BMI to percentage position on scale bar
  // Scale: <18.5 | 18.5-25 | 25-30 | >=30
  // Each segment = 25% width
  let pct = 0;
  if (bmi < 18.5)      pct = (bmi / 18.5) * 25;
  else if (bmi < 25)   pct = 25 + ((bmi - 18.5) / 6.5) * 25;
  else if (bmi < 30)   pct = 50 + ((bmi - 25) / 5) * 25;
  else                 pct = 75 + Math.min(((bmi - 30) / 10) * 25, 24);

  pointer.style.left = `${Math.min(Math.max(pct, 2), 98)}%`;
}

// ---- RENDER HISTORY ----
function renderHistory() {
  const tbody = document.getElementById('bmiHistoryBody');
  if (bmiHistory.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-table">No BMI records yet. Calculate your BMI!</td></tr>`;
    return;
  }
  tbody.innerHTML = '';
  bmiHistory.forEach((entry, i) => {
    const catClass = entry.badge.replace('badge-', 'cat-');
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${entry.date}</td>
      <td>${entry.height}</td>
      <td>${entry.weight}</td>
      <td><strong>${entry.bmi}</strong></td>
      <td><span class="cat-badge ${catClass}">${entry.category}</span></td>
      <td>
        <button class="btn-delete-row" onclick="deleteEntry(${i})">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ---- DELETE HISTORY ENTRY ----
function deleteEntry(index) {
  bmiHistory.splice(index, 1);
  renderHistory();
}

// ---- CLEAR HISTORY ----
function clearBMIHistory() {
  if (!confirm('Clear all BMI history?')) return;
  bmiHistory = [];
  renderHistory();
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setTodayDate();
  // Set default values
  document.getElementById('age').value      = '25';
  document.getElementById('heightCm').value = '175';
  document.getElementById('weightKg').value = '72';
});