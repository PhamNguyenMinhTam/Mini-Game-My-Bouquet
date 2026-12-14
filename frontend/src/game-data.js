export {default as flowers} from './features/flowers/flowers.json' with {type:'json'};
export {v2Flowers, flowerById, flowerIndex, flowerIndexById} from './features/flowers/flowerCatalog.js';
export {questions, themes, levels, responseScale, narrativeGroups} from './features/questionnaire/questionnaireData.js';
export {
  arrangementDefaults,
  flowerIds,
  bouquetId,
  answerKey,
  decodeBouquetId,
  decodeLegacyAnswerKey,
  legacyAnswerKey,
  legacyBouquetId,
} from './features/bouquet/utils/arrangement.js';
export {defaults, vaseColors, wallColors, shapeNames, decorNames, patternNames, windowNames, itemNames} from './config/customization.js';
export {careQuestions, careActions, careMessages} from './features/daily-care/dailyCareData.js';
export {normalizeSave} from './storage/saveValidation.js';
export {localDay} from './utils/localDate.js';
