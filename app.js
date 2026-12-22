const state = {
  exam: localStorage.getItem("marks_exam") || "JEE",
  theme: localStorage.getItem("marks_theme") || "dark",
  view: "home",
  solved: JSON.parse(localStorage.getItem("marks_solved") || "{}"),
  bookmarks: JSON.parse(localStorage.getItem("marks_bookmarks") || "[]"),
  mistakes: JSON.parse(localStorage.getItem("marks_mistakes") || "[]"),
  streak: Number(localStorage.getItem("marks_streak") || "1"),
  pyqFilter: {
    subject: "ALL",
    difficulty: "ALL",
    year: "ALL",
  },
  mock: null,
};

function saveState() {
  localStorage.setItem("marks_exam", state.exam);
  localStorage.setItem("marks_theme", state.theme);
  localStorage.setItem("marks_solved", JSON.stringify(state.solved));
  localStorage.setItem("marks_bookmarks", JSON.stringify(state.bookmarks));
  localStorage.setItem("marks_mistakes", JSON.stringify(state.mistakes));
  localStorage.setItem("marks_streak", String(state.streak));
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme);
  document.getElementById("themeToggle").textContent =
    state.theme === "dark" ? "☀️" : "🌙";
}

function getExamQuestions() {
  return APP_DATA.questions.filter((q) => q.exam === state.exam);
}

function toggleBookmark(qid) {
  const idx = state.bookmarks.indexOf(qid);
  if (idx >= 0) state.bookmarks.splice(idx, 1);
  else state.bookmarks.push(qid);
  saveState();
  render();
}

function openModal(title, html) {
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  document.getElementById("modalOverlay").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
}

function renderHome() {
  const qs = getExamQuestions();
  const solvedIds = Object.keys(state.solved).filter((id) =>
    qs.some((q) => q.id === id)
  );
  const correctCount = solvedIds.filter(
    (id) => state.solved[id].isCorrect
  ).length;
  const accuracy = solvedIds.length
    ? Math.round((correctCount / solvedIds.length) * 100)
    : 0;
  const dailyGoalPct = Math.min(100, Math.round((solvedIds.length / 30) * 100));
  const course = APP_DATA.courses.find((c) => c.exam === state.exam) || APP_DATA.courses[0];
  const digitalBooks = APP_DATA.books.filter((b) => b.category === "digital");
  const subjectBooks = APP_DATA.books.filter((b) => b.category === "subject");

  return `
    <div class="card" style="margin-bottom: 16px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div>
          <div class="stat-label">🎯 My Daily Goal</div>
          <div style="font-size: 18px; font-weight: 700;">${solvedIds.length} / 30 Qs</div>
        </div>
        <div class="badge badge-success">🔥 ${state.streak} Day Streak • ${accuracy}% Accuracy</div>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${dailyGoalPct}%"></div></div>
    </div>

    <div class="card" style="margin-bottom: 16px; border-color: var(--primary);">
      <span class="badge" style="margin-bottom:8px;">FREE UNLOCKED COURSE</span>
      <h3 style="margin-bottom: 8px;">${course.title}</h3>
      <ul class="muted" style="padding-left: 18px; margin-bottom: 12px;">
        ${course.bullets.map((b) => `<li>${b}</li>`).join("")}
      </ul>
      <button class="btn" onclick="switchView('courses')">View Course →</button>
      <div class="muted" style="margin-top: 10px; color: #f87171;">Top Review: ${course.review}</div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
      <h3>📖 Most Imp Digital Books</h3>
      <button class="btn btn-sm btn-outline" onclick="switchView('books')">VIEW ALL</button>
    </div>
    <div class="book-shelf" style="margin-bottom: 18px;">
      ${digitalBooks.map(renderBookCard).join("")}
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 10px;">
      <h3>🧪 Most Imp Subject-wise Qs Banks</h3>
      <button class="btn btn-sm btn-outline" onclick="switchView('books')">VIEW ALL</button>
    </div>
    <div class="book-shelf">
      ${subjectBooks.map(renderBookCard).join("")}
    </div>
  `;
}

