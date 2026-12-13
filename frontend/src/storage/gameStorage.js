import {STORAGE_KEY} from './saveSchema.js';
import {normalizeSave} from './saveValidation.js';

export function readSave(storage) {
  try {
    return normalizeSave(JSON.parse((storage ?? globalThis.localStorage).getItem(STORAGE_KEY)));
  } catch {
    return normalizeSave(null);
  }
}

export function writeSave(save, storage) {
  try {
    (storage ?? globalThis.localStorage).setItem(STORAGE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export function resetSave(storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    const previous = target.getItem(STORAGE_KEY);
    if (previous) target.setItem(`${STORAGE_KEY}-before-reset`, previous);
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
