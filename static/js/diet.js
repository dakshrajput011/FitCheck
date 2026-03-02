// ================================
//   DIET PLAN — diet.js
//   FitCheck Health Tracker
//   Powered by Claude AI (Anthropic)
// ================================

// ---- SET DATE ----
function setTodayDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('todayDate').textContent =
    'Today, ' + now.toLocaleDateString('en-IN', options);
}

// ---- SIDEBAR TOGGLE ----
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('active');
}

// ================================
//   MAIN: GENERATE DIET PLAN
// ================================
async function generateDietPlan() {
  // Get user inputs
  const age       = document.getElementById('userAge').value      || '25';
  const weight    = document.getElementById('userWeight').value   || '70';
  const height    = document.getElementById('userHeight').value   || '170';
  const gender    = document.getElementById('userGender').value;
  const goal      = document.getElementById('userGoal').value;
  const diet      = document.getElementById('userDiet').value;
  const activity  = document.getElementById('userActivity').value;
  const allergies = document.getElementById('userAllergies').value || 'none';

  // Show loading
  document.getElementById('resultArea').style.display    = 'block';
  document.getElementById('loadingCard').style.display   = 'flex';
  document.getElementById('dietOutputCard').style.display = 'none';

  // Disable button
  const btn = document.getElementById('generateBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';

  // Build AI prompt
  const prompt = `
You are a certified Indian nutritionist and dietician. Create a detailed, personalized 1-day Indian diet plan for this person:

- Age: ${age} years
- Weight: ${weight} kg
- Height: ${height} cm
- Gender: ${gender}
- Goal: ${goal}
- Diet type: ${diet}
- Activity level: ${activity}
- Allergies/restrictions: ${allergies}

Please provide:
1. A brief personalized note about their profile and daily calorie target
2. A complete meal plan with: Breakfast, Mid-Morning Snack, Lunch, Evening Snack, Dinner
3. For each meal: specific Indian food items with approximate portions and calories
4. Daily nutrition summary (total calories, protein, carbs, fat)
5. 3 key diet tips specific to their goal

Use Indian foods like dal, roti, rice, sabzi, curd, paneer, chicken, etc. Be specific with portions. Format with clear sections using emojis. Keep it practical and easy to follow.
`;

  try {
    // ---- CALL CLAUDE AI API ----
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // NOTE: In production, NEVER expose API key in frontend!
        // Use Flask backend to make this API call securely.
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

    // Hide loading
    document.getElementById('loadingCard').style.display = 'none';

    if (data.content && data.content[0]) {
      const aiText = data.content[0].text;
      renderDietPlan(aiText, goal, diet);
    } else {
      // If API not connected — show demo plan
      renderDemoPlan(age, weight, goal, diet, activity);
    }

  } catch (error) {
    // If API not connected — show demo plan
    document.getElementById('loadingCard').style.display = 'none';
    renderDemoPlan(age, weight, goal, diet, activity);
  }

  // Re-enable button
  btn.disabled = false;
  btn.innerHTML = '<i class="fas fa-robot"></i> Generate My AI Diet Plan';
}

// ================================
//   RENDER AI RESPONSE
// ================================
function renderDietPlan(text, goal, diet) {
  document.getElementById('dietOutputCard').style.display = 'block';
  document.getElementById('planSubtitle').textContent =
    `Personalized for your goal: ${goal} • ${diet} diet`;

  // Convert markdown-like text to HTML
  let html = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^### (.*$)/gm, '<h3>$1</h3>')
    .replace(/^## (.*$)/gm, '<h2>$1</h2>')
    .replace(/^# (.*$)/gm, '<h2>$1</h2>')
    .replace(/^\* (.*$)/gm, '<li>$1</li>')
    .replace(/^- (.*$)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[h|u|l])(.*)/gm, (match) => match ? `<p>${match}</p>` : '');

  document.getElementById('dietPlanContent').innerHTML = html;
  document.getElementById('dietOutputCard').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ================================
//   DEMO PLAN (when API not connected)
// ================================
function renderDemoPlan(age, weight, goal, diet, activity) {
  document.getElementById('dietOutputCard').style.display = 'block';

  const isVeg   = diet === 'vegetarian' || diet === 'vegan';
  const isLose  = goal === 'lose weight';
  const calories = isLose ? 1600 : (goal === 'gain weight' ? 2500 : 2000);

  document.getElementById('planSubtitle').textContent =
    `Demo plan for ${goal} • ${diet} • ~${calories} kcal/day`;

  const meals = isVeg ? [
    { time: '🌅 Breakfast (7:30–8:30 AM)', items: [
      { name: 'Oats Upma with veggies', cal: 280 },
      { name: '1 glass low-fat milk', cal: 90 },
      { name: '5 almonds', cal: 35 },
    ]},
    { time: '🍎 Mid-Morning (10:30–11:00 AM)', items: [
      { name: '1 medium apple or banana', cal: 90 },
      { name: '1 glass buttermilk (chaas)', cal: 40 },
    ]},
    { time: '☀️ Lunch (1:00–2:00 PM)', items: [
      { name: '2 whole wheat rotis', cal: 200 },
      { name: '1 bowl dal (moong/masoor)', cal: 150 },
      { name: '1 bowl sabzi (gobi/palak)', cal: 80 },
      { name: '1 bowl curd (dahi)', cal: 60 },
      { name: 'Green salad', cal: 30 },
    ]},
    { time: '🍵 Evening Snack (4:30–5:00 PM)', items: [
      { name: '1 cup green tea (no sugar)', cal: 5 },
      { name: '1 bowl roasted chana', cal: 120 },
    ]},
    { time: '🌙 Dinner (7:30–8:00 PM)', items: [
      { name: '1 bowl brown rice or 2 rotis', cal: 200 },
      { name: '1 bowl rajma or chhole', cal: 180 },
      { name: '1 bowl mixed veggie sabzi', cal: 80 },
      { name: 'Cucumber raita', cal: 50 },
    ]},
  ] : [
    { time: '🌅 Breakfast (7:30–8:30 AM)', items: [
      { name: '3 boiled eggs (2 whites + 1 full)', cal: 170 },
      { name: '2 whole wheat toasts', cal: 140 },
      { name: '1 glass skimmed milk', cal: 80 },
    ]},
    { time: '🍎 Mid-Morning (10:30–11:00 AM)', items: [
      { name: '1 banana + handful of nuts', cal: 150 },
      { name: '1 glass buttermilk', cal: 40 },
    ]},
    { time: '☀️ Lunch (1:00–2:00 PM)', items: [
      { name: '150g grilled chicken breast', cal: 250 },
      { name: '2 whole wheat rotis', cal: 200 },
      { name: '1 bowl dal', cal: 130 },
      { name: 'Green salad + curd', cal: 80 },
    ]},
    { time: '🍵 Evening Snack (4:30–5:00 PM)', items: [
      { name: '1 cup green tea', cal: 5 },
      { name: '1 boiled egg + roasted chana', cal: 130 },
    ]},
    { time: '🌙 Dinner (7:30–8:00 PM)', items: [
      { name: '150g grilled fish or chicken', cal: 220 },
      { name: '1 bowl brown rice', cal: 180 },
      { name: '1 bowl sabzi', cal: 80 },
      { name: 'Salad', cal: 30 },
    ]},
  ];

  // Build HTML
  let html = `
    <div style="background:linear-gradient(135deg,#faf5ff,#ede9fe);border-radius:12px;padding:14px 18px;margin-bottom:18px;border:1px solid #ddd6fe;">
      <strong style="color:#7c3aed">📋 Your Profile:</strong>
      Age ${age} | Weight ${weight}kg | Goal: <strong>${goal}</strong> | Diet: ${diet}
      <br/><strong style="color:#7c3aed">🎯 Daily Calorie Target: ~${calories} kcal</strong>
    </div>
  `;

  let totalCal = 0;
  meals.forEach(meal => {
    const mealCal = meal.items.reduce((s, i) => s + i.cal, 0);
    totalCal += mealCal;
    html += `<div class="meal-section">
      <div class="meal-section-title">${meal.time} <span style="margin-left:auto;font-size:0.76rem;color:#1a6fff;font-weight:600">${mealCal} kcal</span></div>`;
    meal.items.forEach(item => {
      html += `<div class="meal-item-row">
        <span class="meal-dot"></span>
        <span>${item.name}</span>
        <span class="meal-cal-badge">${item.cal} kcal</span>
      </div>`;
    });
    html += `</div>`;
  });

  // Summary boxes
  const protein = isVeg ? 65 : 100;
  const carbs   = isLose ? 160 : 220;
  const fat     = isLose ? 45 : 70;

  html += `
    <div class="summary-row-boxes">
      <div class="summary-box">
        <div class="summary-box-val">${totalCal}</div>
        <div class="summary-box-label">Total Calories</div>
      </div>
      <div class="summary-box">
        <div class="summary-box-val">${protein}g</div>
        <div class="summary-box-label">Protein</div>
      </div>
      <div class="summary-box">
        <div class="summary-box-val">${carbs}g</div>
        <div class="summary-box-label">Carbs</div>
      </div>
      <div class="summary-box">
        <div class="summary-box-val">${fat}g</div>
        <div class="summary-box-label">Fat</div>
      </div>
      <div class="summary-box">
        <div class="summary-box-val">2.5L</div>
        <div class="summary-box-label">Water</div>
      </div>
    </div>

    <div style="margin-top:18px;background:#f0fff4;border-radius:12px;padding:14px 18px;border:1px solid #86efac;">
      <strong style="color:#16a34a">💡 Key Tips for ${goal}:</strong>
      <ul style="margin-top:8px;padding-left:16px;font-size:0.82rem;color:#374151">
        <li>Eat every 3–4 hours to keep metabolism active</li>
        <li>Drink a glass of water 30 mins before each meal</li>
        <li>${isLose ? 'Avoid eating after 8 PM to reduce fat storage' : 'Add healthy fats like ghee, nuts and avocado'}</li>
      </ul>
    </div>

    <div style="margin-top:12px;background:#fff8e1;border-radius:12px;padding:12px 16px;border:1px solid #fde68a;font-size:0.78rem;color:#92400e;">
      ⚠️ <strong>Note:</strong> Connect your Flask backend with Anthropic API key to get fully personalized AI-generated plans. This is a demo plan.
    </div>
  `;

  document.getElementById('dietPlanContent').innerHTML = html;
  document.getElementById('dietOutputCard').scrollIntoView({ behavior: 'smooth' });
}

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  setTodayDate();
});