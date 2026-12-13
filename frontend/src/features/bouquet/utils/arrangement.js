export const arrangementDefaults = [
  {x: 123, y: 73},
  {x: 166, y: 62},
  {x: 145, y: 48},
  {x: 185, y: 86},
  {x: 149, y: 92},
];

export function flowerIds(answers) {
  return answers.map((value, index) => index * 5 + value);
}

export function bouquetId(answers) {
  answerKey(answers);
  return answers.reduce((value, answer) => value * 5 + answer, 0) + 1;
}

export function answerKey(answers) {
  if (!Array.isArray(answers) || answers.length !== 5 ||
      !answers.every(value => Number.isInteger(value) && value >= 0 && value < 5)) {
    throw new Error('Cần đủ 5 lựa chọn hợp lệ.');
  }
  return answers.map(value => value + 1).join('');
}
