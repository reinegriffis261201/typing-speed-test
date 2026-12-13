// Typing Speed Test — WPM + accuracy, English / Vietnamese, all local.
"use strict";

const PASSAGES = {
  en: [
    "The quick brown fox jumps over the lazy dog while the morning sun rises over the quiet town and people open their windows to let in the fresh air of a brand new day.",
    "Learning a new skill takes patience and steady practice. Small steps every day will carry you much further than one big effort once in a while, so keep going and trust the process.",
    "When you travel to a new city, walk slowly, taste the local food, and talk to the people who live there. The best memories often come from the smallest and most unexpected moments.",
    "Good writing is clear thinking made visible. Choose simple words, short sentences, and honest ideas, and your reader will follow you from the first line to the very last one.",
    "Technology changes quickly, but the habits that matter stay the same: stay curious, ask good questions, check your facts, and never stop learning from the people around you."
  ],
  vi: [
    "Học một kỹ năng mới cần sự kiên nhẫn và luyện tập đều đặn mỗi ngày. Những bước nhỏ hôm nay sẽ đưa bạn đi xa hơn một nỗ lực lớn thỉnh thoảng mới làm.",
    "Buổi sáng ở quê thật yên bình, tiếng chim hót trên cành cây, làn gió nhẹ thổi qua cánh đồng lúa xanh và mọi người bắt đầu một ngày làm việc mới đầy hy vọng.",
    "Khi đi du lịch đến một thành phố mới, hãy đi chậm lại, thưởng thức món ăn địa phương và trò chuyện với người dân nơi đó để hiểu thêm về cuộc sống của họ.",
    "Đọc sách mỗi ngày giúp mở rộng hiểu biết và rèn luyện tư duy. Chỉ cần mười lăm phút yên tĩnh với một cuốn sách hay cũng đủ làm cho ngày của bạn trở nên ý nghĩa hơn.",
    "Công nghệ thay đổi rất nhanh nhưng thói quen tốt vẫn giữ nguyên giá trị: luôn tò mò, đặt câu hỏi hay, kiểm chứng thông tin và không ngừng học hỏi từ mọi người xung quanh."
  ]
};

const $ = (id) => document.getElementById(id);
const els = {
  passage: $("passage"), input: $("typingInput"), time: $("timeValue"),
  wpm: $("wpmValue"), acc: $("accValue"), chars: $("charValue"),
  note: $("resultNote"), history: $("historyList"),
  statBest: $("statBest"), statTests: $("statTests"),
  statAvg: $("statAvg"), statAcc: $("statAcc")
};

let duration = 60, lang = "en", passage = "", passageIndex = -1;
let startedAt = null, timer = null, finished = false, lastResult = null;

function pickPassage() {
  const list = PASSAGES[lang];
  let next = Math.floor(Math.random() * list.length);
  if (list.length > 1 && next === passageIndex) next = (next + 1) % list.length;
  passageIndex = next;
  passage = list[next];
}

function renderPassage(typed) {
  els.passage.innerHTML = "";
  [...passage].forEach((ch, i) => {
    const span = document.createElement("span");
    span.textContent = ch;
    if (i < typed.length) span.className = typed[i] === ch ? "ok" : "bad";
    else if (i === typed.length) span.className = "current";
    els.passage.appendChild(span);
  });
}

function score(typed, elapsedSeconds) {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === passage[i]) correct++;
  const minutes = Math.max(elapsedSeconds, 1) / 60;
  return {
    correct,
    wpm: Math.round((correct / 5) / minutes),
    accuracy: typed.length ? Math.round((correct / typed.length) * 100) : 100
  };
}

function updateLive() {
  const typed = els.input.value;
  const elapsed = startedAt ? (Date.now() - startedAt) / 1000 : 0;
  const s = score(typed, elapsed);
  els.wpm.textContent = startedAt ? s.wpm : 0;
  els.acc.textContent = s.accuracy + "%";
  els.chars.textContent = typed.length;
  renderPassage(typed);
  if (typed.length >= passage.length && startedAt) finish();
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem("typing-history") || "[]"); }
  catch { return []; }
}

