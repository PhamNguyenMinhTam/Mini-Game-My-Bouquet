import flowers from '../flowers/flowers.json' with {type:'json'};

export const questions = [
  'Mình ước mọi thứ có thể chậm lại một chút.',
  'Mình thấy khó ngừng suy nghĩ của bản thân, ngay cả khi biết mình cần nghỉ ngơi.',
  'Mình mong một người có thể ở bên cạnh và lắng nghe mình.',
  'Dạo này mình thấy mất phương hướng, chưa biết nên đi tiếp như thế nào.',
  'Dạo này mình thấy khó dành cho bản thân một chút quan tâm và dịu dàng.',
];

export const themes = ['Một nhịp chậm', 'Một khoảng lặng', 'Một người ở bên', 'Một hướng đi', 'Một chút dịu dàng'];
export const levels = flowers.slice(0, 5).map(flower => flower.label);
