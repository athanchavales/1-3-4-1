/**
 * Barnet Nightingales FC — quiz results, shared across devices.
 *
 * Paste this whole file into Extensions → Apps Script of your Google Sheet,
 * then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Full steps: SETUP-RESULTS-SYNC.md in the app's folder.
 *
 * What it does:
 *   - list      : anyone can read all results
 *   - add       : the app adds a result after each quiz (duplicates are ignored)
 *   - checkPin  : coach unlock
 *   - delete    : delete one result   (coach PIN required)
 *   - clear     : delete all results  (coach PIN required)
 *   - setPin    : change the coach PIN for every device (coach PIN required)
 *
 * The PIN is never stored as itself, only as a SHA-256 fingerprint.
 * Starting PIN: 1341. After 5 wrong PINs, PIN checks pause for 10 minutes.
 */

var SHEET_NAME = 'Results';
var HEADERS = ['ID', 'Date', 'Player', 'Position', 'Total (20)', 'Defending (5)', 'Attacking (5)', 'Build-up (5)', 'Pressing (5)'];
var DEFAULT_PIN_HASH = '2bdbf11db53ccde6a485ea2f1a1815f484e4dd530a5ef47cb5e0bb7078cecc08'; // PIN 1341
var MAX_WRONG_PINS = 5;
var LOCKOUT_SECONDS = 600;

// ---------- web app entry points ----------

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'list';
  if (action === 'list') return json_({ ok: true, results: listResults_() });
  if (action === 'ping') return json_({ ok: true });
  return json_({ ok: false, error: 'unknown-action' });
}

function doPost(e) {
  var body;
  try { body = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json_({ ok: false, error: 'bad-request' }); }

  var lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch (err) { return json_({ ok: false, error: 'busy' }); }
  try {
    switch (body.action) {
      case 'add':      return json_(addResult_(body.result));
      case 'checkPin': return json_(withPin_(body.pin, function () { return { ok: true }; }));
      case 'delete':   return json_(withPin_(body.pin, function () { return deleteResult_(body.id); }));
      case 'clear':    return json_(withPin_(body.pin, function () { return clearResults_(); }));
      case 'setPin':   return json_(withPin_(body.pin, function () { return setPin_(body.newPin); }));
      default:         return json_({ ok: false, error: 'unknown-action' });
    }
  } finally {
    lock.releaseLock();
  }
}

// ---------- results ----------

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#FFE600');
  }
  return sh;
}

function listResults_() {
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var rows = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  return rows.filter(function (r) { return r[0] !== ''; }).map(function (r) {
    return {
      id: String(r[0]), date: dateText_(r[1]), name: String(r[2]), position: String(r[3]),
      total: Number(r[4]), defending: Number(r[5]), attacking: Number(r[6]), buildup: Number(r[7]), pressing: Number(r[8])
    };
  });
}

function addResult_(r) {
  if (!r || typeof r !== 'object') return { ok: false, error: 'bad-result' };
  var id = String(r.id || '');
  if (!/^[A-Za-z0-9_.:-]{6,80}$/.test(id)) return { ok: false, error: 'bad-id' };
  var name = cleanText_(r.name, 40);
  var position = cleanText_(r.position, 60);
  var date = String(r.date || '');
  if (!name || !position || isNaN(Date.parse(date))) return { ok: false, error: 'bad-result' };
  var total = whole_(r.total, 0, 20), d = whole_(r.defending, 0, 5), a = whole_(r.attacking, 0, 5),
      b = whole_(r.buildup, 0, 5), p = whole_(r.pressing, 0, 5);
  if ([total, d, a, b, p].indexOf(null) !== -1 || d + a + b + p !== total) return { ok: false, error: 'bad-score' };

  var sh = sheet_();
  if (findRow_(sh, id)) return { ok: true, duplicate: true };   // already saved from this device
  // A leading ' keeps Google Sheets from treating text as a formula or a date.
  sh.appendRow(["'" + id, "'" + new Date(date).toISOString(), "'" + name, "'" + position, total, d, a, b, p]);
  return { ok: true };
}

function deleteResult_(id) {
  var sh = sheet_();
  var row = findRow_(sh, String(id || ''));
  if (!row) return { ok: true, missing: true };
  sh.deleteRow(row);
  return { ok: true };
}

function clearResults_() {
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last >= 2) sh.deleteRows(2, last - 1);
  return { ok: true };
}

function findRow_(sh, id) {
  var last = sh.getLastRow();
  if (last < 2 || !id) return 0;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === id) return i + 2;
  return 0;
}

// ---------- coach PIN ----------

function withPin_(pin, then) {
  var cache = CacheService.getScriptCache();
  var wrong = Number(cache.get('wrongPins') || 0);
  if (wrong >= MAX_WRONG_PINS) return { ok: false, error: 'locked-out' };
  if (hash_(pin) !== (PropertiesService.getScriptProperties().getProperty('PIN_HASH') || DEFAULT_PIN_HASH)) {
    cache.put('wrongPins', String(wrong + 1), LOCKOUT_SECONDS);
    return { ok: false, error: 'wrong-pin' };
  }
  cache.remove('wrongPins');
  return then();
}

function setPin_(newPin) {
  newPin = String(newPin || '');
  if (!/^\d{4,12}$/.test(newPin)) return { ok: false, error: 'bad-new-pin' };
  PropertiesService.getScriptProperties().setProperty('PIN_HASH', hash_(newPin));
  return { ok: true };
}

function hash_(pin) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'nightingales:' + String(pin || ''), Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

// ---------- helpers ----------

function cleanText_(t, max) {
  return String(t == null ? '' : t).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
}
function whole_(n, min, max) {
  n = Number(n);
  return (Math.floor(n) === n && n >= min && n <= max) ? n : null;
}
function dateText_(v) {
  return Object.prototype.toString.call(v) === '[object Date]' ? v.toISOString() : String(v);
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
