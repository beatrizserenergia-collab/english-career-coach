const DAILY_KEY = "englishCareerCoachV1Progress";
const WEEK_KEY = "englishCareerCoachV11Week";
const STREAK_KEY = "englishCareerCoachV11Streak";

const checks = [...document.querySelectorAll(".task-check")];
const progressBar = document.getElementById("progressBar");
const progressPercent = document.getElementById("progressPercent");
const completedCount = document.getElementById("completedCount");
const resetButton = document.getElementById("resetButton");
const dayCards = [...document.querySelectorAll(".day-card")];
const weekProgressText = document.getElementById("weekProgressText");
const streakCount = document.getElementById("streakCount");

function safeParse(key, fallback = {}) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function updateProgressDisplay() {
  const completed = checks.filter((check) => check.checked).length;
  const total = checks.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  progressBar.style.width = `${percent}%`;
  progressPercent.textContent = percent;
  completedCount.textContent = `${completed} de ${total} atividades`;

  if (completed === total && total > 0) {
    registerStudyDay();
  }
}

function initializeTasks() {
  const progress = safeParse(DAILY_KEY);

  checks.forEach((check) => {
    check.checked = Boolean(progress[check.dataset.task]);

    check.addEventListener("change", () => {
      const currentProgress = safeParse(DAILY_KEY);
      currentProgress[check.dataset.task] = check.checked;
      save(DAILY_KEY, currentProgress);
      updateProgressDisplay();
      updateSkillScores();
      saveDailyHistory();
    });
  });

  updateProgressDisplay();
  updateSkillScores();
  saveDailyHistory();
}

function initializeWeek() {
  const week = safeParse(WEEK_KEY);

  dayCards.forEach((card) => {
    const day = card.dataset.day;
    card.classList.toggle("completed", Boolean(week[day]));

    card.addEventListener("click", () => {
      const currentWeek = safeParse(WEEK_KEY);
      currentWeek[day] = !currentWeek[day];
      save(WEEK_KEY, currentWeek);
      card.classList.toggle("completed", currentWeek[day]);
      updateWeekDisplay();
    });
  });

  updateWeekDisplay();
}

function updateWeekDisplay() {
  const week = safeParse(WEEK_KEY);
  const completed = dayCards.filter((card) => week[card.dataset.day]).length;
  weekProgressText.textContent = `${completed} de ${dayCards.length} dias estudados`;
}

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function registerStudyDay() {
  const data = safeParse(STREAK_KEY, { lastStudyDate: null, streak: 0 });
  const today = new Date();
  const todayKey = dateKey(today);

  if (data.lastStudyDate === todayKey) {
    streakCount.textContent = data.streak;
    return;
  }

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = dateKey(yesterday);

  data.streak = data.lastStudyDate === yesterdayKey ? data.streak + 1 : 1;
  data.lastStudyDate = todayKey;
  save(STREAK_KEY, data);
  streakCount.textContent = data.streak;
}

function initializeStreak() {
  const data = safeParse(STREAK_KEY, { streak: 0 });
  streakCount.textContent = data.streak || 0;
}

function setDateAndGreeting() {
  const now = new Date();
  const hour = now.getHours();
  let greeting = "Olá";

  if (hour < 12) greeting = "Bom dia";
  else if (hour < 18) greeting = "Boa tarde";
  else greeting = "Boa noite";

  document.getElementById("greeting").textContent = `${greeting}, Beatriz!`;
  document.getElementById("todayText").textContent =
    now.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
}


function updateSkillScores() {
  const progress = safeParse(DAILY_KEY);
  const map = {
    listening: ["listeningScore", "listeningBar"],
    grammar: ["grammarScore", "grammarBar"],
    vocabulary: ["vocabularyScore", "vocabularyBar"],
    speaking: ["speakingScore", "speakingBar"],
  };

  Object.entries(map).forEach(([skill, ids]) => {
    const score = progress[skill] ? 100 : 0;
    const scoreElement = document.getElementById(ids[0]);
    const barElement = document.getElementById(ids[1]);

    if (scoreElement) scoreElement.textContent = `${score}%`;
    if (barElement) barElement.style.width = `${score}%`;
  });
}

function saveDailyHistory() {
  const progress = safeParse(DAILY_KEY);
  const completed = checks.filter((check) => check.checked).length;
  const history = safeParse("englishCareerCoachV12History", []);
  const today = dateKey();

  const record = {
    date: today,
    completed,
    total: checks.length,
    percent: checks.length ? Math.round((completed / checks.length) * 100) : 0
  };

  const existingIndex = history.findIndex((item) => item.date === today);
  if (existingIndex >= 0) history[existingIndex] = record;
  else history.unshift(record);

  save("englishCareerCoachV12History", history.slice(0, 30));
}

resetButton.addEventListener("click", () => {
  localStorage.removeItem(DAILY_KEY);
  localStorage.removeItem(WEEK_KEY);
  localStorage.removeItem(STREAK_KEY);
  localStorage.removeItem("englishCareerCoachV12History");

  checks.forEach((check) => {
    check.checked = false;
  });

  dayCards.forEach((card) => {
    card.classList.remove("completed");
  });

  updateProgressDisplay();
  updateWeekDisplay();
  initializeStreak();
updateSkillScores();
saveDailyHistory();
});

setDateAndGreeting();
initializeTasks();
initializeWeek();
initializeStreak();
