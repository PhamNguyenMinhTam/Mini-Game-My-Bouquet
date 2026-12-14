export const colorLabels = {
  white: 'Trắng/Kem', yellow: 'Vàng/Cam', pink: 'Hồng/Đỏ',
  blue: 'Xanh dương', purple: 'Tím', multi: 'Đa sắc',
};

const colorTerms = {
  white: /white|ivory|cream/, yellow: /yellow|orange|gold/,
  pink: /pink|red|crimson|magenta|burgundy|maroon|coral/,
  blue: /blue|indigo/, purple: /violet|purple|lavender|plum/,
};

// Classify the named palette colors, omitting foliage and alternate botanical forms.
export function journalColors(flower) {
  const colors = new Set();
  for (const swatch of flower.colorDescription.toLowerCase().split(', with ')[0].split(',')) {
    if (/green/.test(swatch)) continue;
    for (const [key, pattern] of Object.entries(colorTerms)) {
      if (pattern.test(swatch)) colors.add(key);
    }
  }
  if (colors.size > 1) colors.add('multi');
  return [...colors];
}

const foldName = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('đ', 'd');
export function filterJournal(flowers, unlockedIds, {query = '', status = 'all'} = {}) {
  const unlocked = new Set(unlockedIds);
  const search = foldName(query.trim());
  return flowers.filter(flower => {
    const discovered = unlocked.has(flower.id);
    if (status === 'unlocked' && !discovered || status === 'locked' && discovered) return false;
    if (search && !discovered) return false;
    return !search || [flower.vietnameseName, flower.englishName].some(name => name && foldName(name).includes(search));
  });
}
