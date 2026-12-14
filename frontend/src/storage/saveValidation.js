import {normalizeNotifications} from '../features/notifications/notifications.js';
import {SAVE_VERSION, createDefaultSave, customizationSizes} from './saveSchema.js';
import {arrangementDefaults, flowerIds as resolveFlowerIndexes} from '../features/bouquet/utils/arrangement.js';
import {careQuestions} from '../features/daily-care/dailyCareData.js';
import {normalizeDailyCare, normalizeFlowerCare, normalizeReflections} from '../features/daily-care/dailyCareModel.js';
import {manifest, questions} from '../../../knowledge-base/runtime.js';
import {ARRANGEMENT_VERSION, restoreArrangement} from '../graphics/bouquet/arrangementEngine.js';
import {normalizeHomeTheme} from '../config/homeThemes.js';

const questionIds = questions.map(question => question.id);
const supportedKnowledgeBaseVersions = new Set([manifest.version, ...(manifest.compatibleVersions ?? [])]);
const isRecord = value => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const validAnswers = values => Array.isArray(values) && values.length === questions.length &&
  values.every(value => Number.isInteger(value) && value >= 0 && value <= 4);

function normalizePositions(rawPositions, defaults) {
  if (!Array.isArray(rawPositions) || rawPositions.length !== defaults.length) {
    return defaults.map(position => ({...position}));
  }
  return rawPositions.map((position, index) =>
    Number.isFinite(position?.x) && Number.isFinite(position?.y)
      ? {x: Math.max(100, Math.min(205, position.x)), y: Math.max(35, Math.min(110, position.y))}
      : {...defaults[index]});
}

function normalizeLegacySave(raw, base) {
  const oldAnswers = Array.isArray(raw.answers) && raw.answers.length <= 5 &&
    raw.answers.every(value => Number.isInteger(value) && value >= 0 && value < 5)
    ? raw.answers.slice()
    : [];
  const completed = raw.complete === true && oldAnswers.length === 5;
  const legacyDefaults = arrangementDefaults.slice(0, 5);
  base.legacyBouquet = {
    answers: oldAnswers,
    flowerIds: oldAnswers.map((value, index) => index * 5 + value),
    positions: normalizePositions(raw.positions, legacyDefaults),
    complete: completed,
  };
  base.legacyQuestionnaire = {
    answers: completed ? [] : oldAnswers,
    status: completed || oldAnswers.length === 0 ? 'not_started' : 'in_progress',
  };
  base.flowerJournal.legacyUnlockedIds = Array.isArray(raw.unlocked)
    ? [...new Set(raw.unlocked.filter(value => Number.isInteger(value) && value >= 0 && value < 25))]
    : [];
  base.positions = normalizePositions(raw.positions, legacyDefaults).concat(
    arrangementDefaults.slice(5).map(position => ({...position})),
  );
  base.complete = completed;
  base.hasVase = raw.hasVase === true;
  return base;
}

function normalizeQuestionnaire(raw) {
  const base = {
    currentQuestionIndex: 0,
    answers: Object.fromEntries(questionIds.map(questionId => [questionId, null])),
    status: 'not_started',
  };
  if (!isRecord(raw)) return base;
  if (!isRecord(raw.answers) || Object.keys(raw.answers).some(id => !questionIds.includes(id))) return base;
  for (const questionId of questionIds) {
    const value = raw.answers[questionId];
    if (value === null || value === undefined) continue;
    if (!Number.isInteger(value) || value < 0 || value > 4) continue;
    base.answers[questionId] = value;
  }
  base.currentQuestionIndex = Number.isInteger(raw.currentQuestionIndex)
    ? Math.max(0, Math.min(questionIds.length - 1, raw.currentQuestionIndex))
    : 0;
  const answeredCount = questionIds.filter(questionId => base.answers[questionId] !== null).length;
  base.status = raw.status === 'completed' && answeredCount === questionIds.length
    ? 'completed'
    : raw.status === 'in_progress' || (raw.status === 'completed' && answeredCount > 0)
      ? 'in_progress'
      : 'not_started';
  return base;
}

function normalizeActiveBouquet(raw) {
  const empty = createDefaultSave().activeBouquet;
  if (!isRecord(raw) || !validAnswers(raw.answers)) return empty;
  try {
    const expectedFlowerIds = resolveFlowerIndexes(raw.answers).map(index => `F${String(index + 1).padStart(3, '0')}`);
    if (!Array.isArray(raw.flowerIds) || raw.flowerIds.length !== expectedFlowerIds.length ||
        raw.flowerIds.some((id, index) => id !== expectedFlowerIds[index])) return empty;
    const letterResult = isRecord(raw.letter) && isRecord(raw.letter.letter) &&
      Array.isArray(raw.letter.letter.paragraphs) && raw.letter.letter.paragraphs.length === 5 &&
      typeof raw.letter.letter.fullText === 'string' &&
      raw.letter.combinationKey === raw.answers.join('') &&
      raw.letter.bouquetId > 0
      ? raw.letter
      : null;
    if (!letterResult) return empty;
    const positions = restoreArrangement(expectedFlowerIds, raw.bouquetKey, raw.positions);
    return {
      instanceId: typeof raw.instanceId === 'string' ? raw.instanceId : null,
      bouquetId: Number.isSafeInteger(raw.bouquetId) && raw.bouquetId >= 1 ? raw.bouquetId : null,
      combinationKey: typeof raw.combinationKey === 'string' && /^[0-4]{10}$/.test(raw.combinationKey) ? raw.combinationKey : null,
      bouquetKey: typeof raw.bouquetKey === 'string' && /^v2-[0-4]{10}$/.test(raw.bouquetKey) ? raw.bouquetKey : null,
      knowledgeBaseVersion: supportedKnowledgeBaseVersions.has(raw.knowledgeBaseVersion) ? raw.knowledgeBaseVersion : null,
      compositionVersion: typeof raw.compositionVersion === 'string' ? raw.compositionVersion : null,
      arrangementVersion: ARRANGEMENT_VERSION,
      answers: raw.answers.slice(),
      flowerIds: expectedFlowerIds,
      positions,
      letter: letterResult,
    };
  } catch {
    return empty;
  }
}

