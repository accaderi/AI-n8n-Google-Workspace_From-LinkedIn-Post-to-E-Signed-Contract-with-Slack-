/**
 * Returns a pre-filled Google Form URL.
 * @param {string} formId - The ID of the Google Form.
 * @param {object} answersMap - A map of item titles to pre-filled values.
 * @returns {string} The pre-filled URL.
 */
function getPrefilledFormUrl(formId, answersMap) {
  const form = FormApp.openById(formId);
  const response = form.createResponse();
  const items = form.getItems();

  items.forEach(item => {
    const title = item.getTitle();
    const answer = answersMap[title];
    if (answer === undefined || answer === null) return;

    try {
      let itemResponse;
      switch (item.getType()) {
        case FormApp.ItemType.TEXT:
        case FormApp.ItemType.PARAGRAPH_TEXT:
          itemResponse = item.asTextItem().createResponse(String(answer));
          break;
        case FormApp.ItemType.MULTIPLE_CHOICE:
          itemResponse = item.asMultipleChoiceItem().createResponse(String(answer));
          break;
        case FormApp.ItemType.CHECKBOX:
          itemResponse = item.asCheckboxItem().createResponse(Array.isArray(answer) ? answer.map(String) : [String(answer)]);
          break;
        case FormApp.ItemType.LIST:
          itemResponse = item.asListItem().createResponse(String(answer));
          break;
        default:
          break;
      }
      if (itemResponse) {
        response.withItemResponse(itemResponse);
      }
    } catch (e) {
      Logger.log(`Could not pre-fill item "${title}" with value "${answer}". Error: ${e.message}`);
    }
  });

  return response.toPrefilledUrl();
}