window.teacherUnlocked = false;
let uploadedWorksheetFile = null;
let uploadedKeyFile = null;
let pdfDocProxy = null;
let pdfCurrentPage = 1;
let pdfTargetQuestionIndex = null;
let draftTest = null;
let cropState = { isDragging: false, startX: 0, startY: 0, rect: null };

async function unlockTeacher() {
  if (!auth) {
    alert("A Firebase Authentication nincs betöltve!");
    return;
  }
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    await auth.signInWithPopup(provider);
  } catch (err) {
    alert("Sikertelen Google belépés: " + err.message);
  }
}

function lockTeacher() {
  if (auth) auth.signOut();
}

if (auth) {
  auth.onAuthStateChanged((user) => {
    window.teacherUnlocked = !!user;
    const lockBox = document.getElementById("teacher-lock-box");
    const panel = document.getElementById("teacher-panel");
    const emailEl = document.getElementById("teacher-logged-email");
    if (lockBox && panel) {
      lockBox.classList.toggle("hidden", !!user);
      panel.classList.toggle("hidden", !user);
    }
    if (emailEl) {
      emailEl.textContent = user ? `Bejelentkezve: ${user.email}` : "";
    }
    if (user && typeof renderTeacherExistingTests === "function") {
      renderTeacherExistingTests();
    }
  });
}

