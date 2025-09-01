/**
 * Creates a contract from a template, replaces placeholders, and exports a PDF.
 * @param {object} params - The contract parameters.
 * @returns {{docUrl: string, pdfUrl: string}}
 */
function createContractFromTemplate(params) {
  const {
    templateFileId, outputFolderId, clientName, company, servicePackage,
    startDate, price, currency, scopeSummary, contractFileName
  } = params;

  const tplId = templateFileId || getScriptProp_('DOC_TEMPLATE_FILE_ID');
  const outFolderId = outputFolderId || getScriptProp_('DRIVE_OUTPUT_FOLDER_ID');
  if (!tplId || !outFolderId) {
    throw new Error('Missing templateFileId or outputFolderId in parameters or Script Properties.');
  }

  const templateFile = DriveApp.getFileById(tplId);
  const outputFolder = DriveApp.getFolderById(outFolderId);
  const newFileName = contractFileName || `Contract - ${clientName || 'Client'}`;
  
  const newFile = templateFile.makeCopy(newFileName, outputFolder);
  const doc = DocumentApp.openById(newFile.getId());
  const body = doc.getBody();

  const replacements = {
    '{{CLIENT_NAME}}': clientName || '',
    '{{COMPANY}}': company || '',
    '{{SERVICE_PACKAGE}}': servicePackage || '',
    '{{START_DATE}}': startDate || '',
    '{{PRICE}}': price || '',
    '{{CURRENCY}}': currency || '',
    '{{SCOPE_SUMMARY}}': scopeSummary || ''
  };

  Object.keys(replacements).forEach(key => {
    body.replaceText(key, String(replacements[key]));
  });

  doc.saveAndClose();

  const pdfBlob = newFile.getAs('application/pdf');
  const pdfFile = outputFolder.createFile(pdfBlob).setName(newFileName + '.pdf');

  // Make files publicly readable if needed by e-sign provider, otherwise keep private
  // newFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  // pdfFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return { docUrl: newFile.getUrl(), pdfUrl: pdfFile.getUrl() };
}