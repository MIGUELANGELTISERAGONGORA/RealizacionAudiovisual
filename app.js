document.addEventListener("DOMContentLoaded", () => {
  // --- Initialize Metadata ---
  const notebookInfo = document.getElementById("notebook-info");
  if (notebookInfo && typeof antigravityData !== "undefined") {
    notebookInfo.textContent = antigravityData.notebookTitle;
    notebookInfo.title = `Cuenta: ${antigravityData.account} | Modificado: ${antigravityData.lastUpdated}`;
  }

  // --- Tab Navigation Logic ---
  const navButtons = document.querySelectorAll(".nav-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");

      navButtons.forEach(b => b.classList.remove("active"));
      tabContents.forEach(c => c.classList.remove("active"));

      btn.classList.add("active");
      const targetElement = document.getElementById(`tab-${targetTab}`);
      if (targetElement) {
        targetElement.classList.add("active");
      }
    });
  });

  // --- Render Home Topics ---
  const topicsGrid = document.getElementById("topics-grid");
  if (topicsGrid && typeof antigravityData !== "undefined") {
    topicsGrid.innerHTML = "";
    antigravityData.topics.forEach(topic => {
      const card = document.createElement("div");
      card.className = "info-card";
      card.innerHTML = `
        <span class="card-emoji">${topic.emoji}</span>
        <h4>${topic.title}</h4>
        <p>${topic.description}</p>
        <p style="margin-top: 12px; font-size: 13px; color: var(--secondary); opacity: 0.95;">${topic.details}</p>
      `;
      topicsGrid.appendChild(card);
    });
  }

  // --- Render Case Studies (Movies) ---
  const moviesList = document.getElementById("movies-list");
  if (moviesList && typeof antigravityData !== "undefined") {
    moviesList.innerHTML = "";
    antigravityData.caseStudies.forEach(study => {
      const card = document.createElement("div");
      card.className = "movie-card";
      card.style.setProperty("--brand-color", study.colorTheme);
      card.innerHTML = `
        <div class="movie-brand-aside">
          <h3>${study.movie}</h3>
          <span class="movie-year">${study.year}</span>
          <span class="movie-brand-name">${study.brand}</span>
        </div>
        <div class="movie-details">
          <h4>Conflicto Semiótico</h4>
          <h5>${study.conflict}</h5>
          <div class="movie-strategy">
            <strong>Estrategia:</strong> ${study.strategy}
          </div>
          <p>${study.description}</p>
        </div>
      `;
      moviesList.appendChild(card);
    });
  }

  // --- Render & Filter Glossary ---
  const glossaryList = document.getElementById("glossary-list");
  const glossarySearch = document.getElementById("glossary-search");

  function renderGlossary(filterText = "") {
    if (!glossaryList || typeof antigravityData === "undefined") return;
    glossaryList.innerHTML = "";
    
    const query = filterText.toLowerCase().trim();
    const filtered = antigravityData.glossary.filter(item => 
      item.term.toLowerCase().includes(query) ||
      item.definition.toLowerCase().includes(query) ||
      item.example.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      glossaryList.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">
          No se encontraron términos para "${filterText}"
        </div>
      `;
      return;
    }

    filtered.forEach(item => {
      const card = document.createElement("div");
      card.className = "glossary-card";
      card.innerHTML = `
        <h3>${item.term}</h3>
        <p>${item.definition}</p>
        <div class="glossary-citation">
          <strong>Aplicación:</strong> ${item.example}
        </div>
      `;
      glossaryList.appendChild(card);
    });
  }

  if (glossarySearch) {
    glossarySearch.addEventListener("input", (e) => {
      renderGlossary(e.target.value);
    });
  }

  // Render initial glossary
  renderGlossary();

  // --- Quiz Engine Logic ---
  let currentQuestionIndex = 0;
  let quizScore = 0;
  let hasAnswered = false;

  const quizStartPanel = document.getElementById("quiz-start-panel");
  const quizPlayPanel = document.getElementById("quiz-play-panel");
  const quizResultsPanel = document.getElementById("quiz-results-panel");
  
  const startQuizBtn = document.getElementById("start-quiz-btn");
  const nextQuestionBtn = document.getElementById("next-question-btn");
  const restartQuizBtn = document.getElementById("restart-quiz-btn");

  const currentQNum = document.getElementById("current-q-num");
  const quizProgressBar = document.getElementById("quiz-progress-bar");
  const quizQuestionText = document.getElementById("quiz-question-text");
  const quizOptionsList = document.getElementById("quiz-options-list");
  
  const quizFeedbackBox = document.getElementById("quiz-feedback-box");
  const feedbackIcon = document.getElementById("feedback-icon");
  const feedbackTitle = document.getElementById("feedback-title");
  const feedbackText = document.getElementById("feedback-text");

  const resultsScore = document.getElementById("results-score");
  const resultsBadge = document.getElementById("results-badge");
  const resultsSummaryText = document.getElementById("results-summary-text");
  const resultsEmoji = document.getElementById("results-emoji");

  if (startQuizBtn) {
    startQuizBtn.addEventListener("click", startQuiz);
  }

  if (nextQuestionBtn) {
    nextQuestionBtn.addEventListener("click", loadNextQuestion);
  }

  if (restartQuizBtn) {
    restartQuizBtn.addEventListener("click", startQuiz);
  }

  function startQuiz() {
    currentQuestionIndex = 0;
    quizScore = 0;
    hasAnswered = false;
    
    quizStartPanel.classList.add("hidden");
    quizResultsPanel.classList.add("hidden");
    quizPlayPanel.classList.remove("hidden");
    
    showQuestion(currentQuestionIndex);
  }

  function showQuestion(index) {
    if (typeof antigravityData === "undefined" || !antigravityData.quiz || index >= antigravityData.quiz.length) return;
    
    hasAnswered = false;
    quizFeedbackBox.classList.add("hidden");
    quizFeedbackBox.className = "quiz-feedback hidden"; // clear helper classes
    
    const question = antigravityData.quiz[index];
    
    // Progress
    currentQNum.textContent = index + 1;
    const progressPct = ((index + 1) / antigravityData.quiz.length) * 100;
    quizProgressBar.style.width = `${progressPct}%`;
    
    // Text
    quizQuestionText.textContent = question.question;
    
    // Options
    quizOptionsList.innerHTML = "";
    Object.keys(question.options).forEach(key => {
      const optionVal = question.options[key];
      const optItem = document.createElement("div");
      optItem.className = "option-item";
      optItem.setAttribute("data-key", key);
      
      optItem.innerHTML = `
        <span class="option-prefix">${key.toUpperCase()}</span>
        <span>${optionVal}</span>
      `;
      
      optItem.addEventListener("click", () => handleSelectOption(optItem, key, question));
      quizOptionsList.appendChild(optItem);
    });
  }

  function handleSelectOption(element, selectedKey, question) {
    if (hasAnswered) return;
    hasAnswered = true;
    
    const allOptions = quizOptionsList.querySelectorAll(".option-item");
    allOptions.forEach(opt => {
      opt.classList.add("disabled");
      const key = opt.getAttribute("data-key");
      if (key === question.correctAnswer) {
        opt.classList.add("correct");
      }
    });

    if (selectedKey === question.correctAnswer) {
      quizScore++;
      element.classList.add("correct");
      
      feedbackIcon.textContent = "✔️";
      feedbackTitle.textContent = "¡Respuesta Correcta!";
      quizFeedbackBox.classList.add("correct-feedback");
    } else {
      element.classList.add("wrong");
      
      feedbackIcon.textContent = "❌";
      feedbackTitle.textContent = `Incorrecto (Respuesta: ${question.correctAnswer.toUpperCase()})`;
      quizFeedbackBox.classList.add("wrong-feedback");
    }

    feedbackText.textContent = question.explanation;
    quizFeedbackBox.classList.remove("hidden");
    
    // Focus the next button
    nextQuestionBtn.focus();
  }

  function loadNextQuestion() {
    currentQuestionIndex++;
    if (typeof antigravityData !== "undefined" && currentQuestionIndex < antigravityData.quiz.length) {
      showQuestion(currentQuestionIndex);
    } else {
      showResults();
    }
  }

  function showResults() {
    if (typeof antigravityData === "undefined") return;
    quizPlayPanel.classList.add("hidden");
    quizResultsPanel.classList.remove("hidden");
    
    const totalQ = antigravityData.quiz.length;
    resultsScore.textContent = `${quizScore} / ${totalQ}`;
    
    const pct = (quizScore / totalQ) * 100;
    if (pct >= 80) {
      resultsBadge.textContent = "Aprobado";
      resultsBadge.className = "results-badge badge-pass";
      resultsEmoji.textContent = "🏆";
      resultsSummaryText.textContent = "¡Felicidades! Tienes un dominio extraordinario de los conceptos de semiótica cinematográfica y estructuras narrativas del cuaderno.";
    } else if (pct >= 60) {
      resultsBadge.textContent = "Aprobado";
      resultsBadge.className = "results-badge badge-pass";
      resultsEmoji.textContent = "✨";
      resultsSummaryText.textContent = "¡Buen trabajo! Has captado la mayoría de las dinámicas estructurales de las películas de marca. Un repaso rápido te daría la excelencia.";
    } else {
      resultsBadge.textContent = "No Aprobado";
      resultsBadge.className = "results-badge badge-fail";
      resultsEmoji.textContent = "📚";
      resultsSummaryText.textContent = "Necesitas repasar un poco más las notas de tu cuaderno sobre el modelo actancial y el cuadrado semiótico. ¡Inténtalo de nuevo!";
    }
  }
});
