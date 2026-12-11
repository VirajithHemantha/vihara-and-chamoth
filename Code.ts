/**
 * Vihara & Chamoth – Wedding RSVP & Wishes → Google Sheets
 * ---------------------------------------------------------
 * Paste this whole file into Google Apps Script (Extensions → Apps Script).
 * It is plain JavaScript, so it works as Code.gs too.
 *
 * - Writes RSVPs to the "RSVP" sheet and wishes to the "Wishes" sheet.
 * - Creates each sheet automatically (with styled headers) if it is missing.
 * - Wishes are only stored in the sheet; they are never shown on the website.
 */

const SPREADSHEET_ID = "10diFevxbT3Tas53OdFUq8VopMbqvatjgjPZdqT5FNBg";
const TIMEZONE = "Asia/Colombo";

const SHEETS = {
  rsvp: {
    name: "RSVP",
    headers: ["Timestamp", "Name", "Phone", "Attendance", "Guests", "Invited As"],
    widths: [170, 200, 140, 130, 80, 220],
  },
  wish: {
    name: "Wishes",
    headers: ["Timestamp", "Name", "Wish", "Invited As"],
    widths: [170, 200, 480, 220],
  },
};

/* ------------------------------------------------------------------ */
/* Web app entry points                                                */
/* ------------------------------------------------------------------ */

function doPost(e) {
  return handleRequest_(e);
}

function doGet(e) {
  // Opening the web-app URL in a browser shows a simple health check.
  if (!e || !e.parameter || !e.parameter.formName) {
    return json_({ result: "ok", message: "Vihara & Chamoth wedding endpoint is running." });
  }
  return handleRequest_(e);
}

/**
 * Run this once from the Apps Script editor (select "setup" → Run)
 * to authorize the script and create both sheets with headers.
 */
function setup() {
  Object.keys(SHEETS).forEach(function (key) {
    getSheet_(key);
  });
  Logger.log("Sheets ready: " + Object.keys(SHEETS).map(function (k) { return SHEETS[k].name; }).join(", "));
}

/* ------------------------------------------------------------------ */
/* Core                                                                */
/* ------------------------------------------------------------------ */

function handleRequest_(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
  } catch (err) {
    return json_({ result: "error", error: "Server busy, please try again." });
  }

  try {
    const params = (e && e.parameter) || {};
    const formName = String(params.formName || "").toLowerCase();
    const config = SHEETS[formName];

    if (!config) {
      return json_({ result: "error", error: "Invalid formName" });
    }

    // Basic validation
    if (!clean_(params["Name"])) {
      return json_({ result: "error", error: "Name is required" });
    }
    if (formName === "wish" && !clean_(params["Wish"])) {
      return json_({ result: "error", error: "Wish is required" });
    }

    const sheet = getSheet_(formName);
    const row = config.headers.map(function (header) {
      if (header === "Timestamp") return new Date();
      return clean_(params[header]);
    });

    sheet.appendRow(row);
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 1).setNumberFormat("yyyy-mm-dd hh:mm:ss");
    sheet.getRange(lastRow, 1, 1, config.headers.length).setVerticalAlignment("top").setWrap(true);

    return json_({ result: "success", sheet: config.name, row: lastRow });
  } catch (error) {
    return json_({ result: "error", error: String(error && error.message ? error.message : error) });
  } finally {
    lock.releaseLock();
  }
}

/** Returns the sheet for a form, creating it and its header row if needed. */
function getSheet_(formName) {
  const config = SHEETS[formName];
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  if (ss.getSpreadsheetTimeZone() !== TIMEZONE) {
    ss.setSpreadsheetTimeZone(TIMEZONE);
  }

  let sheet = ss.getSheetByName(config.name);
  if (!sheet) {
    sheet = ss.insertSheet(config.name);
  }
  ensureHeaders_(sheet, config);
  return sheet;
}

function ensureHeaders_(sheet, config) {
  const headers = config.headers;
  const width = headers.length;

  if (sheet.getLastRow() > 0) {
    const current = sheet.getRange(1, 1, 1, width).getDisplayValues()[0];
    const matches = headers.every(function (h, i) { return current[i] === h; });
    if (matches) return;

    // Row 1 holds data instead of headers: push it down instead of overwriting it.
    if (current[0] !== "Timestamp") {
      sheet.insertRowBefore(1);
    }
  }

  const headerRange = sheet.getRange(1, 1, 1, width);
  headerRange
    .setValues([headers])
    .setFontWeight("bold")
    .setFontColor("#FFFFFF")
    .setBackground("#1D4430")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  sheet.setRowHeight(1, 32);
  sheet.setFrozenRows(1);

  config.widths.forEach(function (w, i) {
    sheet.setColumnWidth(i + 1, w);
  });
}

/** Trims, limits length, and blocks spreadsheet formula injection. */
function clean_(value) {
  let text = value === undefined || value === null ? "" : String(value).trim();
  if (text.length > 2000) text = text.substring(0, 2000);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
