/**
 * Intenceo contact form → Google Sheet
 * Deploy as Web app: Execute as Me, Who has access: Anyone
 *
 * Sheet columns: Timestamp | Name | Email | Message | Environment
 *
 * The website submits application/x-www-form-urlencoded fields via a hidden form (no fetch/CORS).
 * JSON POST bodies are still accepted for other clients.
 */

var SPREADSHEET_ID = "1CzcZ09C4rzLqSqzgXQ03MeSSVU0MKwvQL95sQ_Tzzqc";
var SHEET_NAME = "Sheet1";
var FORM_SECRET = "";

function doGet() {
  return ContentService.createTextOutput("Intenceo contact endpoint is running.").setMimeType(
    ContentService.MimeType.TEXT
  );
}

function doPost(e) {
  try {
    var payload = parsePayload_(e);

    if (FORM_SECRET) {
      var sent = payload.secret || (e.parameter && e.parameter.secret) || "";
      if (sent !== FORM_SECRET) {
        return jsonOut_({ ok: false, error: "Unauthorized" });
      }
    }

    var name = String(payload.name || "").trim();
    var email = String(payload.email || "").trim();
    var message = String(payload.message || "").trim();
    var environment = String(payload.environment || "unknown").trim();

    if (!name || !email || !message) {
      return jsonOut_({ ok: false, error: "Missing name, email, or message" });
    }

    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      throw new Error("Sheet not found: " + SHEET_NAME);
    }

    sheet.appendRow([new Date(), name, email, message, environment]);

    return jsonOut_({ ok: true });
  } catch (err) {
    return jsonOut_({
      ok: false,
      error: err.message ? String(err.message) : String(err)
    });
  }
}

function parsePayload_(e) {
  var out = {};
  if (e.postData && e.postData.contents) {
    try {
      out = JSON.parse(e.postData.contents);
    } catch (ignore) {}
  }
  if (e.parameter && Object.keys(e.parameter).length > 0) {
    out.name = out.name || e.parameter.name;
    out.email = out.email || e.parameter.email;
    out.message = out.message || e.parameter.message;
    out.environment = out.environment || e.parameter.environment;
    out.secret = out.secret || e.parameter.secret;
  }
  return out;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
