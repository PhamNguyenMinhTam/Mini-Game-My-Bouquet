import {STORAGE_KEY, createDefaultSave} from './saveSchema.js';
import {normalizeSave} from './saveValidation.js';

const LEGACY_BACKUP_KEY = `${STORAGE_KEY}-before-reset`;

export function readSave(storage) {
  try {
    return normalizeSave(JSON.parse((storage ?? globalThis.localStorage).getItem(STORAGE_KEY)));
  } catch {
    return normalizeSave(null);
  }
}

export function writeSave(save, storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    const serialized = JSON.stringify(save);
    if (target.getItem(STORAGE_KEY) !== serialized) target.setItem(STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

export function deleteSavedData(storage) {
  let target;
  try {
    target = storage ?? globalThis.localStorage;
  } catch {
    return false;
  }
  let succeeded = true;
  for (const key of [STORAGE_KEY, LEGACY_BACKUP_KEY]) {
    try {
      target.removeItem(key);
    } catch {
      succeeded = false;
    }
  }
  return succeeded;
}

export function hasPersistableData(save) {
  if (!save) return false;
  const defaults = createDefaultSave();
  return save.questionnaire.status !== 'not_started' ||
    save.activeBouquet.flowerIds.length > 0 ||
    save.legacyBouquet.complete ||
    save.legacyQuestionnaire.status !== 'not_started' ||
    save.flowerJournal.unlockedFlowerIds.length > 0 ||
    save.flowerJournal.legacyUnlockedIds.length > 0 ||
    save.hasVase ||
    save.complete ||
    save.notifications.items.length > 0 ||
    Boolean(save.careDate) ||
    Boolean(save.dailyCare?.day) ||
    Object.keys(save.reflections ?? {}).length > 0 ||
    !save.sound ||
    save.theme !== defaults.theme ||
    JSON.stringify(save.custom) !== JSON.stringify(defaults.custom);
}
