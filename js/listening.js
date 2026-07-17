const ACTIVITIES = {"A2": [{"title": "Morning briefing", "source": "British Council", "description": "Ouça instruções e informações de uma reunião matinal.", "time": "15 min", "url": "https://learnenglish.britishcouncil.org/free-resources/listening/a2/morning-briefing", "tag": "Trabalho"}, {"title": "A2 Listening Practice", "source": "British Council", "description": "Diálogos curtos, mensagens, apresentações e anúncios.", "time": "15–20 min", "url": "https://learnenglish.britishcouncil.org/free-resources/listening/a2", "tag": "Base"}, {"title": "Easy English Conversations", "source": "BBC Learning English", "description": "Conversas naturais em inglês fácil com explicação de vocabulário.", "time": "10–15 min", "url": "https://www.youtube.com/user/bbclearningenglish", "tag": "YouTube"}], "B1": [{"title": "B1 Listening Practice", "source": "British Council", "description": "Ligações, reuniões, entrevistas e situações profissionais.", "time": "20 min", "url": "https://learnenglish.britishcouncil.org/free-resources/listening/b1", "tag": "Profissional"}, {"title": "LearnEnglish Podcasts", "source": "British Council", "description": "Podcasts para níveis A2 e B1, com transcrição e exercícios.", "time": "20–25 min", "url": "https://learnenglish.britishcouncil.org/general-english/audio-series/podcasts", "tag": "Podcast"}, {"title": "Listening Tests", "source": "Test-English", "description": "Testes de compreensão com respostas e transcrição.", "time": "15–25 min", "url": "https://test-english.com/listening/", "tag": "Teste"}], "B2": [{"title": "B2 Listening Practice", "source": "British Council", "description": "Áudios mais longos e situações de trabalho com vocabulário avançado.", "time": "25 min", "url": "https://learnenglish.britishcouncil.org/free-resources/listening/b2", "tag": "Avançado"}, {"title": "BBC Learning English", "source": "YouTube", "description": "Notícias, pronúncia, conversação e séries de inglês profissional.", "time": "15–25 min", "url": "https://www.youtube.com/user/bbclearningenglish", "tag": "Notícias"}, {"title": "Listening Tests B2/C1", "source": "Test-English", "description": "Exercícios para acompanhar a evolução até níveis mais altos.", "time": "20–30 min", "url": "https://test-english.com/listening/", "tag": "Avaliação"}]};
const STORAGE_KEY = "englishCareerCoachV14Listening";

let selectedLevel = localStorage.getItem("englishCareerCoachListeningLevel") || "A2";

const activityContainer = document.getElementById("listeningActivities");
const levelButtons = [...document.querySelectorAll(".level-button")];
const form = document.getElementById("sessionForm");

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { sessions: [] };
  } catch {
    return { sessions: [] };
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function renderActivities() {
  activityContainer.innerHTML = "";
  document.getElementById("currentLevelLabel").textContent = selectedLevel;

  ACTIVITIES[selectedLevel].forEach((activity, index) => {
    const article = document.createElement("article");
    article.className = "listening-card";
    article.innerHTML = `
      <div class="listening-card-top">
        <span class="resource-tag">${activity.tag}</span>
        <span class="resource-time">${activity.time}</span>
      </div>
      <h3>${activity.title}</h3>
      <p class="resource-source">${activity.source}</p>
      <p>${activity.description}</p>
      <div class="listening-actions">
        <a class="button" href="${activity.url}" target="_blank" rel="noopener">Abrir atividade ↗</a>
        <button class="button secondary complete-resource" data-resource="${selectedLevel}-${index}" type="button">
          Marcar como feita
        </button>
      </div>
    `;
    activityContainer.appendChild(article);
  });

  document.querySelectorAll(".complete-resource").forEach((button) => {
    button.addEventListener("click", () => {
      const data = loadData();
      data.completedResources = data.completedResources || {};
      const key = button.dataset.resource;
      data.completedResources[key] = !data.completedResources[key];
      saveData(data);
      button.textContent = data.completedResources[key] ? "✓ Concluída" : "Marcar como feita";
      button.classList.toggle("success", Boolean(data.completedResources[key]));
    });
  });

  const data = loadData();
  document.querySelectorAll(".complete-resource").forEach((button) => {
    const completed = data.completedResources && data.completedResources[button.dataset.resource];
    if (completed) {
      button.textContent = "✓ Concluída";
      button.classList.add("success");
    }
  });
}

function renderStats() {
  const data = loadData();
  const sessions = data.sessions || [];
  const totalMinutes = sessions.reduce((sum, session) => sum + Number(session.minutes), 0);

  document.getElementById("completedSessions").textContent = sessions.length;
  document.getElementById("minutesListened").textContent = totalMinutes;

  const history = document.getElementById("listeningHistory");
  history.innerHTML = "";

  if (!sessions.length) {
    history.innerHTML = "<p class='muted'>Nenhuma sessão registrada ainda.</p>";
    return;
  }

  sessions.slice(0, 7).forEach((session) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
      <span>${session.date}</span>
      <span>${session.level} • ${session.minutes} minutos</span>
      <strong>${session.understanding}% compreensão</strong>
    `;
    history.appendChild(item);
  });
}

levelButtons.forEach((button) => {
  button.classList.toggle("active", button.dataset.level === selectedLevel);
  button.addEventListener("click", () => {
    selectedLevel = button.dataset.level;
    localStorage.setItem("englishCareerCoachListeningLevel", selectedLevel);
    levelButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderActivities();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const minutes = Number(document.getElementById("sessionMinutes").value);
  const understanding = Number(document.getElementById("sessionUnderstanding").value);
  const data = loadData();

  data.sessions = data.sessions || [];
  data.sessions.unshift({
    date: new Date().toLocaleDateString("pt-BR"),
    isoDate: new Date().toISOString(),
    level: selectedLevel,
    minutes,
    understanding
  });

  data.sessions = data.sessions.slice(0, 30);
  saveData(data);
  renderStats();

  const message = document.getElementById("sessionMessage");
  message.textContent = "Sessão salva com sucesso!";
  setTimeout(() => message.textContent = "", 2500);
});

renderActivities();
renderStats();
