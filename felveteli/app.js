const FB_ROOT = "felveteli_kviz";
const DATA_SCHEMA_VERSION = "2026_v3_modular";

const firebaseConfig = {
  apiKey: "AIzaSyCOFT31YL4V6IqVJDM0DXM1zEmBQTw7eVc",
  authDomain: "multiply-game-ac243.firebaseapp.com",
  databaseURL: "https://multiply-game-ac243-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "multiply-game-ac243",
  storageBucket: "multiply-game-ac243.firebasestorage.app",
  messagingSenderId: "552215757128",
  appId: "1:552215757128:web:a3af6dcc380e65a1f2b37d"
};

let db = null;
let auth = null;
let firebaseReady = false;
try {
  if (window.firebase) {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    db = firebase.database();
    if (firebase.auth) {
      auth = firebase.auth();
    }
    firebaseReady = true;
  }
} catch (e) { console.warn("Firebase init:", e); }

let allTests = {};
let leaderboardData = [];
let currentUser = null;
let authMode = "login";
let currentTest = null;
let currentMode = "practice";
let userAnswers = {};
let checkedQuestions = {};
let questionScores = {};
let essayFeedback = {};
let quizStartTime = null;
let timerInterval = null;

window.addEventListener("DOMContentLoaded", async () => {
  try {
    const saved = localStorage.getItem("fk_logged_user");
    if (saved) currentUser = JSON.parse(saved);
  } catch (e) {}
  updateUserUI();

  allTests = JSON.parse(JSON.stringify(window.DEFAULT_TESTS_2026 || {}));
  renderTestList();

  if (firebaseReady && db) {
    setFbBadge("connecting");
    try {
      const snap = await db.ref(`${FB_ROOT}/feladatsorok`).once("value");
      const ver = (await db.ref(`${FB_ROOT}/schema_version`).once("value")).val();
      if (!snap.val() || ver !== DATA_SCHEMA_VERSION) {
        const merged = snap.val() ? { ...snap.val(), ...allTests } : allTests;
        await db.ref(`${FB_ROOT}/feladatsorok`).set(merged);
        await db.ref(`${FB_ROOT}/schema_version`).set(DATA_SCHEMA_VERSION);
      }

      db.ref(`${FB_ROOT}/feladatsorok`).on("value", (s) => {
        if (s.val()) {
          allTests = s.val();
          renderTestList();
          if (window.teacherUnlocked && window.renderTeacherExistingTests) renderTeacherExistingTests();
        }
      });

      db.ref(`${FB_ROOT}/eredmenyek`).limitToLast(250).on("value", (s) => {
        const raw = s.val() || {};
        leaderboardData = Object.values(raw).sort((a, b) => {
          const pA = a.points / (a.maxPoints || 50), pB = b.points / (b.maxPoints || 50);
          return Math.abs(pB - pA) > 0.001 ? pB - pA : (a.durationSec || 9999) - (b.durationSec || 9999);
        });
        renderLeaderboard();
        renderMyResults();
      });
      setFbBadge("connected");
    } catch (e) {
      console.error(e);
      setFbBadge("offline");
    }
  } else {
    setFbBadge("offline");
  }
});

function setFbBadge(state) {
  const el = document.getElementById("fb-status");
  if (!el) return;
  if (state === "connected") {
    el.className = "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800";
    el.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500"></span> Élő`;
  } else if (state === "connecting") {
    el.className = "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800";
    el.textContent = "...";
  } else {
    el.className = "hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-200 text-slate-700";
    el.textContent = "Helyi";
  }
}

// --- BELÉPÉS & REGISZTRÁCIÓ ---
function openAuthModal(mode = "login") {
  switchAuthMode(mode);
  document.getElementById("auth-error-msg").classList.add("hidden");
  document.getElementById("auth-modal").classList.remove("hidden");
}
function closeAuthModal() { document.getElementById("auth-modal").classList.add("hidden"); }

function switchAuthMode(mode) {
  authMode = mode;
  const isReg = mode === "register";
  document.getElementById("tab-btn-register").className = isReg ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white" : "px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700";
  document.getElementById("tab-btn-login").className = !isReg ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white" : "px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700";
  document.getElementById("auth-gdpr-row").classList.toggle("hidden", !isReg);
  document.getElementById("auth-submit-btn").textContent = isReg ? "Regisztráció és belépés" : "Belépés a fiókba";
}