function normalizeV3Save(raw, base) {
  base.questionnaire = normalizeQuestionnaire(raw.questionnaire);
  base.activeBouquet = normalizeActiveBouquet(raw.activeBouquet);
  if (isRecord(raw.legacyBouquet)) {
    const answers = Array.isArray(raw.legacyBouquet.answers) &&
      raw.legacyBouquet.answers.length <= 5 &&
      raw.legacyBouquet.answers.every(value => Number.isInteger(value) && value >= 0 && value < 5)
      ? raw.legacyBouquet.answers.slice()
      : [];
    base.legacyBouquet = {
      answers,
      flowerIds: answers.map((value, index) => index * 5 + value),
      positions: normalizePositions(raw.legacyBouquet.positions, arrangementDefaults.slice(0, 5)),
      complete: raw.legacyBouquet.complete === true && answers.length === 5,
    };
  }
  if (isRecord(raw.legacyQuestionnaire)) {
    const answers = Array.isArray(raw.legacyQuestionnaire.answers) &&
      raw.legacyQuestionnaire.answers.length <= 5 &&
      raw.legacyQuestionnaire.answers.every(value => Number.isInteger(value) && value >= 0 && value < 5)
      ? raw.legacyQuestionnaire.answers.slice()
      : [];
    base.legacyQuestionnaire = {
      answers,
      status: raw.legacyQuestionnaire.status === 'in_progress' && answers.length > 0 ? 'in_progress' : 'not_started',
    };
  }
  base.flowerJournal.unlockedFlowerIds = Array.isArray(raw.flowerJournal?.unlockedFlowerIds)
    ? [...new Set(raw.flowerJournal.unlockedFlowerIds.filter(id =>
      typeof id === 'string' && /^F\d{3}$/.test(id) && Number(id.slice(1)) >= 1 && Number(id.slice(1)) <= 50))]
    : [];
  base.flowerJournal.legacyUnlockedIds = Array.isArray(raw.flowerJournal?.legacyUnlockedIds)
    ? [...new Set(raw.flowerJournal.legacyUnlockedIds.filter(id => Number.isInteger(id) && id >= 0 && id < 25))]
    : [];
  if (base.activeBouquet.flowerIds.length) {
    base.flowerJournal.unlockedFlowerIds = [...new Set([...base.flowerJournal.unlockedFlowerIds, ...base.activeBouquet.flowerIds])];
  }
  if (base.activeBouquet.flowerIds.length) {
    const {flowerIds, bouquetKey, positions} = base.activeBouquet;
    base.positions = restoreArrangement(flowerIds, bouquetKey, raw.positions ?? positions);
    base.activeBouquet.positions = base.positions;
  } else {
    base.positions = normalizePositions(raw.positions, arrangementDefaults);
  }
  base.complete = base.activeBouquet.flowerIds.length === questions.length || base.legacyBouquet.complete;
  base.hasVase = raw.hasVase === true;
  return base;
}

export function normalizeSave(raw) {
  const base = createDefaultSave();
  if (!isRecord(raw)) return base;
  if (raw.version === 2 || (raw.version === SAVE_VERSION && supportedKnowledgeBaseVersions.has(raw.knowledgeBaseVersion))) {
    base.dailyCare = normalizeDailyCare(raw);
    base.flowerCare = normalizeFlowerCare(raw.flowerCare);
    base.reflections = normalizeReflections(raw.reflections);
  }
  if (raw.version === 2) {
    const migrated = normalizeLegacySave(raw, base);
    for (const [field, size] of Object.entries(customizationSizes)) {
      if (Number.isInteger(raw.custom?.[field]) && raw.custom[field] >= 0 && raw.custom[field] < size) {
        migrated.custom[field] = raw.custom[field];
      }
    }
    migrated.sound = raw.sound !== false;
    migrated.theme = normalizeHomeTheme(raw.theme ?? raw.homeTheme);
    migrated.careDate = typeof raw.careDate === 'string' ? raw.careDate : '';
    if (Array.isArray(raw.care) && raw.care.length === careQuestions.length) {
      migrated.care = raw.care.map(value => typeof value === 'boolean' ? value : null);
    }
    return migrated;
  }
  if (raw.version !== SAVE_VERSION || !supportedKnowledgeBaseVersions.has(raw.knowledgeBaseVersion)) return base;

  const migrated = normalizeV3Save(raw, base);
  migrated.notifications = normalizeNotifications(raw.notifications);
  for (const [field, size] of Object.entries(customizationSizes)) {
    if (Number.isInteger(raw.custom?.[field]) && raw.custom[field] >= 0 && raw.custom[field] < size) {
      migrated.custom[field] = raw.custom[field];
    }
  }
  migrated.sound = raw.sound !== false;
  migrated.theme = normalizeHomeTheme(raw.theme ?? raw.homeTheme);
  migrated.careDate = typeof raw.careDate === 'string' ? raw.careDate : '';
  if (Array.isArray(raw.care) && raw.care.length === careQuestions.length) {
    migrated.care = raw.care.map(value => typeof value === 'boolean' ? value : null);
  }
  return migrated;
}
