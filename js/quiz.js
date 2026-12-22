// Barnet Nightingales FC — 1-3-4-1 coaching system
// QUIZ TAB: the 20-question player evaluation. Questions live in questions.js.
// Results are saved in this browser only (localStorage). Nothing is sent anywhere.

(function () {
  "use strict";

  var STORE_KEY = "nightingales-evaluation-results";
  var PHASE_KEY = { "Defending": "defend", "Attacking": "attack", "Build-up": "build", "Pressing": "press" };
  var $ = function (id) { return document.getElementById(id); };
  var state = { name: "", posId: "", posText: "", order: [], i: 0, answers: [], speak: false, answered: false };

  // ---------- helpers ----------
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function show(id) {
    ["qz-start", "qz-question", "qz-results", "qz-coach"].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function say(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }
  function stopSpeaking() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }
  function loadResults() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; }
  }
  function saveResult(r) {
    try { var all = loadResults(); all.push(r); localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (e) { /* result still shown */ }
  }
  function positionText(p) { return p.num + " · " + p.name + " (" + p.label + ")"; }

  // Jump to a role card in the Role Cards tab
  function openRoleCard(posId) {
    stopSpeaking();
    var btn = document.querySelector('.tab-btn[data-tab="roles"]');
    if (posId) setPos(posId);
    showTab("roles", btn);
  }

  // ---------- start screen ----------
  var sel = $("qz-position");
  POSITIONS.forEach(function (p) {
    var o = el("option", null, positionText(p));
    o.value = p.id;
    sel.appendChild(o);
  });

  $("qz-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = $("qz-name").value.trim();
    var pid = sel.value;
    if (!name || !pid) return;
    var p = POSITIONS.find(function (x) { return x.id === pid; });
    state.name = name;
    state.posId = pid;
    state.posText = positionText(p);
    state.speak = $("qz-speak").checked;
    var idx = QUIZ_QUESTIONS.map(function (_, k) { return k; });
    state.order = $("qz-shuffle").checked ? shuffle(idx) : idx;
    state.i = 0;
    state.answers = [];
    show("qz-question");
    renderQuestion();
  });

  $("qz-read-card").addEventListener("click", function () { openRoleCard(sel.value || null); });

  // ---------- questions ----------
  function current() { return QUIZ_QUESTIONS[state.order[state.i]]; }

  function renderQuestion() {
    var q = current();
    var ph = PHASES[PHASE_KEY[q.phase]];
    state.answered = false;
    var pill = $("qz-phase");
    pill.textContent = ph.icon + " " + q.phase;
    pill.style.background = ph.bg;
    pill.style.color = ph.color;
    pill.style.borderColor = ph.color + "66";
    $("qz-role").textContent = "Role: " + q.role;
    $("qz-count").textContent = (state.i + 1) + " / " + QUIZ_QUESTIONS.length;
    $("qz-bar").style.width = (state.i / QUIZ_QUESTIONS.length * 100) + "%";
    $("qz-text").textContent = q.q;
    $("qz-feedback").hidden = true;
    $("qz-next").hidden = true;

    var box = $("qz-options");
    box.innerHTML = "";
    shuffle(q.options).forEach(function (opt, k) {
      var b = el("button", "qz-option");
      b.type = "button";
      b.dataset.value = opt;
      var letter = el("span", "qz-letter", String.fromCharCode(65 + k));
      letter.setAttribute("aria-hidden", "true");
      b.appendChild(letter);
      b.appendChild(el("span", null, opt));
      b.addEventListener("click", function () { choose(opt); });
      box.appendChild(b);
    });
    $("qz-text").focus({ preventScroll: true });
    if (state.speak) readQuestion();
  }

  function readQuestion() {
    var opts = Array.prototype.map.call($("qz-options").children, function (b, k) {
      return String.fromCharCode(65 + k) + ". " + b.dataset.value;
    });
    say(current().q + ". " + opts.join(". "));
  }
  $("qz-speak-btn").addEventListener("click", readQuestion);

  function choose(opt) {
    if (state.answered) return;
    state.answered = true;
    var q = current();
    var ok = opt === q.answer;
    state.answers.push({ index: state.order[state.i], correct: ok });

    Array.prototype.forEach.call($("qz-options").children, function (b) {
      b.disabled = true;
      if (b.dataset.value === q.answer) b.classList.add("correct");
      else if (b.dataset.value === opt) b.classList.add("wrong");
      else b.classList.add("faded");
    });

    var fb = $("qz-feedback");
    fb.innerHTML = "";
    fb.className = "qz-feedback " + (ok ? "good" : "bad");
    fb.appendChild(el("strong", null, ok ? "✔ Correct!" : "✘ Not quite. The answer is: " + q.answer));
    fb.appendChild(el("span", null, q.why));
    fb.hidden = false;

    var next = $("qz-next");
    next.textContent = state.i === QUIZ_QUESTIONS.length - 1 ? "See my result" : "Next question";
    next.hidden = false;
    next.focus({ preventScroll: true });
    next.scrollIntoView({ behavior: "smooth", block: "nearest" });
    if (state.speak) say((ok ? "Correct! " : "Not quite. ") + q.why);
  }

  $("qz-next").addEventListener("click", function () {
    stopSpeaking();
    state.i++;
    if (state.i < QUIZ_QUESTIONS.length) { renderQuestion(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    else finish();
  });

  $("qz-quit").addEventListener("click", function () {
    if (state.answers.length && !window.confirm("Stop the quiz? Your answers so far won't be saved.")) return;
    stopSpeaking();
    show("qz-start");
  });

  // ---------- results ----------
  function levelFor(score) {
    if (score >= 18) return ["Match ready", "Brilliant — you know your role and the team's jobs really well."];
    if (score >= 14) return ["Nearly there", "Good work. Look again at the questions below and you'll be match ready."];
    if (score >= 10) return ["Getting there", "You know some of it. Read your role card again, then have another go."];
    return ["Keep learning", "Read your role card with a coach, then try again next session."];
  }

  function finish() {
    var total = 0, byPhase = {};
    QUIZ_PHASES.forEach(function (p) { byPhase[p] = { right: 0, of: 0 }; });
    state.answers.forEach(function (a) {
      var q = QUIZ_QUESTIONS[a.index];
      byPhase[q.phase].of++;
      if (a.correct) { byPhase[q.phase].right++; total++; }
    });

    var now = new Date();
    var lv = levelFor(total);
    $("qz-r-name").textContent = state.name;
    $("qz-r-position").textContent = state.posText;
    $("qz-r-score").textContent = total;
    $("qz-r-level").textContent = lv[0];
    $("qz-r-message").textContent = lv[1];
    $("qz-r-date").textContent = "Completed " + now.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" });

    var box = $("qz-r-phases");
    box.innerHTML = "";
    QUIZ_PHASES.forEach(function (p) {
      var d = byPhase[p], ph = PHASES[PHASE_KEY[p]];
      var card = el("div", "qz-phase");
      card.style.borderColor = ph.color + "66";
      var head = el("div", "qz-phase-head");
      head.style.color = ph.color;
      head.appendChild(el("span", null, ph.icon + " " + p));
      head.appendChild(el("span", "qz-phase-score", d.right + " / " + d.of));
      card.appendChild(head);
      var dots = el("div", "qz-dots");
      dots.setAttribute("aria-label", d.right + " out of " + d.of + " correct");
      for (var k = 0; k < d.of; k++) {
        var dot = el("span", "qz-dot");
        if (k < d.right) { dot.style.background = ph.color; dot.style.borderColor = ph.color; }
        dots.appendChild(dot);
      }
      card.appendChild(dots);
      card.appendChild(el("p", "qz-phase-note", d.right === d.of ? "All correct!" : d.right >= d.of - 1 ? "Strong." : "Practise this phase."));
      box.appendChild(card);
    });

    var missed = state.answers.filter(function (a) { return !a.correct; });
    var ol = $("qz-r-missed");
    ol.innerHTML = "";
    missed.forEach(function (a) {
      var q = QUIZ_QUESTIONS[a.index];
      var li = el("li", null, q.q);
      li.appendChild(el("span", "qz-ans", "Answer: " + q.answer));
      ol.appendChild(li);
    });
    $("qz-r-missed-wrap").hidden = missed.length === 0;

    saveResult({
      date: now.toISOString(), name: state.name, position: state.posText, total: total,
      defending: byPhase["Defending"].right, attacking: byPhase["Attacking"].right,
      buildup: byPhase["Build-up"].right, pressing: byPhase["Pressing"].right
    });
    show("qz-results");
    if (state.speak) say("You scored " + total + " out of 20. " + lv[0] + ".");
  }

  $("qz-my-card").addEventListener("click", function () { openRoleCard(state.posId); });
  $("qz-print").addEventListener("click", function () { document.body.classList.add("printing-quiz"); window.print(); });
  $("qz-again").addEventListener("click", function () {
    $("qz-form").reset();
    show("qz-start");
    $("qz-name").focus({ preventScroll: true });
  });

  // ---------- all results (everyone can view; only the coach can delete) ----------
  // The coach PIN is never stored as itself, only as a fingerprint (SHA-256).
  // Starting PIN: 1341. Change it on each device with "Change coach PIN".
  var DEFAULT_PIN_HASH = "2bdbf11db53ccde6a485ea2f1a1815f484e4dd530a5ef47cb5e0bb7078cecc08";
  var PIN_KEY = "nightingales-coach-pin";
  var coachMode = false;

  function pinHash(pin) {
    var data = new TextEncoder().encode("nightingales:" + pin);
    return crypto.subtle.digest("SHA-256", data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    });
  }
  function storedHash() {
    try { return localStorage.getItem(PIN_KEY) || DEFAULT_PIN_HASH; } catch (e) { return DEFAULT_PIN_HASH; }
  }

  function setCoachMode(on) {
    coachMode = on;
    $("qz-coach-tools").hidden = !on;
    $("qz-unlock-btn").hidden = on;
    $("qz-pin-form").hidden = true;
    $("qz-newpin-form").hidden = true;
    renderCoach();
  }

  function renderCoach() {
    var all = loadResults();
    var tb = $("qz-coach-rows");
    tb.innerHTML = "";
    document.querySelector(".qz-del-col").hidden = !coachMode;
    for (var i = all.length - 1; i >= 0; i--) {
      (function (r, idx) {
        var tr = document.createElement("tr");
        [["Date", new Date(r.date).toLocaleDateString("en-GB"), "qz-c-date"], ["Player", r.name, "qz-c-name"], ["Position", r.position, "qz-c-pos"]].forEach(function (v) {
          var td = el("td", v[2], v[1]); td.setAttribute("data-label", v[0]); tr.appendChild(td);
        });
        [["Total", r.total + "/20", "qz-c-total"], ["Def", r.defending + "/5", "qz-c-ph"], ["Att", r.attacking + "/5", "qz-c-ph"], ["Build", r.buildup + "/5", "qz-c-ph"], ["Press", r.pressing + "/5", "qz-c-ph"]].forEach(function (v) {
          var td = el("td", "num " + v[2], v[1]); td.setAttribute("data-label", v[0]); tr.appendChild(td);
        });
        if (coachMode) {
          var td = el("td", "qz-del-cell");
          var del = el("button", "qz-del", "🗑 Delete");
          del.type = "button";
          del.setAttribute("aria-label", "Delete " + r.name + "'s result from " + new Date(r.date).toLocaleDateString("en-GB"));
          del.addEventListener("click", function () { deleteOne(idx, r); });
          td.appendChild(del);
          tr.appendChild(td);
        }
        tb.appendChild(tr);
      })(all[i], i);
    }
    $("qz-coach-empty").hidden = all.length > 0;
  }

  function deleteOne(idx, r) {
    if (!coachMode) return;
    if (!window.confirm("Delete " + r.name + "'s result (" + r.total + "/20)? This can't be undone.")) return;
    var all = loadResults();
    // Remove the same result even if the list changed since it was drawn
    var at = all[idx] && all[idx].date === r.date && all[idx].name === r.name ? idx
           : all.findIndex(function (x) { return x.date === r.date && x.name === r.name; });
    if (at >= 0) all.splice(at, 1);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(all)); } catch (e) {}
    renderCoach();
  }

  $("qz-coach-btn").addEventListener("click", function () { setCoachMode(false); show("qz-coach"); });
  $("qz-back").addEventListener("click", function () { setCoachMode(false); show("qz-start"); });
  $("qz-coach-print").addEventListener("click", function () { document.body.classList.add("printing-quiz"); window.print(); });

  // Unlock
  $("qz-unlock-btn").addEventListener("click", function () {
    $("qz-pin-form").hidden = false;
    $("qz-unlock-btn").hidden = true;
    $("qz-pin-msg").textContent = "";
    $("qz-pin").value = "";
    $("qz-pin").focus();
  });
  $("qz-pin-cancel").addEventListener("click", function () { setCoachMode(false); });
  $("qz-pin-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var pin = $("qz-pin").value.trim();
    if (!window.crypto || !crypto.subtle) { $("qz-pin-msg").textContent = "This browser can't check the PIN. Open the app from its https:// address."; return; }
    pinHash(pin).then(function (h) {
      if (h === storedHash()) { setCoachMode(true); $("qz-coach-tools").scrollIntoView({ behavior: "smooth", block: "nearest" }); }
      else { $("qz-pin-msg").textContent = "That PIN isn't right. Try again."; $("qz-pin").value = ""; $("qz-pin").focus(); }
    });
  });

  // Coach tools
  $("qz-lock").addEventListener("click", function () { setCoachMode(false); });
  $("qz-clear").addEventListener("click", function () {
    if (!coachMode) return;
    if (window.confirm("Delete ALL saved quiz results on this device? This can't be undone.")) {
      try { localStorage.removeItem(STORE_KEY); } catch (e) {}
      renderCoach();
    }
  });
  $("qz-change-pin").addEventListener("click", function () {
    $("qz-newpin-form").hidden = false;
    $("qz-newpin-msg").textContent = "";
    $("qz-newpin").value = ""; $("qz-newpin2").value = "";
    $("qz-newpin").focus();
  });
  $("qz-newpin-cancel").addEventListener("click", function () { $("qz-newpin-form").hidden = true; });
  $("qz-newpin-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (!coachMode) return;
    var a = $("qz-newpin").value.trim(), b = $("qz-newpin2").value.trim();
    var msg = $("qz-newpin-msg");
    msg.style.color = "";
    if (!/^\d{4,12}$/.test(a)) { msg.textContent = "Use 4 to 12 numbers."; return; }
    if (a !== b) { msg.textContent = "The two PINs don't match."; return; }
    pinHash(a).then(function (h) {
      try { localStorage.setItem(PIN_KEY, h); msg.style.color = "#4ade80"; msg.textContent = "✔ New PIN saved on this device."; }
      catch (e) { msg.style.color = ""; msg.textContent = "Couldn't save the PIN on this device."; }
      $("qz-newpin").value = ""; $("qz-newpin2").value = "";
    });
  });

  $("qz-csv").addEventListener("click", function () {
    var esc = function (v) { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [["Date", "Player", "Position", "Total (20)", "Defending (5)", "Attacking (5)", "Build-up (5)", "Pressing (5)"].join(",")];
    loadResults().forEach(function (r) {
      lines.push([r.date.slice(0, 10), r.name, r.position, r.total, r.defending, r.attacking, r.buildup, r.pressing].map(esc).join(","));
    });
    var blob = new Blob([lines.join("\n")], { type: "text/csv" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nightingales-player-evaluation.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
  window.addEventListener("afterprint", function () { document.body.classList.remove("printing-quiz"); });
  // Lock coach mode whenever another tab is opened
  document.querySelectorAll(".tab-btn").forEach(function (b) {
    b.addEventListener("click", function () { if (b.dataset.tab !== "quiz" && coachMode) setCoachMode(false); });
  });
})();