function toUserKey(nick) { return nick.trim().toLowerCase().replace(/[^a-z0-9\u00e1\u00e9\u00ed\u00f3\u00f6\u0151\u00fa\u00fc\u0171_-]/g, "_"); }

function hashPin(nickKey, pin) {
  const raw = `${nickKey}:${pin}:fk_salt_2026`;
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

async function submitAuthForm() {
  const nick = document.getElementById("auth-nickname").value.trim();
  const pin = document.getElementById("auth-pin").value.trim();
  const errEl = document.getElementById("auth-error-msg");
  errEl.classList.add("hidden");

  if (nick.length < 3 || nick.length > 20) { errEl.textContent = "A becenév legyen 3-20 karakter!"; errEl.classList.remove("hidden"); return; }
  if (!/^\d{4}$/.test(pin)) { errEl.textContent = "A PIN-kód pontosan 4 számjegyből álljon!"; errEl.classList.remove("hidden"); return; }

  const userKey = toUserKey(nick);
  const pinHash = hashPin(userKey, pin);

  try {
    if (authMode === "register") {
      if (!document.getElementById("auth-gdpr-check").checked) { errEl.textContent = "Pipáld be az adatvédelmi nyilatkozatot!"; errEl.classList.remove("hidden"); return; }
      if (firebaseReady && db) {
        const ex = (await db.ref(`${FB_ROOT}/diakok/${userKey}`).once("value")).val();
        if (ex) { errEl.textContent = "Ez a becenév már foglalt!"; errEl.classList.remove("hidden"); return; }
        await db.ref(`${FB_ROOT}/diakok/${userKey}`).set({ nickname: nick, pinHash, createdAt: Date.now() });
      } else {
        const users = JSON.parse(localStorage.getItem("fk_local_users") || "{}");
        if (users[userKey]) { errEl.textContent = "Ez a becenév már foglalt!"; errEl.classList.remove("hidden"); return; }
        users[userKey] = { nickname: nick, pinHash };
        localStorage.setItem("fk_local_users", JSON.stringify(users));
      }
    } else {
      if (firebaseReady && db) {
        const ex = (await db.ref(`${FB_ROOT}/diakok/${userKey}`).once("value")).val();
        if (!ex) { errEl.textContent = "Nincs ilyen becenév. Kattints az Új regisztráció fülre!"; errEl.classList.remove("hidden"); return; }
        if (ex.pinHash !== pinHash) { errEl.textContent = "Hibás PIN-kód!"; errEl.classList.remove("hidden"); return; }
      } else {
        const users = JSON.parse(localStorage.getItem("fk_local_users") || "{}");
        if (!users[userKey] || users[userKey].pinHash !== pinHash) { errEl.textContent = "Hibás becenév vagy PIN-kód!"; errEl.classList.remove("hidden"); return; }
      }
    }
    currentUser = { nickname: nick, userKey };
    localStorage.setItem("fk_logged_user", JSON.stringify(currentUser));
    updateUserUI();
    renderMyResults();
    closeAuthModal();
  } catch (e) {
    errEl.textContent = "Hiba történt a belépés során!";
    errEl.classList.remove("hidden");
  }
}

function logoutStudent() {
  currentUser = null;
  localStorage.removeItem("fk_logged_user");
  updateUserUI();
  renderMyResults();
}

function updateUserUI() {
  const pill = document.getElementById("user-pill-area");
  const hName = document.getElementById("hero-username");
  const hHint = document.getElementById("hero-user-hint");
  const hBtn = document.getElementById("hero-auth-btn");
  if (currentUser) {
    pill.innerHTML = `<div class="flex items-center gap-2 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-xl"><span class="text-xs font-extrabold text-indigo-900">👤 ${escapeHtml(currentUser.nickname)}</span><button onclick="logoutStudent()" class="text-[11px] font-bold text-slate-500 hover:text-rose-600">Kilépés</button></div>`;
    hName.textContent = currentUser.nickname;
    hHint.textContent = "Be vagy lépve! Az eredményeid mentésre kerülnek.";
    hBtn.textContent = "📊 Saját eredményeim";
    hBtn.onclick = () => switchTab("myresults");
  } else {
    pill.innerHTML = `<button onclick="openAuthModal('login')" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Belépés / Regisztráció</button>`;
    hName.textContent = "Vendég (nincs belépve)";
    hHint.textContent = "Lépj be becenévvel és 4 jegyű PIN-nel az eredményeid mentéséhez!";
    hBtn.textContent = "Gyors regisztráció (e-mail nélkül)";
    hBtn.onclick = () => openAuthModal("register");
  }
}

// --- NAVIGÁCIÓ & LISTA ---
function switchTab(tab) {
  ["home", "quiz", "result", "myresults", "leaderboard", "teacher"].forEach(t => document.getElementById(`view-${t}`).classList.add("hidden"));
  document.getElementById(`view-${tab}`).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(b => b.className = "nav-btn px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100");
  const active = document.getElementById(`nav-${tab}`);
  if (active) active.className = "nav-btn px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-indigo-50 text-indigo-700";
  if (tab === "myresults") renderMyResults();
}

function getCategoryLabel(c) {
  return c === "9_evfolyam" ? "9. évfolyam (8. osztályosok)" : (c === "8_osztalyos" ? "8 osztályos gimnázium" : (c === "6_osztalyos" ? "6 osztályos gimnázium" : c));
}

function renderTestList() {
  const catF = document.getElementById("filter-category").value;
  const subF = document.getElementById("filter-subject").value;
  const grid = document.getElementById("test-cards-grid");
  const list = Object.values(allTests).filter(t => (catF === "all" || t.category === catF) && (subF === "all" || t.subject === subF));
  document.getElementById("test-count-badge").textContent = `${list.length} feladatsor`;

  if (!list.length) {
    grid.innerHTML = `<div class="col-span-full bg-white rounded-2xl border border-dashed p-8 text-center text-slate-500">Ebben a kategóriában még nincs feladatsor.</div>`;
    return;
  }

  grid.innerHTML = list.map(t => {
    const isMath = t.subject === "matek";
    return `
      <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="px-2.5 py-1 rounded-lg text-xs font-bold ${isMath ? "bg-blue-100 text-blue-800" : "bg-rose-100 text-rose-800"}">${isMath ? "📐 Matematika" : "📖 Magyar nyelv"}</span>
            <span class="text-xs text-slate-500">${escapeHtml(t.year || "")}</span>
          </div>
          <h4 class="font-bold text-base text-slate-900 mb-1">${escapeHtml(t.title)}</h4>
          <p class="text-xs text-slate-500 mb-4">${getCategoryLabel(t.category)}</p>
        </div>
        <div class="pt-3 border-t flex items-center justify-between">
          <span class="text-xs text-slate-600"><strong>${(t.questions || []).length}</strong> feladat • <strong>${t.maxPoints || 50}</strong> pont</span>
          <button onclick="startQuiz('${escapeJs(t.id)}')" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Indítás →</button>
        </div>
      </div>`;
  }).join("");
}

// --- KVÍZ ---
function startQuiz(testId) {
  const test = allTests[testId];
  if (!test) return;
  currentMode = document.getElementById("selected-mode").value;
  if (currentMode === "exam" && !currentUser) { alert("Verseny módban kérlek lépj be vagy regisztrálj!"); openAuthModal("login"); return; }

  currentTest = test; userAnswers = {}; checkedQuestions = {}; questionScores = {}; essayFeedback = {}; quizStartTime = Date.now();
  document.getElementById("quiz-title").textContent = test.title;
  document.getElementById("quiz-subtitle").textContent = `${getCategoryLabel(test.category)} • ${currentMode === "exam" ? "Verseny mód (45 perc)" : "Gyakorló mód"}`;
  document.getElementById("quiz-max-score").textContent = test.maxPoints || 50;
  document.getElementById("quiz-live-score").textContent = "0";

  if (timerInterval) clearInterval(timerInterval);
  const tBox = document.getElementById("quiz-timer-box");
  if (currentMode === "exam") {
    tBox.classList.remove("hidden"); tBox.classList.add("flex");
    let rem = (test.durationMinutes || 45) * 60;
    const upd = () => document.getElementById("quiz-timer").textContent = `${String(Math.floor(rem / 60)).padStart(2, "0")}:${String(rem % 60).padStart(2, "0")}`;
    upd();
    timerInterval = setInterval(() => { rem--; upd(); if (rem <= 0) { clearInterval(timerInterval); finishQuiz(); } }, 1000);
  } else { tBox.classList.add("hidden"); tBox.classList.remove("flex"); }

  renderQuizNavPills();
  renderQuizQuestions();
  switchTab("quiz");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function exitQuiz() { if (confirm("Biztosan kilépsz?")) { if (timerInterval) clearInterval(timerInterval); switchTab("home"); } }

function renderQuizNavPills() {
  document.getElementById("quiz-nav-pills").innerHTML = (currentTest.questions || []).map(q => {
    let cls = "bg-slate-100 text-slate-700";
    if (checkedQuestions[q.id]) {
      const g = questionScores[q.id] || 0;
      cls = g >= q.points ? "bg-emerald-600 text-white" : (g > 0 ? "bg-amber-500 text-white" : "bg-rose-600 text-white");
    }
    return `<a href="#q-card-${q.id}" class="px-3 py-1.5 rounded-lg text-xs font-bold ${cls}">${q.number}.</a>`;
  }).join("");
}

function renderQuizQuestions() {
  document.getElementById("quiz-questions-container").innerHTML = (currentTest.questions || []).map(q => {
    const isChk = !!checkedQuestions[q.id];
    const subs = q.subquestions || [];
    const gridCls = subs.length >= 2 ? "grid grid-cols-1 md:grid-cols-2 gap-3" : "space-y-3";
    const imgHtml = q.image ? `<div class="my-3 bg-slate-50 border rounded-xl p-3 flex flex-col items-center"><img src="${q.image}" onclick="zoomImage('${escapeJs(q.image)}')" class="max-h-56 object-contain cursor-zoom-in" /><span class="text-[11px] text-slate-400 mt-1">🔍 Kattints a nagyításhoz</span></div>` : "";

    let body = "";
    if (q.isEssay) {
      const val = userAnswers[q.id] || "";
      const fb = essayFeedback[q.id];
      body = `
        <textarea rows="6" oninput="userAnswers['${q.id}']=this.value" class="w-full p-3 rounded-xl border text-sm" placeholder="Írd ide a fogalmazásodat (10-12 mondat)...">${escapeHtml(val)}</textarea>
        <div class="mt-2 flex justify-end"><button onclick="evaluateEssayWithAI('${q.id}')" class="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">Fogalmazás értékelése</button></div>
        ${fb ? `<div class="mt-2 p-3 rounded-xl bg-indigo-50 text-xs"><strong>${fb.score}/${q.points} pont:</strong> ${escapeHtml(fb.comment)}</div>` : ""}`;
    } else {
      body = `<div class="${gridCls}">` + subs.map(s => {
        const cur = userAnswers[s.id] || "";
        const res = isChk ? evaluateSubquestion(s, cur) : null;
        let bCls = "border-slate-200 bg-slate-50/60", tag = "";
        if (isChk) {
          if (res.correct) { bCls = "border-emerald-300 bg-emerald-50"; tag = `<span class="text-xs font-bold text-emerald-700">✔ +${s.points}p</span>`; }
          else { bCls = "border-rose-300 bg-rose-50"; tag = `<span class="text-xs font-bold text-rose-700">✕ ${escapeHtml(s.type === "choice" ? s.answer : (s.answers?.[0] || ""))}</span>`; }
        }
        const ctrl = s.type === "choice"
          ? `<div class="flex flex-wrap gap-1.5 mt-2">${(s.options || []).map(o => `<button type="button" onclick="userAnswers['${s.id}']='${escapeJs(o)}';renderQuizQuestions()" class="px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${cur === o ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700"}">${escapeHtml(o)}</button>`).join("")}</div>`
          : `<input type="text" value="${escapeHtml(cur)}" oninput="userAnswers['${s.id}']=this.value" class="mt-2 w-full px-3 py-1.5 rounded-lg border bg-white text-sm" placeholder="Válasz..." />`;
        return `<div class="p-3.5 rounded-xl border ${bCls} flex flex-col justify-between"><div class="flex justify-between gap-2"><label class="text-sm font-semibold">${escapeHtml(s.label)}</label>${tag}</div>${ctrl}</div>`;
      }).join("") + `</div>`;
    }

    return `
      <div id="q-card-${q.id}" class="bg-white rounded-2xl border p-5 shadow-sm scroll-mt-28">
        <div class="flex justify-between mb-2">
          <div><span class="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">${q.number}. feladat</span> <span class="text-xs text-slate-500 ml-1">${escapeHtml(q.topic || "")}</span></div>
          <span class="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-bold">${q.points} pont</span>
        </div>
        <p class="text-sm sm:text-base font-medium whitespace-pre-line mb-3">${escapeHtml(q.prompt)}</p>
        ${imgHtml}${body}
        ${(!q.isEssay && currentMode === "practice") ? `<div class="mt-4 pt-3 border-t flex justify-between items-center"><span class="text-xs text-slate-500">${isChk ? `Pont: ${questionScores[q.id] || 0}/${q.points}` : ""}</span><button onclick="checkSingleQuestion('${q.id}')" class="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs">✓ Ellenőrzés</button></div>` : ""}
        ${(isChk && q.explanation) ? `<div class="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950"><strong>💡 Megoldás:</strong> ${escapeHtml(q.explanation)}</div>` : ""}
      </div>`;
  }).join("");
}

function norm(s) {
  return String(s || "").trim().toLowerCase().replace(/\s+/g, "").replace(/\u00b0/g, "");
}

function evaluateSubquestion(s, v) {
  const nv = norm(v);
  if (!nv) return { correct: false };
  return s.type === "choice" ? { correct: norm(s.answer) === nv } : { correct: (s.answers || []).map(norm).includes(nv) };
}

function checkSingleQuestion(qId) {
  const q = (currentTest.questions || []).find(i => i.id === qId);
  if (!q) return;
  let pts = 0; const used = new Set();
  (q.subquestions || []).forEach(s => {
    const raw = userAnswers[s.id] || "";
    if (evaluateSubquestion(s, raw).correct) {
      if (q.id === "m3") { const n = norm(raw); if (!used.has(n)) { used.add(n); pts += Number(s.points || 0); } }
      else pts += Number(s.points || 0);
    }
  });
  questionScores[q.id] = Math.min(q.points, Math.round(pts * 10) / 10);
  checkedQuestions[q.id] = true;
  document.getElementById("quiz-live-score").textContent = (Math.round(Object.values(questionScores).reduce((a, b) => a + b, 0) * 10) / 10).toString();
  renderQuizNavPills(); renderQuizQuestions();
}

function evaluateEssayWithAI(qId) {
  const q = (currentTest.questions || []).find(i => i.id === qId);
  const text = (userAnswers[qId] || "").trim();
  const sents = text ? text.split(/[.!?]+/).filter(s => s.trim().length > 2) : [];
  if (sents.length < 4) essayFeedback[qId] = { score: 0, comment: "4 mondatnál rövidebb fogalmazásra 0 pont adható." };
  else {
    let sc = 4 + (sents.length >= 10 && sents.length <= 14 ? 3 : 1) + (/(előny|mellett)/i.test(text) && /(hátrány|ellen)/i.test(text) ? 2 : 0) + (/(én|nekem|élmény|moziban)/i.test(text) ? 1 : 0);
    essayFeedback[qId] = { score: Math.min(q.points, sc), comment: `Mondatszám: ${sents.length}. A hivatalos szempontok alapján értékelve.` };
  }
  questionScores[qId] = essayFeedback[qId].score; checkedQuestions[qId] = true;
  document.getElementById("quiz-live-score").textContent = (Math.round(Object.values(questionScores).reduce((a, b) => a + b, 0) * 10) / 10).toString();
  renderQuizNavPills(); renderQuizQuestions();
}

async function finishQuiz() {
  if (timerInterval) clearInterval(timerInterval);
  (currentTest.questions || []).forEach(q => { if (!checkedQuestions[q.id]) q.isEssay ? evaluateEssayWithAI(q.id) : checkSingleQuestion(q.id); });
  const tot = Math.round(Object.values(questionScores).reduce((a, b) => a + b, 0) * 10) / 10;
  const max = currentTest.maxPoints || 50;
  const dur = Math.max(1, Math.round((Date.now() - quizStartTime) / 1000));
  document.getElementById("result-subheading").textContent = currentTest.title;
  document.getElementById("result-points").textContent = `${tot} / ${max}`;
  document.getElementById("result-percent").textContent = `${Math.round((tot / max) * 100)}%`;
  document.getElementById("result-time").textContent = `${String(Math.floor(dur / 60)).padStart(2, "0")}:${String(dur % 60).padStart(2, "0")}`;

  document.getElementById("result-topic-bars").innerHTML = (currentTest.questions || []).map(q => {
    const g = questionScores[q.id] || 0, p = Math.round((g / q.points) * 100);
    return `<div><div class="flex justify-between text-xs font-semibold mb-1"><span>${q.number}. ${escapeHtml(q.topic)}</span><span>${g}/${q.points}p (${p}%)</span></div><div class="w-full h-2 bg-slate-200 rounded-full"><div class="${p >= 80 ? "bg-emerald-500" : (p >= 50 ? "bg-amber-500" : "bg-rose-500")} h-full rounded-full" style="width:${p}%"></div></div></div>`;
  }).join("");

  if (firebaseReady && db && currentUser) {
    try { await db.ref(`${FB_ROOT}/eredmenyek`).push({ studentName: currentUser.nickname, userKey: currentUser.userKey, testId: currentTest.id, testTitle: currentTest.title, category: currentTest.category, subject: currentTest.subject, mode: currentMode, points: tot, maxPoints: max, durationSec: dur, timestamp: Date.now() }); } catch (e) {}
  }
  switchTab("result");
}

function renderMyResults() {
  const g = document.getElementById("myresults-guest-notice"), c = document.getElementById("myresults-content");
  if (!currentUser) { g.classList.remove("hidden"); c.classList.add("hidden"); return; }
  g.classList.add("hidden"); c.classList.remove("hidden");
  document.getElementById("myresults-name").textContent = currentUser.nickname;
  const mine = leaderboardData.filter(r => r.userKey === currentUser.userKey || r.studentName === currentUser.nickname).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  document.getElementById("my-stat-count").textContent = mine.length;
  document.getElementById("my-stat-avg").textContent = mine.length ? `${Math.round(mine.reduce((s, r) => s + (r.points / (r.maxPoints || 50)) * 100, 0) / mine.length)}%` : "0%";
  document.getElementById("myresults-tbody").innerHTML = mine.length ? mine.map(r => `<tr><td class="py-3 px-4 text-xs text-slate-500">${new Date(r.timestamp || 0).toLocaleDateString("hu-HU")}</td><td class="py-3 px-4 text-xs font-semibold">${escapeHtml(r.testTitle)}</td><td class="py-3 px-4 text-xs">${r.mode === "exam" ? "⏱ Verseny" : "📝 Gyakorló"}</td><td class="py-3 px-4 font-bold text-indigo-700">${r.points}/${r.maxPoints}</td><td class="py-3 px-4 font-bold text-emerald-700">${Math.round((r.points / (r.maxPoints || 50)) * 100)}%</td><td class="py-3 px-4 font-mono text-xs">${Math.floor((r.durationSec || 0) / 60)}p</td></tr>`).join("") : `<tr><td colspan="6" class="py-6 text-center text-slate-400">Még nincs mentett eredményed.</td></tr>`;
}

function renderLeaderboard() {
  const subF = document.getElementById("lb-filter-subject").value, catF = document.getElementById("lb-filter-category").value;
  const list = leaderboardData.filter(r => (subF === "all" || r.subject === subF) && (catF === "all" || r.category === catF));
  document.getElementById("leaderboard-tbody").innerHTML = list.length ? list.slice(0, 30).map((r, i) => `<tr><td class="py-3 px-4 font-bold">${i < 3 ? ["🥇", "🥈", "🥉"][i] : `${i + 1}.`}</td><td class="py-3 px-4 font-semibold">${escapeHtml(r.studentName)}</td><td class="py-3 px-4 text-xs text-slate-600">${escapeHtml(r.testTitle)}</td><td class="py-3 px-4 text-xs">${r.mode === "exam" ? "⏱ Verseny" : "📝 Gyakorló"}</td><td class="py-3 px-4 font-extrabold text-indigo-700">${r.points}/${r.maxPoints}</td><td class="py-3 px-4 font-mono text-xs">${Math.floor((r.durationSec || 0) / 60)}p</td><td class="py-3 px-4 text-xs text-slate-400">${new Date(r.timestamp || 0).toLocaleDateString("hu-HU")}</td></tr>`).join("") : `<tr><td colspan="7" class="py-6 text-center text-slate-400">Még nincs rögzített eredmény.</td></tr>`;
}

function zoomImage(src) {
  document.getElementById("image-zoom-content").innerHTML = `<img src="${src}" class="max-h-[80vh] object-contain rounded" />`;
  document.getElementById("image-zoom-modal").classList.remove("hidden");
}
function escapeHtml(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function escapeJs(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/'/g, "\\'"); }
