import manifest from './v2/manifest.json' with {type: 'json'};
import responseScales from './v2/response-scales.json' with {type: 'json'};
import questions from './v2/questions.json' with {type: 'json'};
import flowers from './v2/flowers.json' with {type: 'json'};
import messages from './v2/messages.json' with {type: 'json'};
import narrativeGroups from './v2/narrative-groups.json' with {type: 'json'};
import researchMetadata from './v2/research-metadata.json' with {type: 'json'};
import researchSources from './v2/research-sources.json' with {type: 'json'};
import flowerEvidence from './v2/flower-evidence.json' with {type: 'json'};
import responseInterpretations from './v2/response-interpretations.json' with {type: 'json'};
import supportiveStrategies from './v2/supportive-strategies.json' with {type: 'json'};
import flowerVisualSpecifications from './v2/flower-visual-specifications.json' with {type: 'json'};
import graphicsProductionManifest from './v2/graphics-production-manifest.json' with {type: 'json'};
import dailyCare from './v2/daily-care.json' with {type: 'json'};
import gameDesignEvidence from './v2/game-design-evidence.json' with {type: 'json'};
import researchTraceability from './v2/research-traceability.json' with {type: 'json'};
import releaseManifest from './v2/release-manifest.json' with {type: 'json'};

const enrich = (records, collection) => records.map(record => ({
  ...record,
  ...researchMetadata[collection][record.id],
}));
const researchedQuestions = enrich(questions, 'questions');
const researchedFlowers = enrich(flowers, 'flowers');
const researchedMessages = enrich(messages, 'messages');
const researchedNarrativeGroups = enrich(narrativeGroups, 'narrativeGroups');

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const child of Object.values(value)) deepFreeze(child);
  return Object.freeze(value);
}

export const knowledgeBase = deepFreeze({
  manifest,
  responseScales,
  questions: researchedQuestions,
  flowers: researchedFlowers,
  messages: researchedMessages,
  narrativeGroups: researchedNarrativeGroups,
  researchSources,
  flowerEvidence,
  responseInterpretations,
  supportiveStrategies,
  flowerVisualSpecifications,
  graphicsProductionManifest,
  dailyCare,
  gameDesignEvidence,
  researchTraceability,
  releaseManifest,
});

export {
  manifest,
  responseScales,
  researchedQuestions as questions,
  researchedFlowers as flowers,
  researchedMessages as messages,
  researchSources,
  flowerEvidence,
  responseInterpretations,
  supportiveStrategies,
  flowerVisualSpecifications,
  graphicsProductionManifest,
  dailyCare,
  gameDesignEvidence,
  researchTraceability,
  releaseManifest,
  researchedNarrativeGroups as narrativeGroups,
};
export {
  validateKnowledgeBase,
  assertValidKnowledgeBase,
  validateDailyCare,
} from './utils/validateKnowledgeBase.js';
export {
  getQuestionById,
  getFlowerById,
  resolveFlower,
  resolveMessage,
  resolveBouquet,
  validateAnswer,
} from './utils/resolveKnowledgeBase.js';
export {
  AnswerValidationError,
  validateAnswerValue,
  validateQuestionId,
  validateAnswerMap,
  validateAnswerVector,
  normalizeAnswers,
  isQuestionnaireComplete,
} from './utils/answerValidation.js';
export {
  encodeBouquetId,
  decodeBouquetId,
  encodeCombinationKey,
  decodeCombinationKey,
  createBouquetIdentity,
} from './utils/combinationEngine.js';
