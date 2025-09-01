/**
 * Sends an HTML email via GmailApp.
 * @param {string} to - Recipient email address.
 * @param {string} subject - Email subject.
 * @param {string} htmlBody - The HTML content of the email.
 * @param {string} [cc] - Optional CC email address.
 */
function sendEmail_(to, subject, htmlBody, cc) {
  if (!to) throw new Error("Recipient 'to' address is required.");
  GmailApp.sendEmail(to, subject, '', {
    htmlBody: htmlBody,
    cc: cc || getScriptProp_('DEFAULT_SENDER_CC') || ''
  });
}