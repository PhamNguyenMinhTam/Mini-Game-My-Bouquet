import {SAVE_VERSION, createDefaultSave, customizationSizes} from './saveSchema.js';

export function normalizeSave(raw) {
  const base = createDefaultSave();
  if (!raw || raw.version !== SAVE_VERSION) return base;

  if (Array.isArray(raw.answers) && raw.answers.length <= 5 &&
      raw.answers.every(value => Number.isInteger(value) && value >= 0 && value < 5)) {
    base.answers = raw.answers;
  }
  base.unlocked = Array.isArray(raw.unlocked)
    ? [...new Set(raw.unlocked.filter(value => Number.isInteger(value) && value >= 0 && value < 25))]
    : [];
  for (const [field, size] of Object.entries(customizationSizes)) {
    if (Number.isInteger(raw.custom?.[field]) && raw.custom[field] >= 0 && raw.custom[field] < size) {
      base.custom[field] = raw.custom[field];
    }
  }
  if (Array.isArray(raw.positions) && raw.positions.length === base.positions.length) {
    base.positions = raw.positions.map((position, index) =>
      Number.isFinite(position?.x) && Number.isFinite(position?.y)
        ? {x: Math.max(112, Math.min(199, position.x)), y: Math.max(43, Math.min(102, position.y))}
        : base.positions[index]);
  }
  base.complete = raw.complete === true && base.answers.length === 5;
  base.hasVase = raw.hasVase === true;
  base.sound = raw.sound === true;
  base.careDate = typeof raw.careDate === 'string' ? raw.careDate : '';
  if (Array.isArray(raw.care) && raw.care.length === base.care.length) {
    base.care = raw.care.map(value => typeof value === 'boolean' ? value : null);
  }
  return base;
}
