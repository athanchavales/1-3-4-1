// Barnet Nightingales FC — 1-3-4-1 coaching system
// QUIZ TAB: the 20-question player evaluation. Questions live in questions.js.
// Results are kept by ResultsStore (results-store.js): your Google Sheet if sync is
// set up in config.js, otherwise this browser only.

(function () {
  "use strict";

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

    var status = $("qz-save-status");
    status.className = "qz-save-status";
    status.textContent = ResultsStore.online ? "⏳ Saving your result…" : "";
    ResultsStore.add({
      date: now.toISOString(), name: state.name, position: state.posText, total: total,
      defending: byPhase["Defending"].right, attacking: byPhase["Attacking"].right,
      buildup: byPhase["Build-up"].right, pressing: byPhase["Pressing"].right
    }).then(function (r) {
      if (r.saved === "online") { status.className = "qz-save-status ok"; status.textContent = "✔ Result saved — your coach can see it on any device."; }
      else if (r.saved === "waiting") { status.className = "qz-save-status wait"; status.textContent = "📶 Saved on this device. It will be sent to your coach when there's internet."; }
      else { status.className = "qz-save-status"; status.textContent = "✔ Result saved on this device."; }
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
  var coachMode = false;
  var coachPin = "";          // kept only while coach mode is on, to send with deletes
  var shown = [];             // results currently listed

  function setCoachMode(on) {
    coachMode = on;
    if (!on) coachPin = "";
    $("qz-coach-tools").hidden = !on;
    $("qz-unlock-btn").hidden = on;
    $("qz-pin-form").hidden = true;
    $("qz-newpin-form").hidden = true;
    drawResults();
  }

  function syncLine(source, waiting) {
    var line = $("qz-sync-status");
    var txt, cls = "qz-sync";
    if (source === "online") { txt = "🌐 Online — the same results on every device."; cls += " ok"; }
    else if (source === "cache") { txt = "📶 Can't reach the online results right now. Showing the last copy on this device."; cls += " wait"; }
    else { txt = "📱 Saved on this device only. (Online sync isn't set up — see SETUP-RESULTS-SYNC.md.)"; }
    if (waiting) txt += " " + waiting + (waiting === 1 ? " result is" : " results are") + " waiting to be sent.";
    line.className = cls;
    line.textContent = txt;
  }

  function loadAndDraw() {
    $("qz-sync-status").className = "qz-sync";
    $("qz-sync-status").textContent = "⏳ Loading results…";
    return ResultsStore.list().then(function (res) {
      shown = res.results;
      syncLine(res.source, res.waiting);
      drawResults();
    });
  }

  function drawResults() {
    var tb = $("qz-coach-rows");
    tb.innerHTML = "";
    document.querySelector(".qz-del-col").hidden = !coachMode;
    shown.forEach(function (r) {
      var tr = document.createElement("tr");
      if (r.waiting) tr.className = "qz-waiting";
      [["Date", new Date(r.date).toLocaleDateString("en-GB"), "qz-c-date"], ["Player", r.name + (r.waiting ? " 📶" : ""), "qz-c-name"], ["Position", r.position, "qz-c-pos"]].forEach(function (v) {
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
        del.addEventListener("click", function () { deleteOne(r, del); });
        td.appendChild(del);
        tr.appendChild(td);
      }
      tb.appendChild(tr);
    });
    $("qz-coach-empty").hidden = shown.length > 0;
  }

  function coachMsg(text, ok) {
    var m = $("qz-coach-msg");
    m.style.color = ok ? "#4ade80" : "";
    m.textContent = text || "";
  }

  function deleteOne(r, btn) {
    if (!coachMode) return;
    if (!window.confirm("Delete " + r.name + "'s result (" + r.total + "/20)? This can't be undone.")) return;
    btn.disabled = true; btn.textContent = "Deleting…";
    ResultsStore.remove(ResultsStore.idFor(r), coachPin).then(function () {
      coachMsg("✔ Deleted.", true);
      return loadAndDraw();
    }, function (e) {
      coachMsg(e.message);
      if (e.code === "wrong-pin" || e.code === "locked-out") setCoachMode(false);
      else { btn.disabled = false; btn.textContent = "🗑 Delete"; }
    });
  }

  $("qz-coach-btn").addEventListener("click", function () { coachMode = false; coachPin = ""; $("qz-coach-tools").hidden = true; $("qz-unlock-btn").hidden = false; $("qz-pin-form").hidden = true; show("qz-coach"); shown = []; drawResults(); loadAndDraw(); });
  $("qz-refresh").addEventListener("click", function () { loadAndDraw(); });
  // While the results list is open, refresh it every 30 seconds (online only, not while deleting)
  setInterval(function () {
    if (ResultsStore.online && !$("qz-coach").hidden && document.getElementById("tab-quiz").classList.contains("active")
        && !document.hidden && !document.querySelector(".qz-del:disabled")) loadAndDraw();
  }, 30000);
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
    var btn = $("qz-pin-form").querySelector("button[type=submit]");
    btn.disabled = true;
    ResultsStore.checkPin(pin).then(function () {
      btn.disabled = false;
      setCoachMode(true);
      coachPin = pin;
      coachMsg("");
      $("qz-coach-tools").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, function (e) {
      btn.disabled = false;
      $("qz-pin-msg").textContent = e.message;
      $("qz-pin").value = "";
      $("qz-pin").focus();
    });
  });

  // Coach tools
  $("qz-lock").addEventListener("click", function () { setCoachMode(false); });
  $("qz-clear").addEventListener("click", function () {
    if (!coachMode) return;
    var where = ResultsStore.online ? "for EVERY device" : "on this device";
    if (!window.confirm("Delete ALL saved quiz results " + where + "? This can't be undone.")) return;
    ResultsStore.clear(coachPin).then(function () { coachMsg("✔ All results deleted.", true); return loadAndDraw(); },
      function (e) { coachMsg(e.message); if (e.code === "wrong-pin" || e.code === "locked-out") setCoachMode(false); });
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
    ResultsStore.setPin(coachPin, a).then(function () {
      coachPin = a;
      msg.style.color = "#4ade80";
      msg.textContent = ResultsStore.online ? "✔ New PIN saved. It now works on every device." : "✔ New PIN saved on this device.";
      $("qz-newpin").value = ""; $("qz-newpin2").value = "";
    }, function (e) { msg.textContent = e.message; });
  });

  $("qz-csv").addEventListener("click", function () {
    var esc = function (v) { v = String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [["Date", "Player", "Position", "Total (20)", "Defending (5)", "Attacking (5)", "Build-up (5)", "Pressing (5)"].join(",")];
    shown.forEach(function (r) {
      lines.push([String(r.date).slice(0, 10), r.name, r.position, r.total, r.defending, r.attacking, r.buildup, r.pressing].map(esc).join(","));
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
