/**
 * Cini waitlist -> Google Sheet
 *
 * Live setup (2026-11-09): a standalone Apps Script project "Cini waitlist" (script.google.com),
 * deployed as a Web app (Execute as: Me, Who has access: Anyone). It writes to the existing
 * "Kini Waitlist" sheet, which also holds the sign-ups from the old Framer form:
 *   Date | Email | Source | Page
 * The Web app URL (ends in /exec) is site.waitlistEndpoint in src/site.ts.
 *
 * Duplicate emails are ignored, so double-clicks and repeat sign-ups don't add rows.
 *
 * Closed beta (added 2026-11-27): the unlisted /beta-… page posts kind "beta". Those go to a "Beta" tab in the same
 * spreadsheet (created on first use): Date | Name | Email | Phone | Hardest part | Fair price a month | Billing | Page.
 * Signing up again with the same email updates that row instead of adding one.
 *
 * Weekly check-in (added 2026-11-29): /beta/week?t=<code> posts kind "weekly" (and asks kind "who" with GET for the greeting).
 * The Beta tab gets two more columns, Token and Weekly link, filled for every row (new sign-ups get theirs automatically).
 * Answers go to a "Weekly" tab, one row per tester per week (answering again in the same week replaces the row), and the
 * "Trends" tab is rebuilt after every answer. Run setupWeekly() once from the editor to add the tabs and the codes for the
 * existing sign-ups. Week 1 starts on WEEK1_START and weeks run Monday to Sunday.
 * If you edit this script later, use Deploy > Manage deployments > Edit > Version: New version
 * so the same URL keeps working.
 */

// Tab names. If you rename a tab in the Sheet, change it here too, then Deploy > Manage deployments > Edit > New version.
var BETA_TAB = "Beta users";
var WEEKLY_TAB = "beta Weekly results";
var TRENDS_TAB = "beta results Trends";

var SHEET_ID = "1RswFLXkGZWzIftFU_EbhidQAKjhMwmvu5ulyYV7a3Mc";

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (body.kind === "beta") return beta(body);
    if (body.kind === "weekly") return weekly(body);
    var email = String(body.email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) {
      return json({ ok: false, error: "invalid_email" });
    }

    var sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    if (!sheet.getRange(1, 3).getValue()) sheet.getRange(1, 3, 1, 2).setValues([["Source", "Page"]]);
    var last = sheet.getLastRow();
    if (last > 1) {
      var existing = sheet.getRange(2, 2, last - 1, 1).getValues();
      for (var i = 0; i < existing.length; i++) {
        if (String(existing[i][0]).toLowerCase() === email) return json({ ok: true, duplicate: true });
      }
    }

    sheet.appendRow([
      // Same format as the older rows from the Framer form, e.g. 2025-11-16T17:37:42Z
      new Date().toISOString().replace(/\.\d+Z$/, "Z"),
      safe(email),
      safe(String(body.source || "").slice(0, 40)),
      safe(String(body.page || "").slice(0, 80)),
    ]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: "server_error" });
  } finally {
    lock.releaseLock();
  }
}

var BETA_HEADERS = ["Date", "Name", "Email", "Phone", "Hardest part", "Fair price a month", "Billing", "Page", "Token", "Weekly link"];
var WEEKLY_URL = "https://ciniapp.com/beta/week/?t=";
var WEEK1_START = "2026-11-30"; // a Monday; weeks run Monday to Sunday
var WEEKLY_HEADERS = ["Date", "Week", "Name", "Overall", "Picks", "Pill", "Notifications", "Vs hopes", "Best pick", "Missed", "Expected", "Other", "Token", "Score notes"];