function renderHistory() {
  const history = loadHistory();
  els.statTests.textContent = history.length;
  if (!history.length) {
    els.history.innerHTML = '<li class="muted">No finished tests yet — your last 5 results will appear here.</li>';
    els.statBest.textContent = els.statAvg.textContent = els.statAcc.textContent = "—";
    return;
  }
  els.statBest.textContent = Math.max(...history.map((h) => h.wpm));
  els.statAvg.textContent = Math.round(history.reduce((a, h) => a + h.wpm, 0) / history.length);
  els.statAcc.textContent = Math.max(...history.map((h) => h.accuracy)) + "%";
  els.history.innerHTML = history.slice(-5).reverse()
    .map((h) => `<li><b>${h.wpm} WPM</b> · ${h.accuracy}% accuracy · ${h.seconds}s · ${h.lang === "vi" ? "Tiếng Việt" : "English"} · ${h.date}</li>`)
    .join("");
}

function finish() {
  if (finished) return;
  finished = true;
  clearInterval(timer);
  const elapsed = Math.min((Date.now() - startedAt) / 1000, duration);
  const s = score(els.input.value, elapsed);
  lastResult = { wpm: s.wpm, accuracy: s.accuracy, seconds: duration, lang,
                 date: new Date().toLocaleDateString() };
  const history = loadHistory();
  history.push(lastResult);
  localStorage.setItem("typing-history", JSON.stringify(history.slice(-50)));
  els.input.disabled = true;
  els.time.textContent = 0;
  els.wpm.textContent = s.wpm;
  els.acc.textContent = s.accuracy + "%";
  const level = s.wpm >= 60 ? "fast — well above average" :
                s.wpm >= 40 ? "solid, above the typical 40 WPM" :
                s.wpm >= 25 ? "getting there — keep practising" : "a starting point — daily practice adds up";
  els.note.textContent = `Done: ${s.wpm} WPM at ${s.accuracy}% accuracy (${level}). Restart or pick a new passage to go again.`;
  renderHistory();
}

function reset(newPassage) {
  clearInterval(timer);
  startedAt = null; finished = false;
  if (newPassage) pickPassage();
  els.input.value = "";
  els.input.disabled = false;
  els.time.textContent = duration;
  els.wpm.textContent = 0;
  els.acc.textContent = "100%";
  els.chars.textContent = 0;
  els.note.textContent = "Pick a duration and language, then just start typing.";
  renderPassage("");
  els.input.focus();
}

els.input.addEventListener("input", () => {
  if (finished) return;
  if (!startedAt && els.input.value.length) {
    startedAt = Date.now();
    timer = setInterval(() => {
      const left = duration - (Date.now() - startedAt) / 1000;
      els.time.textContent = Math.max(0, Math.ceil(left));
      updateLive();
      if (left <= 0) finish();
    }, 200);
  }
  updateLive();
});

$("durationChips").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-seconds]");
  if (!btn) return;
  duration = Number(btn.dataset.seconds);
  document.querySelectorAll("#durationChips button").forEach((b) => b.classList.toggle("active", b === btn));
  reset(false);
});

$("langChips").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-lang]");
  if (!btn) return;
  lang = btn.dataset.lang;
  passageIndex = -1;
  document.querySelectorAll("#langChips button").forEach((b) => b.classList.toggle("active", b === btn));
  reset(true);
});

$("restartBtn").addEventListener("click", () => reset(false));
$("newTextBtn").addEventListener("click", () => reset(true));
$("copyBtn").addEventListener("click", async () => {
  const text = lastResult
    ? `Typing Speed Test: ${lastResult.wpm} WPM, ${lastResult.accuracy}% accuracy (${lastResult.seconds}s, ${lastResult.lang === "vi" ? "Vietnamese" : "English"})`
    : "Typing Speed Test: no finished test yet.";
  try { await navigator.clipboard.writeText(text); els.note.textContent = "Result copied."; }
  catch { els.note.textContent = text; }
});

pickPassage();
renderPassage("");
renderHistory();
