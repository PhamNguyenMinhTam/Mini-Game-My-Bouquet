import bank from '../../../../knowledge-base/v2/daily-care.json' with {type: 'json'};

export const careActivities = [
  {
    id: 'watering', label: 'Tưới nước', message: 'Bình hoa đã được tưới nước.', duration: 1900, cues: [[510, 'pour']],
    question: 'Hôm nay, bạn đã nhớ uống nước chưa?',
    thought: 'Nếu hôm nay bạn chưa kịp uống đủ nước, mình mong bạn sẽ dành một chút thời gian để chăm sóc bản thân nhé. Cùng tưới nước cho những bông hoa này nào!',
  },
  {
    id: 'light', label: 'Đón ánh sáng', message: 'Góc hoa đã được chăm ánh sáng.', duration: 1500, cues: [[220, 'bloom']],
    question: 'Hôm nay, bạn đã dành thời gian để nghỉ ngơi chưa?',
    thought: 'Nếu hôm nay bạn chưa có thời gian nghỉ ngơi, hãy dành một khoảng nhỏ cho riêng mình nhé. Bạn cũng xứng đáng được đón nhận những điều ấm áp.',
  },
  {
    id: 'pruning', label: 'Tỉa lá', message: 'Lá già đã được tỉa gọn.', duration: 1750, cues: [[805, 'snip']],
    question: 'Hôm nay, bạn đã dành cho mình một chút dịu dàng chưa?',
    thought: 'Đôi khi, chúng mình cũng cần nhẹ nhàng buông xuống những điều khiến bản thân mệt mỏi. Hãy dịu dàng với chính mình hơn một chút nhé.',
  },
  {
    id: 'replace-water', label: 'Thay nước', message: 'Bình hoa đã có nước mới.', duration: 3000, cues: [[730, 'pour'], [1720, 'pour']],
    question: 'Hôm nay, bạn đã dành thời gian cho một điều mình yêu thích chưa?',
    thought: 'Nếu hôm nay bạn chưa có thời gian làm điều mình yêu thích, vẫn còn những khoảnh khắc khác đang chờ bạn. Mình mong bạn sẽ tìm được một niềm vui nhỏ cho riêng mình.',
  },
];

export function nextCareActivity(completed) {
  return careActivities.find(activity => !completed.includes(activity.id));
}

export function carePresentation(activity, gentle, reduced) {
  const pace = gentle ? 1.2 : 1;
  return {
    gentle,
    duration: reduced ? 350 : Math.round(activity.duration * pace),
    cues: reduced ? activity.cues.slice(0, 1).map(([, cue]) => [0, cue]) :
      activity.cues.map(([at, cue]) => [Math.round(at * pace), cue]),
  };
}

export function splitGraphemes(message) {
  const text = message.normalize('NFC');
  return typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter('vi', {granularity: 'grapheme'}).segment(text), item => item.segment)
    : Array.from(text);
}

const legacyActivities = ['watering', 'light', 'pruning'];
const activityIds = new Set(careActivities.map(activity => activity.id));
const scales = new Map(bank.scales.map(scale => [scale.id, scale.levels]));
const localDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const validDay = value => localDatePattern.test(value) && Number.isFinite(dayNumber(value));

function dayNumber(day) {
  return Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
}

export function dailyQuestions(day) {
  const {questions} = bank;
  const start = ((dayNumber(day) * 4 % questions.length) + questions.length) % questions.length;
  return Array.from({length: 4}, (_, index) => {
    const question = questions[(start + index) % questions.length];
    return {...question, scaleLevels: scales.get(question.responseScaleId)};
  });
}

export function normalizeDailyCare(raw) {
  const stored = raw?.dailyCare;
  const hasStored = validDay(stored?.day) && Array.isArray(stored.completed);
  const day = hasStored ? stored.day : validDay(raw?.careDate) ? raw.careDate : '';
  const completed = hasStored
    ? [...new Set(stored.completed.filter(id => activityIds.has(id)))]
    : legacyActivities.filter((_, index) => typeof raw?.care?.[index] === 'boolean');
  return {day, completed: day ? completed : []};
}

export function normalizeFlowerCare(raw) {
  const stamp = name => validDay(raw?.[name]) ? raw[name] : '';
  return {
    startedOn: stamp('startedOn'), wateredOn: stamp('wateredOn'), prunedOn: stamp('prunedOn'),
    lightOn: stamp('lightOn'), lightMode: raw?.lightMode === 'night' ? 'night' : 'day',
  };
}

export function normalizeReflections(raw) {
  const validDays = Object.keys(raw ?? {}).filter(validDay);
  return Object.fromEntries(validDays.map(day => [day, Object.fromEntries(
    dailyQuestions(day).flatMap(question => {
      const value = raw[day]?.[question.id];
      return question.scaleLevels.some(level => level.value === value) ? [[question.id, value]] : [];
    }),
  )]));
}

export function finishCare(save, day, id, mode) {
  const completed = save.dailyCare.day === day ? save.dailyCare.completed : [];
  if (!activityIds.has(id) || completed.includes(id)) return save;
  const flowerCare = {...save.flowerCare};
  if (id === 'watering' || id === 'replace-water') flowerCare.wateredOn = day;
  if (id === 'pruning') flowerCare.prunedOn = day;
  if (id === 'light') Object.assign(flowerCare, {lightOn: day, lightMode: mode});
  return {...save, flowerCare, dailyCare: {day, completed: [...completed, id]}};
}

export function flowerCondition(state, day, count) {
  const lastWater = state.wateredOn || state.startedOn;
  const needsWater = Boolean(lastWater && dayNumber(day) - dayNumber(lastWater) >= 1);
  const recent = [state.wateredOn, state.prunedOn, state.lightOn].includes(day);
  const light = state.lightOn === day ? state.lightMode : null;
  const target = count > 0 ? ((dayNumber(day) % count) + count) % count : -1;
  return {needsWater, recent, light, target, pruned: state.prunedOn === day, recentWater: state.wateredOn === day};
}