function renderBookCard(b) {
  return `
    <div class="book-card" onclick="openBook('${b.id}')">
      <div class="book-cover" style="background:${b.color};">
        <span style="font-size:11px; opacity:0.9;">MARKS FREE</span>
        <span style="font-size:16px; line-height:1.2;">${b.title}</span>
      </div>
      <div class="book-info">
        <div style="font-weight:600;">${b.title}</div>
        <div class="muted">${b.subtitle}</div>
      </div>
    </div>
  `;
}

function openBook(bookId) {
  const book = APP_DATA.books.find((b) => b.id === bookId);
  if (!book) return;
  state.pyqFilter.subject = book.subject || "ALL";
  switchView("pyq");
}

function renderCourses() {
  const courses = APP_DATA.courses.filter((c) => c.exam === state.exam);
  return `
    <div class="grid" style="gap: 16px;">
      ${courses
        .map(
          (c) => `
        <div class="card">
          <span class="badge badge-success" style="margin-bottom: 8px;">ALL LECTURES & DPPs FREE</span>
          <h3 style="margin-bottom: 8px;">${c.title}</h3>
          <ul class="muted" style="padding-left: 18px; margin-bottom: 14px;">
            ${c.bullets.map((b) => `<li>${b}</li>`).join("")}
          </ul>
          <h4 style="margin-bottom: 8px;">Course Modules</h4>
          <div class="grid" style="gap: 8px;">
            ${c.modules
              .map(
                (m) => `
              <div class="card" style="background:var(--surface-2); display:flex; justify-content:space-between; align-items:center;">
                <div>
                  <div style="font-weight:600;">${m.title}</div>
                  <div class="muted">${m.type}</div>
                </div>
                <button class="btn btn-sm" onclick="switchView('pyq')">Practice DPP</button>
              </div>`
              )
              .join("")}
          </div>
        </div>`
        )
        .join("")}
    </div>
  `;
}

function renderBooks() {
  return `
    <h3 style="margin-bottom: 10px;">📖 Most Imp Digital Books</h3>
    <div class="book-shelf" style="margin-bottom: 20px;">
      ${APP_DATA.books.filter((b) => b.category === "digital").map(renderBookCard).join("")}
    </div>
    <h3 style="margin-bottom: 10px;">🧪 Subject-wise Qs Banks</h3>
    <div class="book-shelf">
      ${APP_DATA.books.filter((b) => b.category === "subject").map(renderBookCard).join("")}
    </div>
  `;
}

function renderQuestionCard(q, index) {
  const attempt = state.solved[q.id];
  const isBookmarked = state.bookmarks.includes(q.id);

  const optionsHtml = q.options
    .map((opt, i) => {
      let cls = "option-btn";
      if (attempt) {
        if (i === q.correct) cls += " correct";
        else if (i === attempt.selected) cls += " incorrect";
      }
      return `<button class="${cls}" onclick="answerPyq('${q.id}', ${i})">${String.fromCharCode(65 + i)}. ${opt}</button>`;
    })
    .join("");

  return `
    <div class="question-card">
      <div class="question-meta">
        <div>
          <span class="badge">${q.subject}</span>
          <span class="badge">${q.chapter}</span>
          <span class="badge badge-warning">${q.year} • ${q.difficulty}</span>
        </div>
        <button class="btn btn-sm btn-outline" onclick="toggleBookmark('${q.id}')">
          ${isBookmarked ? "🔖 Bookmarked" : "🏷️ Bookmark"}
        </button>
      </div>
      <div class="question-text">Q${index + 1}. ${q.text}</div>
      <div class="options-list">${optionsHtml}</div>
      <div class="question-actions">
        ${
          attempt
            ? `<span class="badge ${attempt.isCorrect ? "badge-success" : "badge-danger"}">
                ${attempt.isCorrect ? "Correct (+4)" : "Incorrect (-1)"}
              </span>`
            : `<span class="muted">Select an option to check</span>`
        }
        <button class="btn btn-sm btn-outline" onclick="showSolutionModal('${q.id}')">💡 View Solution</button>
      </div>
      ${
        attempt
          ? `<div class="solution-box"><strong>Solution:</strong> ${q.solution}</div>`
          : ""
      }
    </div>
  `;
}

