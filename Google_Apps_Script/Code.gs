// --- HELPER FUNCTIONS ---
function getScriptProp_(key) {
  return PropertiesService.getScriptProperties().getProperty(key);
}

function setScriptProp_(key, value) {
  PropertiesService.getScriptProperties().setProperty(key, value);
}

/**
 * A robust, standalone logger that writes data to the 'Debug_Log' sheet.
 * It is designed to be as simple as possible to avoid errors.
 * @param {string} action - A description of the step being logged.
 * @param {object | string} payload - The data to log. It will be converted to a string.
 */
function superLog(action, payload) {
  try {
    const sheet = SpreadsheetApp.openById(getScriptProp_(CRM_SPREADSHEET_ID)).getSheetByName('Debug_Log');
    if (sheet) {
      // Convert the payload to a readable string format (JSON)
      const payloadAsString = JSON.stringify(payload, null, 2); // The '2' makes it nicely formatted
      sheet.appendRow([new Date(), action, payloadAsString]);
    }
  } catch (e) {
    // If logging fails, it will write to the internal Apps Script logs,
    // but it will NOT crash the main doPost function.
    console.error(`SUPERLOG FAILED: Could not write '${action}'. Error: ${e.message}`);
  }
}