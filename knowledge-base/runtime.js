import manifest from './v2/manifest.json' with {type: 'json'};
import responseScales from './v2/response-scales.json' with {type: 'json'};
import sourceQuestions from './v2/questions.json' with {type: 'json'};
import sourceFlowers from './v2/flowers.json' with {type: 'json'};
import sourceMessages from './v2/messages.json' with {type: 'json'};
import sourceNarrativeGroups from './v2/narrative-groups.json' with {type: 'json'};

const questions = sourceQuestions.map(({id, order, topic, title, text, polarity, responseScaleId, referencePeriodDays, narrativeGroup}) => ({
  id, order, topic, title, text, polarity, responseScaleId, referencePeriodDays, narrativeGroup,
}));
const flowers = sourceFlowers.map(({id, questionId, answerValue, vietnameseName, englishName, botanicalName, primaryColor, secondaryColor, colorDescription, symbolicTheme, spriteId, messageId}) => ({
  id, questionId, answerValue, vietnameseName, englishName, botanicalName, primaryColor, secondaryColor, colorDescription, symbolicTheme, spriteId, messageId,
}));
const messages = sourceMessages.map(({id, flowerId, questionId, answerValue, narrativeGroup, text}) => ({
  id, flowerId, questionId, answerValue, narrativeGroup, text,
}));
const narrativeGroups = sourceNarrativeGroups.map(({id, order, title, questionIds}) => ({
  id, order, title, questionIds,
}));

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const child of Object.values(value)) deepFreeze(child);
  return Object.freeze(value);
}

export const runtimeKnowledgeBase = deepFreeze({
  manifest,
  responseScales,
  questions,
  flowers,
  messages,
  narrativeGroups,
});

export {manifest, responseScales, questions, flowers, messages, narrativeGroups};
