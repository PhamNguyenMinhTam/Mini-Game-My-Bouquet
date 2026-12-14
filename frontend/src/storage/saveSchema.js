import {defaults, customizationSizes} from '../config/customization.js';
import {arrangementDefaults} from '../features/bouquet/utils/arrangement.js';
import {careQuestions} from '../features/daily-care/dailyCareData.js';
import {normalizeFlowerCare} from '../features/daily-care/dailyCareModel.js';
import {manifest, questions} from '../../../knowledge-base/runtime.js';
import {ARRANGEMENT_VERSION} from '../graphics/bouquet/arrangementEngine.js';
import {defaultHomeTheme} from '../config/homeThemes.js';

export const STORAGE_KEY = 'my-bouquet-excel-v2';
export const SAVE_VERSION = 3;

const emptyAnswers = () => Object.fromEntries(questions.map(question => [question.id, null]));
const emptyBouquet = () => ({
  instanceId: null,
  bouquetId: null,
  combinationKey: null,
  bouquetKey: null,
  knowledgeBaseVersion: null,
  compositionVersion: null,
  arrangementVersion: ARRANGEMENT_VERSION,
  answers: [],
  flowerIds: [],
  positions: arrangementDefaults.map(position => ({...position})),
  letter: null,
});

export function createDefaultSave() {
  return {
    version: SAVE_VERSION,
    knowledgeBaseVersion: manifest.version,
    questionnaire: {
      currentQuestionIndex: 0,
      answers: emptyAnswers(),
      status: 'not_started',
    },
    activeBouquet: emptyBouquet(),
    legacyBouquet: {
      answers: [],
      flowerIds: [],
      positions: arrangementDefaults.slice(0, 5).map(position => ({...position})),
      complete: false,
    },
    legacyQuestionnaire: {
      answers: [],
      status: 'not_started',
    },
    flowerJournal: {
      unlockedFlowerIds: [],
      legacyUnlockedIds: [],
    },
    custom: {...defaults},
    positions: arrangementDefaults.map(position => ({...position})),
    hasVase: false,
    complete: false,
    notifications: {items: []},
    careDate: '',
    care: Array(careQuestions.length).fill(null),
    dailyCare: {day: '', completed: []},
    flowerCare: normalizeFlowerCare(),
    reflections: {},
    sound: true,
    theme: defaultHomeTheme,
  };
}

export {customizationSizes};
