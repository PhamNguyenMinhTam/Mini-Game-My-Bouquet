import manifest from './v2/manifest.json' with {type: 'json'};
import responseScales from './v2/response-scales.json' with {type: 'json'};
import questions from './v2/questions.json' with {type: 'json'};
import flowers from './v2/flowers.json' with {type: 'json'};
import messages from './v2/messages.json' with {type: 'json'};
import researchSources from './v2/research-sources.json' with {type: 'json'};
import flowerEvidence from './v2/flower-evidence.json' with {type: 'json'};
import narrativeGroups from './v2/narrative-groups.json' with {type: 'json'};

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const child of Object.values(value)) deepFreeze(child);
  return Object.freeze(value);
}

export const knowledgeBase = deepFreeze({
  manifest,
  responseScales,
  questions,
  flowers,
  messages,
  researchSources,
  flowerEvidence,
  narrativeGroups,
});

export {manifest, responseScales, questions, flowers, messages, researchSources, flowerEvidence, narrativeGroups};
export {validateKnowledgeBase, assertValidKnowledgeBase} from './utils/validateKnowledgeBase.js';
export {
  getQuestionById,
  getFlowerById,
  resolveFlower,
  resolveMessage,
  resolveBouquet,
  validateAnswer,
} from './utils/resolveKnowledgeBase.js';
