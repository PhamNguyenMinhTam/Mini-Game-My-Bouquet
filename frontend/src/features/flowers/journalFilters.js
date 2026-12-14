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
const collator = new Intl.Collator('vi');

export function filterJournal(flowers, unlockedIds, {query = '', status = 'all', color = '', sort = 'default'} = {}) {
  const unlocked = new Set(unlockedIds);
  const search = foldName(query.trim());
  const matches = flowers.filter(flower => {
    const discovered = unlocked.has(flower.id);
    if (status === 'unlocked' && !discovered || status === 'locked' && discovered) return false;
    if ((search || color) && !discovered) return false;
    if (color && !journalColors(flower).includes(color)) return false;
    return !search || [flower.vietnameseName, flower.englishName].some(name => name && foldName(name).includes(search));
  });
  if (sort === 'unlocked' || sort === 'name') {
    matches.sort((a, b) => {
      const order = Number(unlocked.has(b.id)) - Number(unlocked.has(a.id));
      if (order || sort !== 'name' || !unlocked.has(a.id)) return order;
      return collator.compare(a.vietnameseName, b.vietnameseName);
    });
  }
  return matches;
}
