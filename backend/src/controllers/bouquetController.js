import {runtimeKnowledgeBase as knowledgeBase} from '../../../knowledge-base/runtime.js';
import {composeLetter} from '../services/letters/letterComposer.js';
import {validateCompositionRequest} from '../validators/questionnaireValidator.js';

export function getV2Questions(req, res) {
  res.set('Cache-Control', 'public, max-age=300').json({
    knowledgeBaseVersion: knowledgeBase.manifest.version,
    referencePeriodDays: knowledgeBase.manifest.referencePeriodDays,
    responseScale: knowledgeBase.responseScales[0],
    questions: knowledgeBase.questions.map(({id, order, topic, title, text, polarity, responseScaleId, referencePeriodDays, narrativeGroup}) => ({
      id, order, topic, title, text, polarity, responseScaleId, referencePeriodDays, narrativeGroup,
    })),
  });
}

export function getV2Flowers(req, res) {
  res.set('Cache-Control', 'public, max-age=300').json(knowledgeBase.flowers.map(flower => ({
    id: flower.id,
    vietnameseName: flower.vietnameseName,
    englishName: flower.englishName,
    botanicalName: flower.botanicalName,
    primaryColor: flower.primaryColor,
    secondaryColor: flower.secondaryColor,
    colorDescription: flower.colorDescription,
    symbolicTheme: flower.symbolicTheme,
    spriteId: flower.spriteId,
  })));
}

export function postComposeBouquet(req, res) {
  res.set('Cache-Control', 'no-store');
  try {
    const answers = validateCompositionRequest(req.body);
    const result = composeLetter(answers, {knowledgeBaseVersion: req.body.knowledgeBaseVersion});
    res.status(200).json(result);
  } catch (error) {
    if (error?.code) {
      const status = error.code === 'UNSUPPORTED_KNOWLEDGE_BASE_VERSION' ? 409 : 400;
      return res.status(status).json({
        error: {
          code: error.code,
          message: error.message,
        },
      });
    }
    throw error;
  }
}
