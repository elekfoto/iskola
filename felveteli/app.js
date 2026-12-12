const FB_ROOT = "felveteli_kviz";
const DATA_SCHEMA_VERSION = "2026_v3_modular";

const firebaseConfig = {
  apiKey: "AIzaSyC0FT31YL4V6IqVJDM0DXM1zEmBQTw7eVc",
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
      const snap = await db.ref(`${FB_ROOT}/feladatsorok`).once("value"); const ver = (await db.ref(`${FB_ROOT}/schema_version`).once("value")).val();
      if (!snap.val() || ver !== DATA_SCHEMA_VERSION) {
        const merged = snap.val() ? { ...snap.val(), ...allTests } : allTests;
        await db.ref(`${FB_ROOT}/feladatsorok`).set(merged); await db.ref(`${FB_ROOT}/schema_version`).set(DATA_SCHEMA_VERSION);
      }

      db.ref(`${FB_ROOT}/feladatsorok`).on("value", (s) => { if (s.val()) { allTests = s.val(); renderTestList(); if (window.teacherUnlocked && window.renderTeacherExistingTests) renderTeacherExistingTests(); } });  db.ref(`${FB_ROOT}/eredmenyek`).limitToLast(250).on("value", (s) => {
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

function toUserKey(nick) { return nick.trim().toLowerCase().replace(/[^a-z0-9áéíóöőúüű_-]/g, "_"); }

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

  if (nick.length < 3 || nick.length > 20) { errEl.textContent = "A becenév legyen 3–20 karakter!"; errEl.classList.remove("hidden"); return; }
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
        if (!ex) { errEl.textContent = "Nincs ilyen becenév. Kattints az „Új regisztráció” fülre!"; errEl.classList.remove("hidden"); return; }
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
  ["home", "quiz", "result", "myresults", "leaderboard", "teacher"].forEach(t => document.getElementById(`view-${t}`).classList.add("hidden")); document.getElementById(`view-${tab}`).classList.remove("hidden");
  document.querySelectorAll(".nav-btn").forEach(b => b.className = "nav-btn px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-600 hover:bg-slate-100");
  const active = document.getElementById(`nav-${tab}`); if (active) active.className = "nav-btn px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-indigo-50 text-indigo-700"; if (tab === "myresults") renderMyResults(); }  function getCategoryLabel(c) { return c === "9_evfolyam" ? "9. évfolyam (8. osztályosok)" : (c === "8_osztalyos" ? "8 osztályos gimnázium" : (c === "6_osztalyos" ? "6 osztályos gimnázium" : c)); }  function renderTestList() { const catF = document.getElementById("filter-category").value; const subF = document.getElementById("filter-subject").value; const grid = document.getElementById("test-cards-grid"); const list = Object.values(allTests).filter(t => (catF === "all" \vert{}\vert{} t.category === catF) && (subF === "all" \vert{}\vert{} t.subject === subF)); document.getElementById("test-count-badge").textContent = `${list.length} feladatsor`;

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
          <span class="text-xs text-slate-600"><strong>${(t.questions \vert{}\vert{} []).length}</strong> feladat • <strong>${t.maxPoints || 50}</strong> pont</span>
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
  document.getElementById("quiz-subtitle").textContent = `${getCategoryLabel(test.category)} •${currentMode === "exam" ? "Verseny mód (45 perc)" : "Gyakorló mód"}`;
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
    const imgHtml = q.image ? `<div class="my-3 bg-slate-50 border rounded-xl p-3 flex flex-col items-center"><img src="${q.image}" onclick="zoom