function beta(body) {
  // Bots fill the hidden "website" field; people never see it. Pretend it worked.
  if (String(body.website || "")) return json({ ok: true });
  var email = String(body.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return json({ ok: false, error: "invalid_email" });
  var name = String(body.name || "").trim().slice(0, 60);
  if (!name) return json({ ok: false, error: "missing_name" });
  var device = body.device === "iOS" || body.device === "Android" ? body.device : "";
  var billing = body.billing === "monthly" || body.billing === "yearly" ? body.billing : "";

  var book = SpreadsheetApp.openById(SHEET_ID);
  var sheet = betaSheet(book);

  var row = [
    new Date().toISOString().replace(/\.\d+Z$/, "Z"),
    safe(name),
    safe(email),
    device,
    safe(String(body.hardest || "").trim().slice(0, 600)),
    safe(String(body.price || "").slice(0, 12)),
    billing,
    safe(String(body.page || "").slice(0, 80)),
  ];

  var last = sheet.getLastRow();
  if (last > 1) {
    var emails = sheet.getRange(2, 3, last - 1, 1).getValues();
    for (var i = 0; i < emails.length; i++) {
      if (String(emails[i][0]).toLowerCase() === email) {
        sheet.getRange(i + 2, 1, 1, row.length).setValues([row]);
        return json({ ok: true, updated: true });
      }
    }
  }
  var token = newToken();
  sheet.appendRow(row.concat([token, WEEKLY_URL + token]));
  return json({ ok: true });
}

// The Beta tab, created on first use, with the Token and Weekly link headers added if an older copy lacks them.
function betaSheet(book) {
  var sheet = book.getSheetByName(BETA_TAB);
  if (!sheet) {
    sheet = book.insertSheet(BETA_TAB);
    sheet.setFrozenRows(1);
  }
  sheet.getRange(1, 1, 1, BETA_HEADERS.length).setValues([BETA_HEADERS]).setFontWeight("bold");
  return sheet;
}

function newToken() {
  return Utilities.getUuid().replace(/-/g, "").slice(0, 12);
}

// Give every Beta row a token and its weekly link. Rows that already have one keep it.
function ensureTokens(sheet) {
  var last = sheet.getLastRow();
  if (last < 2) return;
  var range = sheet.getRange(2, 9, last - 1, 2);
  var vals = range.getValues();
  for (var i = 0; i < vals.length; i++) {
    if (!vals[i][0]) vals[i][0] = newToken();
    vals[i][1] = WEEKLY_URL + vals[i][0];
  }
  range.setValues(vals);
}

// Run once from the editor: adds the codes to the existing sign-ups and creates the Weekly and Trends tabs.
function setupWeekly() {
  var book = SpreadsheetApp.openById(SHEET_ID);
  ensureTokens(betaSheet(book));
  weeklySheet(book);
  rebuildTrends();
}

function weeklySheet(book) {
  var sheet = book.getSheetByName(WEEKLY_TAB);
  if (!sheet) {
    sheet = book.insertSheet(WEEKLY_TAB);
    sheet.getRange(1, 1, 1, WEEKLY_HEADERS.length).setValues([WEEKLY_HEADERS]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  } else if (!sheet.getRange(1, WEEKLY_HEADERS.length).getValue()) {
    sheet.getRange(1, WEEKLY_HEADERS.length).setValue("Score notes").setFontWeight("bold");
  }
  return sheet;
}

// Whose link is this? Returns { name, email } or null.
function testerForToken(token) {
  token = String(token || "").trim();
  if (!/^[a-z0-9]{8,32}$/i.test(token)) return null;
  var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(BETA_TAB);
  if (!sheet || sheet.getLastRow() < 2) return null;
  var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][8]) === token) return { name: String(vals[i][1]), email: String(vals[i][2]) };
  }
  return null;
}

function weekNumber(d) {
  var p = Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM-dd").split("-");
  var s = WEEK1_START.split("-");
  var days = Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(+s[0], +s[1] - 1, +s[2])) / 86400000);
  return Math.max(1, Math.floor(days / 7) + 1);
}

function weekly(body) {
  if (String(body.website || "")) return json({ ok: true });
  var who = testerForToken(body.token);
  if (!who) return json({ ok: false, error: "unknown_token" });

  var scores = {};
  var keys = ["overall", "picks", "pill", "hopes"];
  for (var i = 0; i < keys.length; i++) {
    var n = Number(body[keys[i]]);
    if (!(n >= 1 && n <= 5) || n % 1) return json({ ok: false, error: "missing_score" });
    scores[keys[i]] = n;
  }
  var notifs = String(body.notifs || "");
  if (notifs === "none") scores.notifs = "none";
  else {
    var m = Number(notifs);
    if (!(m >= 1 && m <= 5) || m % 1) return json({ ok: false, error: "missing_score" });
    scores.notifs = m;
  }
  var text = function (k) {
    return safe(String(body[k] || "").trim().slice(0, 600));
  };

  // Optional notes left beside the five scores, saved as "overall: ..." lines in one cell.
  var labels = { overall: "overall", picks: "picks", pill: "badge", notifs: "notifications", hopes: "vs hopes" };
  var notes = [];
  var given = body.notes && typeof body.notes === "object" ? body.notes : {};
  for (var key in labels) {
    var nt = String(given[key] || "").trim().slice(0, 600);
    if (nt) notes.push(labels[key] + ": " + nt);
  }

  var now = new Date();
  var week = weekNumber(now);
  var token = String(body.token).trim();
  var row = [
    now.toISOString().replace(/\.\d+Z$/, "Z"),
    week,
    safe(who.name),
    scores.overall,
    scores.picks,
    scores.pill,
    scores.notifs,
    scores.hopes,
    text("best"),
    text("missed"),
    text("expected"),
    text("other"),
    token,
    safe(notes.join("\n")),
  ];

  var sheet = weeklySheet(SpreadsheetApp.openById(SHEET_ID));
  var last = sheet.getLastRow();
  var updated = false;
  if (last > 1) {
    var keysCol = sheet.getRange(2, 1, last - 1, 13).getValues();
    for (var j = 0; j < keysCol.length; j++) {
      if (String(keysCol[j][12]) === token && Number(keysCol[j][1]) === week) {
        sheet.getRange(j + 2, 1, 1, row.length).setValues([row]);
        updated = true;
        break;
      }
    }
  }
  if (!updated) sheet.appendRow(row);
  try {
    rebuildTrends();
  } catch (err) {
    // The answer is saved; the Trends tab will catch up on the next one.
  }
  return json({ ok: true, week: week, updated: updated });
}

