const SPREADSHEET_ID = getScriptProp_(CRM_SPREADSHEET_ID);

function doPost(e) {
  return handleRequest(e);
}

function doGet(e) {
  return handleRequest(e);
}

function handleRequest(e) {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Debug_Log');
    
    let data = {};
    
    // Handle JSON POST data
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        // If not JSON, treat as plain text
        data.rawBody = e.postData.contents;
      }
    }
    
    // Handle form parameters (both GET and POST form data)
    if (e.parameter) {
      data = { ...data, ...e.parameter };
    }
    
    // Extract the specific parameters you're looking for
    const token = data.token || 'No token';
    const action = data.action || 'No action';
    const formId = data.formId || 'No formId';
    const answersMap = data.answersMap || {};
    
    // Log the received data for debugging
    // sheet.appendRow([
    //   new Date(), 
    //   'REQUEST_RECEIVED', 
    //   `Token: ${token}, Action: ${action}, FormId: ${formId}, AnswersMap: ${JSON.stringify(answersMap)}`
    // ]);
    
    if (token !== getScriptProp_('WEBHOOK_TOKEN')) {
      return ContentService.createTextOutput(JSON.stringify({ error: 'unauthorized' }))
                          .setMimeType(ContentService.MimeType.JSON);
    }

    let output; // Declare output variable

    switch (action) {
      case 'createContract':
        output = createContractFromTemplate(answersMap || {});
        break;
      
      case 'prefillForm':
        const formUrl = getPrefilledFormUrl(formId, answersMap || {});
        
        sheet.appendRow([
          new Date(),
          'PREFILL_FORM_SUCCESS',
          formUrl
        ]); 

        output = { url: formUrl };
        break;

      case 'sendEmail':
        // Extract email parameters directly from data
        const to = data.to;
        const subject = data.subject; 
        const htmlBody = data.htmlBody;
        const cc = data.cc || null;
        
        // Validate required fields
        if (!to || !subject || !htmlBody) {
          throw new Error(`Missing required email fields. Received - to: ${to}, subject: ${subject}, htmlBody: ${htmlBody ? 'present' : 'missing'}`);
        }
        
        sendEmail_(to, subject, htmlBody, cc);
        output = { ok: true, message: 'Email sent successfully' };
        break;
      
      default:
        output = { ok: true, note: 'no action matched', receivedAction: action };
        break;
    }
    
    // Return the actual output as JSON for structured responses
    return ContentService.createTextOutput(JSON.stringify(output))
                         .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    console.error('Error:', err);
    
    // Log error to sheet as well
    try {
      const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('Debug_Log');
      sheet.appendRow([new Date(), 'ERROR', err.message]);
    } catch (logErr) {
      console.error('Could not log to sheet:', logErr);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ 
      error: err.message,
      stack: err.stack 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}