function answerPyq(qid, selectedIdx) {
  const q = APP_DATA.questions.find((item) => item.id === qid);
  if (!q) return;
  const isCorrect = selectedIdx === q.correct;
  state.solved[qid] = { selected: selectedIdx, isCorrect };
  if (!isCorrect && !state.mistakes.includes(qid)) {
    state.mistakes.push(qid);
  }
  saveState();
  render();
}

function showSolutionModal(qid) {
  const q = APP_DATA.questions.find((item) => item.id === qid);
  if (!q) return;
  openModal(
    `${q.subject} • ${q.chapter} (${q.year})`,
    `<p style="margin-bottom: 12px;"><strong>Question:</strong> ${q.text}</p>
     <p style="margin-bottom: 12px;"><strong>Correct Answer:</strong> ${String.fromCharCode(65 + q.correct)}. ${q.options[q.correct]}</p>
     <div class="solution-box"><strong>Step-by-step Solution:</strong><br/>${q.solution}</div>`
  );
}

function renderPyq() {
  const subjects = APP_DATA.exams[state.exam].subjects;
  const qs = getExamQuestions().filter((q) => {
    if (state.pyqFilter.subject !== "ALL" && q.subject !== state.pyqFilter.subject)
      return false;
    if (
      state.pyqFilter.difficulty !== "ALL" &&
      q.difficulty !== state.pyqFilter.difficulty
    )
      return false;
    if (state.pyqFilter.year !== "ALL" && q.year !== state.pyqFilter.year)
      return false;
    return true;
  });

  return `
    <div class="filter-bar">
      <select class="select-input" onchange="updatePyqFilter('subject', this.value)">
        <option value="ALL">All Subjects</option>
        ${subjects
          .map(
            (s) =>
              `<option value="${s}" ${state.pyqFilter.subject === s ? "selected" : ""}>${s}</option>`
          )
          .join("")}
      </select>
      <select class="select-input" onchange="updatePyqFilter('difficulty', this.value)">
        <option value="ALL">All Difficulties</option>
        ${["Easy", "Medium", "Hard"]
          .map(
            (d) =>
              `<option value="${d}" ${state.pyqFilter.difficulty === d ? "selected" : ""}>${d}</option>`
          )
          .join("")}
      </select>
      <select class="select-input" onchange="updatePyqFilter('year', this.value)">
        <option value="ALL">All Years</option>
        ${["2024", "2023", "2022"]
          .map(
            (y) =>
              `<option value="${y}" ${state.pyqFilter.year === y ? "selected" : ""}>${y}</option>`
          )
          .join("")}
      </select>
    </div>
    ${
      qs.length
        ? qs.map((q, idx) => renderQuestionCard(q, idx)).join("")
        : `<div class="card">No questions match the selected filters.</div>`
    }
  `;
}

function updatePyqFilter(key, value) {
  state.pyqFilter[key] = value;
  render();
}