// One block per question: a row per tester, a column per week, then the change since last week and since week 1.
function rebuildTrends() {
  var book = SpreadsheetApp.openById(SHEET_ID);
  var weekly = book.getSheetByName(WEEKLY_TAB);
  var trends = book.getSheetByName(TRENDS_TAB) || book.insertSheet(TRENDS_TAB);
  trends.clear();
  if (!weekly || weekly.getLastRow() < 2) return;

  var rows = weekly.getRange(2, 1, weekly.getLastRow() - 1, 13).getValues();
  var maxWeek = 1;
  var names = [];
  var byTester = {};
  rows.forEach(function (r) {
    var wk = Number(r[1]);
    if (wk > maxWeek) maxWeek = wk;
    var id = String(r[12]);
    if (!byTester[id]) {
      byTester[id] = { name: String(r[2]), rows: {} };
      names.push(id);
    }
    byTester[id].rows[wk] = r;
  });

  var metrics = [["Overall", 3], ["Picks match taste", 4], ["Pill matches taste", 5], ["Notifications useful", 6], ["Compared to hopes", 7]];
  var width = maxWeek + 3;
  var out = [];
  var bold = [];
  var changeCols = [];
  var pad = function (a) {
    while (a.length < width) a.push("");
    return a;
  };
  var num = function (v) {
    return typeof v === "number" ? v : null;
  };
  var round = function (v) {
    return Math.round(v * 100) / 100;
  };
  // latest minus the one before it, and latest minus the first, from a list of numbers-or-null by week
  var changes = function (series) {
    var seen = series.filter(function (v) {
      return v !== null;
    });
    if (seen.length < 2) return ["", ""];
    var latest = seen[seen.length - 1];
    return [round(latest - seen[seen.length - 2]), round(latest - seen[0])];
  };

  out.push(pad(["Updated " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm")]));
  out.push(pad([]));

  metrics.forEach(function (m) {
    var head = ["" + m[0]];
    for (var w = 1; w <= maxWeek; w++) head.push("Week " + w);
    head.push("Since last", "Since week 1");
    bold.push(out.length + 1);
    out.push(head);
    var first = out.length + 1;

    var avgSeries = [];
    for (var w2 = 1; w2 <= maxWeek; w2++) avgSeries.push([]);
    names.forEach(function (id) {
      var t = byTester[id];
      var line = [t.name];
      var series = [];
      for (var w = 1; w <= maxWeek; w++) {
        var r = t.rows[w];
        var v = r ? r[m[1]] : "";
        line.push(v);
        series.push(num(v));
        if (num(v) !== null) avgSeries[w - 1].push(v);
      }
      out.push(pad(line.concat(changes(series))));
    });
    var avgLine = ["Everyone"];
    var avgNums = [];
    avgSeries.forEach(function (list) {
      if (list.length) {
        var a = round(
          list.reduce(function (x, y) {
            return x + y;
          }, 0) / list.length
        );
        avgLine.push(a);
        avgNums.push(a);
      } else {
        avgLine.push("");
        avgNums.push(null);
      }
    });
    bold.push(out.length + 1);
    out.push(pad(avgLine.concat(changes(avgNums))));
    changeCols.push([first, out.length - first + 1]);
    out.push(pad([]));
  });

  trends.getRange(1, 1, out.length, width).setValues(out);
  bold.forEach(function (r) {
    trends.getRange(r, 1, 1, width).setFontWeight("bold");
  });
  changeCols.forEach(function (c) {
    trends.getRange(c[0], width - 1, c[1], 2).setNumberFormat("+0.##;-0.##;0");
  });
  trends.setColumnWidth(1, 190);
  trends.setFrozenColumns(1);
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.kind === "who") {
    var who = testerForToken(p.t);
    return who ? json({ ok: true, name: who.name }) : json({ ok: false, error: "unknown_token" });
  }
  return json({ ok: false, error: "bad_request" });
}

// Stop anything that looks like a formula from running in the Sheet.
function safe(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