function downloadBackupJson() {
  const a = document.createElement("a");
  a.href = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(allTests, null, 2));
  a.download = `felveteli_mentes_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
}

async function restoreBackupJson(ev) {
  const f = ev.target.files[0];
  if (!f) return;
  try {
    const parsed = JSON.parse(await f.text());
    if (!confirm(`Visszaállítasz ${Object.keys(parsed).length} feladatsort?`)) return;
    if (firebaseReady && db) {
      await db.ref(`${FB_ROOT}/feladatsorok`).update(parsed);
    } else {
      allTests = { ...allTests, ...parsed };
      renderTestList();
      renderTeacherExistingTests();
    }
    alert("Sikeres visszaállítás!");
  } catch (e) {
    alert("Hibás JSON fájl!");
  }
}

async function seedDefaultTestsToFirebase() {
  if (!firebaseReady || !db) return alert("Nincs élő Firebase kapcsolat.");
  await db.ref(`${FB_ROOT}/feladatsorok`).update(window.DEFAULT_TESTS_2026 || {});
  await db.ref(`${FB_ROOT}/schema_version`).set(DATA_SCHEMA_VERSION);
  alert("Alapcsomag frissítve a Firebase-ben!");
}

window.renderTeacherExistingTests = function () {
  document.getElementById("teacher-existing-tests").innerHTML = Object.values(allTests).map(t => `
    <div class="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border bg-slate-50">
      <div><div class="font-bold text-sm">${escapeHtml(t.title)}</div><div class="text-xs text-slate-500">${getCategoryLabel(t.category)} • ${(t.questions || []).length} feladat</div></div>
      <div class="flex gap-2">
        <button onclick="editExistingTest('${escapeJs(t.id)}')" class="px-3 py-1.5 rounded-lg bg-indigo-100 text-indigo-800 text-xs font-bold">✏️ Szerkesztés</button>
        <button onclick="deleteTestFromFirebase('${escapeJs(t.id)}')" class="px-3 py-1.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-bold">🗑️ Törlés</button>
      </div>
    </div>`).join("");
};

function editExistingTest(id) {
  draftTest = JSON.parse(JSON.stringify(allTests[id]));
  renderDraftEditor();
}

async function deleteTestFromFirebase(id) {
  if (!confirm("Biztosan törlöd?")) return;
  if (firebaseReady && db) {
    await db.ref(`${FB_ROOT}/feladatsorok/${id}`).remove();
  } else {
    delete allTests[id];
    renderTestList();
    renderTeacherExistingTests();
  }
}

async function handlePdfSelect(ev, kind) {
  const f = ev.target.files[0];
  if (!f) return;
  if (kind === "worksheet") {
    uploadedWorksheetFile = f;
    if (window.pdfjsLib) {
      pdfDocProxy = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
      document.getElementById("btn-open-pdf-viewer").classList.remove("hidden");
      document.getElementById("pdf-process-status").textContent = `Betöltve: ${f.name} (${pdfDocProxy.numPages} oldal)`;
    }
  } else if (kind === "key") {
    uploadedKeyFile = f;
  }
}
async function processUploadedPdfs() {
  if (!uploadedWorksheetFile) return alert("Válassz ki egy feladatlap PDF-et!");
  document.getElementById("pdf-process-status").textContent = "⏳ Kinyerés...";
  const doc = await pdfjsLib.getDocument({ data: await uploadedWorksheetFile.arrayBuffer() }).promise;
  let txt = "";
  let detectedTitle = "";
  const startPage = doc.numPages > 1 ? 2 : 1;
  for (let i = startPage; i <= doc.numPages; i++) {
    const c = await (await doc.getPage(i)).getTextContent();
    let pageText = c.items.map(x => x.str).join(" ");
    const headerMatch = pageText.match(/(\d+\.\s*évfolyam\s*[—–-]\s*[A-Za-z0-9]+\s*feladatlap)/i);
    if (headerMatch && !detectedTitle) {
      detectedTitle = headerMatch[1].trim();
    }
    pageText = pageText.replace(/\d+\.\s*évfolyam\s*[—–-]\s*[A-Za-z0-9]+\s*feladatlap\s*(?:\/\s*\d+)?/gi, " ");
    txt += `\n[OLDAL:${i}] ` + pageText;
  }
  const firstTaskPos = txt.search(/(?:^|\s)1\.\s+[A-Z\u00c1\u00c9\u00cd\u00d3\u00d6\u0150\u00da\u00dc\u0170„"]/);
  if (firstTaskPos !== -1) {
    txt = txt.slice(firstTaskPos);
  }
  const blocks = txt.split(/(?=(?:^|\s)(?:10|[1-9])\.\s+[A-Z\u00c1\u00c9\u00cd\u00d3\u00d6\u0150\u00da\u00dc\u0170„"])/g).filter(b => b.trim().length > 25);

  // Javítási-értékelési útmutató beolvasása, ha ki van választva
  const keyMap = {};
  if (uploadedKeyFile) {
    const kDoc = await pdfjsLib.getDocument({ data: await uploadedKeyFile.arrayBuffer() }).promise;
    let kTxt = "";
    const kStart = kDoc.numPages > 1 ? 2 : 1;
    for (let i = kStart; i <= kDoc.numPages; i++) {
      const kc = await (await kDoc.getPage(i)).getTextContent();
      let kp = kc.items.map(x => x.str).join(" ");
      kp = kp.replace(/\d+\.\s*évfolyam\s*[—–-]\s*[A-Za-z0-9]+\s*javítási[^\n/]*\/\s*\d+/gi, " ");
      kTxt += " " + kp;
    }
    const kFirst = kTxt.search(/(?:^|\s)1\.\s+(?:feladat|[A-Z\u00c1\u00c9\u00cd\u00d3\u00d6\u0150\u00da\u00dc\u0170„"])/i);
    if (kFirst !== -1) kTxt = kTxt.slice(kFirst);
    const kBlocks = kTxt.split(/(?=(?:^|\s)(?:10|[1-9])\.\s+(?:feladat|[A-Z\u00c1\u00c9\u00cd\u00d3\u00d6\u0150\u00da\u00dc\u0170„"]))/gi);
    for (const kb of kBlocks) {
      const m = kb.trim().match(/^(10|[1-9])\.\s+([\s\S]+)/);
      if (m) {
        const qNum = parseInt(m[1], 10);
        const body = m[2].replace(/\s+/g, " ").trim();
        if (!keyMap[qNum]) {
          keyMap[qNum] = body.slice(0, 450);
        }
      }
    }
  }

  const qs = blocks.slice(0, 10).map((b, idx) => {
    const pm = b.match(/\[OLDAL:(\d+)\]/);
    const qNum = idx + 1;
    const clean = b.replace(/\[OLDAL:\d+\]/g, "").replace(/^(?:10|[1-9])\.\s+/, "").trim().slice(0, 600);
    const keyInfo = keyMap[qNum] || "";
    return {
      id: `imp_${qNum}`,
      number: qNum,
      topic: `${qNum}. feladat`,
      prompt: clean,
      points: 5,
      explanation: keyInfo,
      needsImage: /(ábrán|ábra|térkép|diagram|grafikon|koordináta|rajz)/i.test(clean),
      sourcePage: pm ? parseInt(pm[1], 10) : startPage,
      image: null,
      subquestions: [{ id: `imp_s_${qNum}`, label: "Megoldás:", type: "text", answers: keyInfo ? [keyInfo] : [""], points: 5 }]
    };
  });
  draftTest = {
    id: `custom_${Date.now()}`,
    title: detectedTitle || uploadedWorksheetFile.name.replace(/\.pdf$/i, ""),
    category: document.getElementById("import-category").value,
    subject: document.getElementById("import-subject").value,
    year: new Date().getFullYear() + ".",
    maxPoints: 50,
    durationMinutes: 45,
    questions: qs
  };
  document.getElementById("pdf-process-status").textContent = `✔ Kész (${qs.length} feladat${uploadedKeyFile ? " + útmutató" : ""})`;
  renderDraftEditor();
}

function renderDraftEditor() {
  if (!draftTest) return;
  document.getElementById("draft-editor-box").classList.remove("hidden");
  document.getElementById("draft-title-input").value = draftTest.title;
  const miss = (draftTest.questions || []).filter(q => q.needsImage && !q.image).length;
  const badge = document.getElementById("draft-image-warning-badge");
  badge.textContent = miss > 0 ? `⚠️ ${miss} ábrás feladat vár ellenőrzésre` : "✔ Ábrák rendben";
  document.getElementById("draft-questions-list").innerHTML = (draftTest.questions || []).map((q, idx) => `
    <div class="p-4 rounded-xl border-2 ${q.needsImage && !q.image ? "border-amber-400 bg-amber-50/50" : "border-slate-200"} space-y-2">
      <div class="flex justify-between items-center">
        <span class="font-bold text-xs">${q.number}. feladat ${q.needsImage && !q.image ? `⚠️ (${q.sourcePage}. oldal)` : ""}</span>
        <button onclick="openPdfCropperModal(${idx}, ${q.sourcePage || 2})" class="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">✂️ Ábra kivágása</button>
      </div>
      <textarea rows="3" onchange="draftTest.questions[${idx}].prompt=this.value" class="w-full p-2 rounded border text-xs">${escapeHtml(q.prompt)}</textarea>
      ${q.image ? `<img src="${q.image}" class="max-h-24 rounded border" />` : ""}
      ${(q.subquestions || []).map((s, si) => `<input type="text" value="${escapeHtml((s.answers || [s.answer || ""]).join(", "))}" onchange="draftTest.questions[${idx}].subquestions[${si}].answers=this.value.split(',').map(v=>v.trim()).filter(Boolean)" placeholder="Elfogadott válasz(ok)..." class="w-full px-2 py-1 rounded border text-xs" />`).join("")}
    </div>`).join("");
}

async function publishDraftToFirebase() {
  draftTest.title = document.getElementById("draft-title-input").value.trim() || draftTest.title;
  if (firebaseReady && db) {
    await db.ref(`${FB_ROOT}/feladatsorok/${draftTest.id}`).set(draftTest);
    alert("Mentve a Firebase-be!");
  } else {
    allTests[draftTest.id] = draftTest;
    renderTestList();
    alert("Elmentve helyben!");
  }
  document.getElementById("draft-editor-box").classList.add("hidden");
}

async function openPdfCropperModal(qIdx, pageNum) {
  if (!pdfDocProxy) return alert("Előbb tölts be egy PDF fájlt!");
  pdfTargetQuestionIndex = qIdx;
  pdfCurrentPage = Math.max(1, Math.min(pageNum || 1, pdfDocProxy.numPages));
  document.getElementById("cropper-page-count").textContent = pdfDocProxy.numPages;
  document.getElementById("pdf-cropper-modal").classList.remove("hidden");
  await renderPdfPage(pdfCurrentPage);
}

function closePdfCropperModal() {
  document.getElementById("pdf-cropper-modal").classList.add("hidden");
}

async function changePdfPage(d) {
  const n = pdfCurrentPage + d;
  if (pdfDocProxy && n >= 1 && n <= pdfDocProxy.numPages) {
    pdfCurrentPage = n;
    await renderPdfPage(n);
  }
}

async function renderPdfPage(n) {
  document.getElementById("cropper-page-num").textContent = n;
  document.getElementById("crop-selection-box").classList.add("hidden");
  document.getElementById("btn-apply-crop").disabled = true;
  cropState.rect = null;
  const page = await pdfDocProxy.getPage(n);
  const vp = page.getViewport({ scale: 1.5 });
  const c = document.getElementById("pdf-render-canvas");
  c.width = vp.width;
  c.height = vp.height;
  await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
}

(function () {
  const w = document.getElementById("pdf-canvas-wrapper");
  const box = document.getElementById("crop-selection-box");
  if (!w) return;
  w.addEventListener("mousedown", e => {
    const r = w.getBoundingClientRect();
    cropState = { isDragging: true, startX: e.clientX - r.left, startY: e.clientY - r.top, rect: null };
    box.style.left = cropState.startX + "px";
    box.style.top = cropState.startY + "px";
    box.style.width = "0px";
    box.style.height = "0px";
    box.classList.remove("hidden");
  });
  window.addEventListener("mousemove", e => {
    if (!cropState.isDragging) return;
    const r = w.getBoundingClientRect();
    const cx = Math.max(0, Math.min(e.clientX - r.left, r.width));
    const cy = Math.max(0, Math.min(e.clientY - r.top, r.height));
    cropState.rect = {
      x: Math.min(cropState.startX, cx),
      y: Math.min(cropState.startY, cy),
      w: Math.abs(cx - cropState.startX),
      h: Math.abs(cy - cropState.startY)
    };
    box.style.left = cropState.rect.x + "px";
    box.style.top = cropState.rect.y + "px";
    box.style.width = cropState.rect.w + "px";
    box.style.height = cropState.rect.h + "px";
  });
  window.addEventListener("mouseup", () => {
    if (!cropState.isDragging) return;
    cropState.isDragging = false;
    if (cropState.rect && cropState.rect.w > 15 && cropState.rect.h > 15) {
      document.getElementById("btn-apply-crop").disabled = false;
      document.getElementById("crop-dimensions-label").textContent = `Kijelölve: ${Math.round(cropState.rect.w)} × ${Math.round(cropState.rect.h)} px`;
    }
  });
})();

function applyCroppedImage() {
  if (!cropState.rect || pdfTargetQuestionIndex === null || !draftTest) return;
  const src = document.getElementById("pdf-render-canvas");
  const rect = cropState.rect;
  const sc = Math.min(1, 680 / rect.w);
  const out = document.createElement("canvas");
  out.width = Math.round(rect.w * sc);
  out.height = Math.round(rect.h * sc);
  out.getContext("2d").drawImage(src, rect.x, rect.y, rect.w, rect.h, 0, 0, out.width, out.height);
  draftTest.questions[pdfTargetQuestionIndex].image = out.toDataURL("image/webp", 0.82);
  draftTest.questions[pdfTargetQuestionIndex].needsImage = false;
  closePdfCropperModal();
  renderDraftEditor();
}

window.addEventListener("paste", e => {
  if (!window.teacherUnlocked || !draftTest || pdfTargetQuestionIndex === null) return;
  const items = (e.clipboardData || e.originalEvent.clipboardData).items;
  for (const item of items) {
    if (item.type.includes("image")) {
      const r = new FileReader();
      r.onload = ev => {
        draftTest.questions[pdfTargetQuestionIndex].image = ev.target.result;
        draftTest.questions[pdfTargetQuestionIndex].needsImage = false;
        closePdfCropperModal();
        renderDraftEditor();
      };
      r.readAsDataURL(item.getAsFile());
    }
  }
});