function startMockTest() {
  const subject = document.getElementById("mockSubject").value;
  const count = Number(document.getElementById("mockCount").value);
  let pool = getExamQuestions();
  if (subject !== "ALL") pool = pool.filter((q) => q.subject === subject);
  const selected = pool.slice(0, count);
  if (!selected.length) return;

  state.mock = {
    questions: selected,
    answers: {},
    current: 0,
    secondsLeft: selected.length * 120,
    submitted: false,
  };
  if (window.mockTimer) clearInterval(window.mockTimer);
  window.mockTimer = setInterval(() => {
    if (!state.mock || state.mock.submitted) {
      clearInterval(window.mockTimer);
      return;
    }
    state.mock.secondsLeft--;
    if (state.mock.secondsLeft <= 0) {
      submitMockTest();
    } else {
      const el = document.getElementById("mockTimerDisplay");
      if (el) el.textContent = formatTime(state.mock.secondsLeft);
    }
  }, 1000);
  render();
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function selectMockOption(qid, idx) {
  if (!state.mock || state.mock.submitted) return;
  state.mock.answers[qid] = idx;
  render();
}

function submitMockTest() {
  if (!state.mock) return;
  state.mock.submitted = true;
  if (window.mockTimer) clearInterval(window.mockTimer);

  state.mock.questions.forEach((q) => {
    const ans = state.mock.answers[q.id];
    if (ans !== undefined && ans !== q.correct && !state.mistakes.includes(q.id)) {
      state.mistakes.push(q.id);
    }
  });
  saveState();
  render();
}

function renderMock() {
  if (!state.mock) {
    const subjects = APP_DATA.exams[state.exam].subjects;
    return `
      <div class="card" style="max-width: 520px;">
        <h3 style="margin-bottom: 12px;">⏱️ Create Custom Mock Test</h3>
        <div class="grid" style="gap: 12px;">
          <label>
            <div class="muted" style="margin-bottom: 4px;">Subject</div>
            <select id="mockSubject" class="select-input" style="width: 100%;">
              <option value="ALL">Full Syllabus (${state.exam})</option>
              ${subjects.map((s) => `<option value="${s}">${s}</option>`).join("")}
            </select>
          </label>
          <label>
            <div class="muted" style="margin-bottom: 4px;">Number of Questions</div>
            <select id="mockCount" class="select-input" style="width: 100%;">
              <option value="3">3 Questions (6 mins)</option>
              <option value="5">5 Questions (10 mins)</option>
              <option value="10">10 Questions (20 mins)</option>
            </select>
          </label>
          <button class="btn" onclick="startMockTest()">Start Mock Test</button>
        </div>
      </div>
    `;
  }

  if (state.mock.submitted) {
    let score = 0;
    let correct = 0;
    let incorrect = 0;
    state.mock.questions.forEach((q) => {
      const ans = state.mock.answers[q.id];
      if (ans === undefined) return;
      if (ans === q.correct) {
        score += 4;
        correct++;
      } else {
        score -= 1;
        incorrect++;
      }
    });
    const maxScore = state.mock.questions.length * 4;

    return `
      <div class="card" style="margin-bottom: 16px;">
        <h3>📊 Mock Test Result</h3>
        <div class="grid grid-4" style="margin-top: 12px;">
          <div><div class="stat-label">Score</div><div class="stat-value">${score} / ${maxScore}</div></div>
          <div><div class="stat-label">Correct (+4)</div><div class="stat-value" style="color: var(--success);">${correct}</div></div>
          <div><div class="stat-label">Incorrect (-1)</div><div class="stat-value" style="color: var(--danger);">${incorrect}</div></div>
          <div><div class="stat-label">Unattempted</div><div class="stat-value">${state.mock.questions.length - correct - incorrect}</div></div>
        </div>
        <button class="btn" style="margin-top: 14px;" onclick="state.mock=null; render();">Take Another Test</button>
      </div>
      ${state.mock.questions
        .map(
          (q, i) => `
        <div class="question-card">
          <div class="question-text">Q${i + 1}. ${q.text}</div>
          <p class="muted">Your Answer: ${
            state.mock.answers[q.id] !== undefined
              ? String.fromCharCode(65 + state.mock.answers[q.id])
              : "Not Attempted"
          } | Correct: ${String.fromCharCode(65 + q.correct)}</p>
          <div class="solution-box"><strong>Solution:</strong> ${q.solution}</div>
        </div>`
        )
        .join("")}
    `;
  }

  const q = state.mock.questions[state.mock.current];
  const selected = state.mock.answers[q.id];

  return `
    <div class="grid grid-2" style="grid-template-columns: 2fr 1fr;">
      <div class="question-card">
        <div class="question-meta">
          <span class="badge">Question ${state.mock.current + 1} of ${state.mock.questions.length}</span>
          <span class="badge badge-warning">⏱️ <span id="mockTimerDisplay">${formatTime(state.mock.secondsLeft)}</span></span>
        </div>
        <div class="question-text">${q.text}</div>
        <div class="options-list">
          ${q.options
            .map(
              (opt, i) => `
            <button class="option-btn ${selected === i ? "selected" : ""}" onclick="selectMockOption('${q.id}', ${i})">
              ${String.fromCharCode(65 + i)}. ${opt}
            </button>`
            )
            .join("")}
        </div>
        <div class="question-actions">
          <button class="btn btn-outline btn-sm" onclick="state.mock.current = Math.max(0, state.mock.current - 1); render();">Previous</button>
          <button class="btn btn-outline btn-sm" onclick="state.mock.current = Math.min(state.mock.questions.length - 1, state.mock.current + 1); render();">Next</button>
          <button class="btn btn-success btn-sm" onclick="submitMockTest()">Submit Test</button>
        </div>
      </div>

      <div class="card">
        <h4>Question Palette</h4>
        <div class="palette-grid">
          ${state.mock.questions
            .map(
              (item, idx) => `
            <button class="palette-item ${state.mock.answers[item.id] !== undefined ? "answered" : ""} ${idx === state.mock.current ? "current" : ""}"
              onclick="state.mock.current=${idx}; render();">
              ${idx + 1}
            </button>`
            )
            .join("")}
        </div>
      </div>
    </div>
  `;
}

function renderFormulas() {
  const subjects = APP_DATA.exams[state.exam].subjects;
  const cards = APP_DATA.formulas.filter((f) => subjects.includes(f.subject));
  return `
    <div class="grid grid-2">
      ${cards
        .map(
          (f) => `
        <div class="card">
          <div style="margin-bottom: 8px;">
            <span class="badge">${f.subject}</span>
            <span class="badge badge-success">${f.chapter}</span>
          </div>
          <h3 style="margin-bottom: 8px;">${f.title}</h3>
          <div class="solution-box" style="margin-top: 0; font-family: monospace; font-size: 14px;">
            ${f.formula}
          </div>
          <p class="muted" style="margin-top: 8px;">💡 ${f.note}</p>
        </div>`
        )
        .join("")}
    </div>
  `;
}

function renderNotebook() {
  const bookmarkedQs = APP_DATA.questions.filter((q) =>
    state.bookmarks.includes(q.id)
  );
  const mistakeQs = APP_DATA.questions.filter((q) =>
    state.mistakes.includes(q.id)
  );

  return `
    <div class="grid" style="gap: 18px;">
      <div>
        <h3 style="margin-bottom: 10px;">❌ Mistake Notebook (${mistakeQs.length})</h3>
        ${
          mistakeQs.length
            ? mistakeQs.map((q, i) => renderQuestionCard(q, i)).join("")
            : `<div class="card muted">No mistakes recorded yet. Keep practicing!</div>`
        }
      </div>
      <div>
        <h3 style="margin-bottom: 10px;">🔖 Bookmarked Questions (${bookmarkedQs.length})</h3>
        ${
          bookmarkedQs.length
            ? bookmarkedQs.map((q, i) => renderQuestionCard(q, i)).join("")
            : `<div class="card muted">No bookmarked questions yet.</div>`
        }
      </div>
    </div>
  `;
}

function switchView(view) {
  state.view = view;
  document.querySelectorAll(".nav-tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
  render();
}

function render() {
  const main = document.getElementById("mainContent");
  if (state.view === "home") main.innerHTML = renderHome();
  else if (state.view === "courses") main.innerHTML = renderCourses();
  else if (state.view === "books") main.innerHTML = renderBooks();
  else if (state.view === "pyq") main.innerHTML = renderPyq();
  else if (state.view === "mock") main.innerHTML = renderMock();
  else if (state.view === "formulas") main.innerHTML = renderFormulas();
  else if (state.view === "notebook") main.innerHTML = renderNotebook();
}

document.getElementById("examSwitcher").value = state.exam;
document.getElementById("examSwitcher").addEventListener("change", (e) => {
  state.exam = e.target.value;
  state.pyqFilter.subject = "ALL";
  state.mock = null;
  saveState();
  render();
});

document.getElementById("themeToggle").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  applyTheme();
});

document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("modalClose").addEventListener("click", closeModal);
document.getElementById("modalOverlay").addEventListener("click", (e) => {
  if (e.target.id === "modalOverlay") closeModal();
});

applyTheme();
render();
