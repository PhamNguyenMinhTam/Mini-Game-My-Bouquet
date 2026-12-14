import {careActivities} from '../daily-care/dailyCareModel.js';

export const HISTORY_LIMIT = 60;


export function normalizeNotifications(raw) {
  const items = new Map();
  for (const item of Array.isArray(raw?.items) ? raw.items : []) {
    if (typeof item?.id !== 'string' || typeof item.title !== 'string' ||
        typeof item.message !== 'string' || !['today', 'completed', 'discoveries'].includes(item.category) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(item.localDate)) continue;
    const {id, type, title, message, category, localDate, relatedAction} = item;
    items.set(id, {id, type, title, message, category, localDate, relatedAction, read: item.read === true});
  }
  return {items: Array.from(items.values()).slice(-HISTORY_LIMIT)};
}

export function recordNotifications(state, events) {
  const items = new Map(state.items.map(item => [item.id, item]));
  let changed = false;
  for (const event of events) {
    const previous = items.get(event.id);
    if (previous?.category === event.category) continue;
    items.delete(event.id);
    items.set(event.id, {...event, read: false});
    changed = true;
  }
  if (!changed) return state;
  const day = events.at(-1).localDate;
  for (const [id, item] of items) {
    if (items.size <= HISTORY_LIMIT) break;
    if (item.localDate === day && item.id === `${day}:${item.type}`) continue;
    items.delete(id);
  }
  return {items: Array.from(items.values()).slice(-HISTORY_LIMIT)};
}

export function dailyCareEvents(day, completed) {
  const events = careActivities.map(({id, label, message}) => ({
    id: `${day}:${id}`, type: id, title: label, localDate: day, relatedAction: 'care',
    category: completed.includes(id) ? 'completed' : 'today',
    message: completed.includes(id) ? message : 'Bạn có thể ghé chăm bình hoa nếu muốn.',
  }));
  if (careActivities.every(({id}) => completed.includes(id))) {
    events.push({
      id: `${day}:daily-care`, type: 'daily-care', title: 'Đã chăm hoa hôm nay', localDate: day, relatedAction: 'care',
      category: 'completed', message: 'Bình hoa đã được tưới, đón ánh sáng, tỉa lá và thay nước.',
    });
  }
  return events;
}

export function bouquetEvents(id, day, flowerCount, discoveryCount) {
  const events = [
    ['questionnaire', 'completed', 'Bộ câu hỏi đã hoàn thành', 'Bạn đã đi qua tất cả câu hỏi.', null],
    ['bouquet', 'completed', 'Bó hoa đã được tạo', `${flowerCount} bông hoa đã về góc nhỏ của bạn.`, 'home'],
    ['letter', 'discoveries', 'Lá thư đã sẵn sàng', 'Một lá thư dành riêng cho bạn đang đợi.', 'letter'],
  ];
  if (discoveryCount > 0) events.push(
    ['flowers', 'discoveries', 'Sổ hoa có thêm mẫu mới', `${discoveryCount} mẫu hoa vừa được thêm vào sổ.`, 'journal'],
  );
  return events.map(([type, category, title, message, relatedAction]) => ({
    id: `${id}:${type}`, type, category, title, message, relatedAction, localDate: day,
  }));
}

export function visibleNotifications(state, day) {
  return state.items.filter(item => item.category !== 'today' || item.localDate === day).reverse();
}

export function markNotificationsRead(state, presented) {
  return {items: state.items.map(item =>
    !item.read && presented.get(item.id) === item.category ? {...item, read: true} : item)};
}
