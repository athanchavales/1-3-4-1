// Barnet Nightingales FC — where quiz results are kept.
//
// ONLINE  (RESULTS_SYNC_URL set in config.js): results go to your Google Sheet, so every device
//         sees the same list. A result taken offline waits on the device and is sent later.
//         Deleting is checked against the coach PIN on the server.
// LOCAL   (no URL): results stay in this browser only, like before.
//
// Everything returns a Promise. Results look like:
//   {id, date, name, position, total, defending, attacking, buildup, pressing}

var ResultsStore = (function () {
  "use strict";

  var URL_ = (typeof RESULTS_SYNC_URL === "string" ? RESULTS_SYNC_URL.trim() : "");
  var ONLINE = /^https:\/\/script\.google(usercontent)?\.com\//.test(URL_);
  var LOCAL_KEY = "nightingales-evaluation-results";      // this device's results (also used before sync existed)
  var PENDING_KEY = "nightingales-results-pending";        // waiting to be sent
  var CACHE_KEY = "nightingales-results-cache";            // last list fetched online
  var MIGRATED_KEY = "nightingales-results-migrated";      // old device results queued once
  var PIN_KEY = "nightingales-coach-pin";
  var DEFAULT_PIN_HASH = "2bdbf11db53ccde6a485ea2f1a1815f484e4dd530a5ef47cb5e0bb7078cecc08"; // 1341

  // ---------- small helpers ----------
  function read(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function newId() {
    var rand = "";
    try { rand = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(6)), function (b) { return b.toString(16).padStart(2, "0"); }).join(""); }
    catch (e) { rand = Math.random().toString(16).slice(2, 14); }
    return "r_" + Date.now().toString(36) + "_" + rand;
  }
  function oldId(r) {   // a stable id for results saved before ids existed
    return "old_" + String(r.date || "").replace(/[^0-9]/g, "").slice(0, 17) + "_" + String(r.name || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 20);
  }
  function byDateDesc(a, b) { return String(b.date).localeCompare(String(a.date)); }
  function pinHash(pin) {
    var data = new TextEncoder().encode("nightingales:" + pin);
    return crypto.subtle.digest("SHA-256", data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    });
  }

  // ---------- talking to the Google Sheet ----------
  function withTimeout(p, ms) {
    return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error("timeout")); }, ms); })]);
  }
  function get(action) {
    return withTimeout(fetch(URL_ + "?action=" + encodeURIComponent(action), { method: "GET", cache: "no-store" }), 15000)
      .then(function (res) { return res.json(); });
  }
  function post(body) {
    // text/plain keeps this a "simple" request, which Google Apps Script accepts from any site
    return withTimeout(fetch(URL_, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) }), 15000)
      .then(function (res) { return res.json(); });
  }
  function serverError(j) {
    var msg = {
      "wrong-pin": "That PIN isn't right. Try again.",
      "locked-out": "Too many wrong PINs. Wait 10 minutes and try again.",
      "bad-new-pin": "Use 4 to 12 numbers.",
      "busy": "The results sheet is busy. Try again in a moment."
    }[j && j.error] || "Something went wrong. Try again.";
    var err = new Error(msg); err.code = j && j.error; return err;
  }

  // ---------- pending queue ----------
  function pending() { return read(PENDING_KEY, []); }
  var flushing = null;
  function flush() {
    if (!ONLINE) return Promise.resolve(0);
    if (flushing) return flushing;
    var queue = pending();
    if (!queue.length) return Promise.resolve(0);
    var sent = 0;
    flushing = queue.reduce(function (chain, r) {
      return chain.then(function () {
        return post({ action: "add", result: r }).then(function (j) {
          // Sent, or the server can never accept it: either way it leaves the queue.
          if (j && (j.ok || /^bad-/.test(j.error || ""))) {
            write(PENDING_KEY, pending().filter(function (x) { return x.id !== r.id; }));
            if (j.ok) sent++;
          } else { throw new Error("not-sent"); }
        });
      });
    }, Promise.resolve()).then(function () { return sent; }, function () { return sent; })
      .then(function (n) { flushing = null; return n; });
    return flushing;
  }

  // Results saved on a device before sync was turned on are sent once.
  function migrateOld() {
    if (!ONLINE || read(MIGRATED_KEY, false)) return;
    var old = read(LOCAL_KEY, []);
    var queue = pending();
    var have = {};
    queue.forEach(function (r) { have[r.id] = true; });
    old.forEach(function (r) {
      var withId = Object.assign({}, r, { id: r.id || oldId(r) });
      if (!have[withId.id]) queue.push(withId);
    });
    write(PENDING_KEY, queue);
    write(MIGRATED_KEY, true);
  }

  // ---------- public API ----------
  function add(result) {
    var r = Object.assign({ id: newId() }, result);
    var local = read(LOCAL_KEY, []); local.push(r); write(LOCAL_KEY, local);   // always keep a copy here
    if (!ONLINE) return Promise.resolve({ saved: "device" });
    write(PENDING_KEY, pending().concat([r]));
    return flush().then(function () {
      var waiting = pending().some(function (x) { return x.id === r.id; });
      return { saved: waiting ? "waiting" : "online" };
    });
  }

  // Resolves to {results, source: "online"|"cache"|"device", waiting: n}
  function list() {
    if (!ONLINE) return Promise.resolve({ results: read(LOCAL_KEY, []).slice().sort(byDateDesc), source: "device", waiting: 0 });
    return flush().then(function () { return get("list"); }).then(function (j) {
      if (!j || !j.ok) throw new Error("bad-list");
      write(CACHE_KEY, j.results);
      var q = pending();
      var ids = {}; j.results.forEach(function (r) { ids[r.id] = true; });
      var mine = q.filter(function (r) { return !ids[r.id]; }).map(function (r) { return Object.assign({ waiting: true }, r); });
      return { results: j.results.concat(mine).sort(byDateDesc), source: "online", waiting: mine.length };
    }).catch(function () {
      var cached = read(CACHE_KEY, []);
      var q = pending().map(function (r) { return Object.assign({ waiting: true }, r); });
      return { results: cached.concat(q).sort(byDateDesc), source: "cache", waiting: q.length };
    });
  }

  // Coach PIN: checked by the server online, on this device otherwise.
  function checkPin(pin) {
    if (ONLINE) return post({ action: "checkPin", pin: pin }).then(function (j) { if (!j.ok) throw serverError(j); return true; },
      function (e) { if (e.code) throw e; throw new Error("Can't reach the results sheet. Check the internet and try again."); });
    if (!window.crypto || !crypto.subtle) return Promise.reject(new Error("This browser can't check the PIN. Open the app from its https:// address."));
    return pinHash(pin).then(function (h) {
      var stored = read(PIN_KEY, null);
      // Older versions stored the fingerprint as a plain string, not JSON
      if (stored === null) { try { stored = localStorage.getItem(PIN_KEY); } catch (e) {} }
      if (h !== (stored || DEFAULT_PIN_HASH)) throw new Error("That PIN isn't right. Try again.");
      return true;
    });
  }

  function remove(id, pin) {
    // A result still waiting on this device can just be dropped here
    var q = pending(), inQueue = q.some(function (r) { return r.id === id; });
    if (inQueue) write(PENDING_KEY, q.filter(function (r) { return r.id !== id; }));
    write(LOCAL_KEY, read(LOCAL_KEY, []).filter(function (r) { return (r.id || oldId(r)) !== id; }));
    if (!ONLINE) return Promise.resolve(true);
    return post({ action: "delete", id: id, pin: pin }).then(function (j) { if (!j.ok) throw serverError(j); return true; });
  }

  function clear(pin) {
    write(LOCAL_KEY, []); write(PENDING_KEY, []);
    if (!ONLINE) return Promise.resolve(true);
    return post({ action: "clear", pin: pin }).then(function (j) { if (!j.ok) throw serverError(j); write(CACHE_KEY, []); return true; });
  }

  function setPin(pin, newPin) {
    if (ONLINE) return post({ action: "setPin", pin: pin, newPin: newPin }).then(function (j) { if (!j.ok) throw serverError(j); return true; });
    return pinHash(newPin).then(function (h) { if (!write(PIN_KEY, h)) throw new Error("Couldn't save the PIN on this device."); return true; });
  }

  // On load: send anything waiting, and again whenever the device comes back online
  migrateOld();
  if (ONLINE) {
    setTimeout(flush, 1500);
    window.addEventListener("online", function () { flush(); });
  }

  return { online: ONLINE, idFor: function (r) { return r.id || oldId(r); },
           add: add, list: list, flush: flush, checkPin: checkPin, remove: remove, clear: clear, setPin: setPin };
})();
