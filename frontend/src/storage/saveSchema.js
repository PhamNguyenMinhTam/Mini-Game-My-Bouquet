import {defaults, customizationSizes} from '../config/customization.js';
import {arrangementDefaults} from '../features/bouquet/utils/arrangement.js';
import {careQuestions} from '../features/daily-care/dailyCareData.js';

export const STORAGE_KEY = 'my-bouquet-excel-v2';
export const SAVE_VERSION = 2;

export function createDefaultSave() {
  return {
    version: SAVE_VERSION,
    answers: [],
    unlocked: [],
    custom: {...defaults},
    positions: arrangementDefaults.map(position => ({...position})),
    hasVase: false,
    complete: false,
    careDate: '',
    care: Array(careQuestions.length).fill(null),
    sound: true,
  };
}

export {customizationSizes};
