const FLASHCARDS = [{"word": "Agreement", "translation": "Acordo ou contrato", "example": "The parties signed the agreement.", "category": "Contracts"}, {"word": "Clause", "translation": "Cláusula", "example": "This clause defines the payment terms.", "category": "Contracts"}, {"word": "Deadline", "translation": "Prazo", "example": "The deadline is next Friday.", "category": "Work"}, {"word": "Compliance", "translation": "Conformidade", "example": "The company follows strict compliance rules.", "category": "Legal"}, {"word": "Land regularization", "translation": "Regularização fundiária", "example": "She works with land regularization projects.", "category": "Real Estate"}, {"word": "Due diligence", "translation": "Auditoria ou análise prévia", "example": "The legal team completed the due diligence.", "category": "Legal"}, {"word": "Breach of contract", "translation": "Descumprimento contratual", "example": "The delay may constitute a breach of contract.", "category": "Contracts"}, {"word": "Property title", "translation": "Título de propriedade", "example": "We reviewed the property title.", "category": "Real Estate"}, {"word": "Amendment", "translation": "Aditivo ou alteração contratual", "example": "The parties approved an amendment.", "category": "Contracts"}, {"word": "Stakeholder", "translation": "Parte interessada", "example": "All stakeholders joined the meeting.", "category": "Work"}, {"word": "Renewable energy", "translation": "Energia renovável", "example": "The project focuses on renewable energy.", "category": "Energy"}, {"word": "Legal opinion", "translation": "Parecer jurídico", "example": "The client requested a legal opinion.", "category": "Legal"}, {"word": "Registry office", "translation": "Cartório", "example": "The document was filed at the registry office.", "category": "Real Estate"}, {"word": "Risk assessment", "translation": "Avaliação de riscos", "example": "We prepared a contractual risk assessment.", "category": "Work"}, {"word": "Confidentiality", "translation": "Confidencialidade", "example": "The NDA protects confidentiality.", "category": "Legal"}];

const STORAGE_KEY = "englishCareerCoachV13Flashcards";
let selectedCategory = "Todos";
let currentIndex = 0;
let filteredCards = [...FLASHCARDS];

const state = (() => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
      studied: {},
      learned: {},
      difficult: {}
    };
  } catch {
    return { studied: {}, learned: {}, difficult: {} };
  }
})();

const cardCategory = document.getElementById("cardCategory");
const cardNumber = document.getElementById("cardNumber");
const cardWord = document.getElementById("cardWord");
const cardTranslation = document.getElementById("cardTranslation");
const cardExample = document.getElementById("cardExample");
const cardAnswer = document.getElementById("cardAnswer");
const showAnswer = document.getElementById("showAnswer");
const nextCard = document.getElementById("nextCard");
const markDifficult = document.getElementById("markDifficult");
const markLearned = document.getElementById("markLearned");
const filterRow = document.getElementById("filterRow");

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function currentCard() {
  return filteredCards[currentIndex];
}

function renderCard() {
  const card = currentCard();
  if (!card) return;

  cardCategory.textContent = card.category;
  cardNumber.textContent = `${currentIndex + 1} de ${filteredCards.length}`;
  cardWord.textContent = card.word;
  cardTranslation.textContent = card.translation;
  cardExample.textContent = card.example;
  cardAnswer.classList.remove("visible");
  showAnswer.textContent = "Mostrar resposta";
}

function next() {
  currentIndex = (currentIndex + 1) % filteredCards.length;
  renderCard();
}

function mark(type) {
  const card = currentCard();
  if (!card) return;

  state.studied[card.word] = true;

  if (type === "learned") {
    state.learned[card.word] = true;
    delete state.difficult[card.word];
  } else {
    state.difficult[card.word] = (state.difficult[card.word] || 0) + 1;
    delete state.learned[card.word];
  }

  saveState();
  updateStats();
  next();
}

function updateStats() {
  const studied = Object.keys(state.studied).length;
  const learned = Object.keys(state.learned).length;
  const difficult = Object.keys(state.difficult).length;
  const totalAnswers = learned + Object.values(state.difficult).reduce((a, b) => a + b, 0);
  const accuracy = totalAnswers ? Math.round((learned / totalAnswers) * 100) : 0;

  document.getElementById("studiedCount").textContent = studied;
  document.getElementById("learnedCount").textContent = learned;
  document.getElementById("difficultCount").textContent = difficult;
  document.getElementById("accuracyRate").textContent = `${accuracy}%`;

  const list = document.getElementById("difficultList");
  list.innerHTML = "";

  const items = Object.entries(state.difficult)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (!items.length) {
    list.innerHTML = "<li>Nenhuma palavra marcada.</li>";
  } else {
    items.forEach(([word, count]) => {
      const li = document.createElement("li");
      li.textContent = `${word} — ${count} vez(es)`;
      list.appendChild(li);
    });
  }
}

function createFilters() {
  const categories = ["Todos", ...new Set(FLASHCARDS.map((card) => card.category))];

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-button";
    button.textContent = category;

    if (category === selectedCategory) button.classList.add("active");

    button.addEventListener("click", () => {
      selectedCategory = category;
      filteredCards = category === "Todos"
        ? [...FLASHCARDS]
        : FLASHCARDS.filter((card) => card.category === category);

      currentIndex = 0;
      document.querySelectorAll(".filter-button").forEach((item) =>
        item.classList.toggle("active", item.textContent === category)
      );
      renderCard();
    });

    filterRow.appendChild(button);
  });
}

showAnswer.addEventListener("click", () => {
  const visible = cardAnswer.classList.toggle("visible");
  showAnswer.textContent = visible ? "Ocultar resposta" : "Mostrar resposta";
});

nextCard.addEventListener("click", next);
markDifficult.addEventListener("click", () => mark("difficult"));
markLearned.addEventListener("click", () => mark("learned"));

createFilters();
renderCard();
updateStats();
