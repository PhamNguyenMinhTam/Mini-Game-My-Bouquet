import {flowers} from '../../../../knowledge-base/runtime.js';
import {flowerProfiles} from './flowerProfiles.js';

const size = 36;
const center = 18;
const cache = new Map();
const catalog = new Map(flowers.map(flower => [flower.id, flower]));

function mix(first, second, amount) {
  return '#' + [1, 3, 5].map(offset => {
    const a = parseInt(first.slice(offset, offset + 2), 16);
    const b = parseInt(second.slice(offset, offset + 2), 16);
    return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0');
  }).join('');
}

function drawFlower([structure, primary, accent, a, b, detail]) {
  const palette = {
    outline: mix(primary, '#43283e', .72),
    shadow: mix(primary, '#632449', .37),
    primary,
    secondary: mix(primary, accent, .35),
    highlight: mix(primary, '#fffbea', .62),
    center: accent,
    leaf: '#548059',
    leafHighlight: '#8bac72',
    stem: '#406446',
  };
  const grid = Array(size * size).fill(null);
  function ellipse(x, y, rx, ry, color, angle = 0) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const reach = Math.ceil(Math.max(rx, ry));
    for (let row = Math.max(0, Math.floor(y - reach)); row <= Math.min(size - 1, Math.ceil(y + reach)); row++) {
      for (let col = Math.max(0, Math.floor(x - reach)); col <= Math.min(size - 1, Math.ceil(x + reach)); col++) {
        const dx = col - x, dy = row - y;
        const distance = ((dx * cos + dy * sin) / rx) ** 2 + ((dy * cos - dx * sin) / ry) ** 2;
        if (distance <= 1) grid[row * size + col] = color;
      }
    }
  }
  function petal(x, y, length, width, angle) {
    ellipse(x, y, length, width, palette.shadow, angle);
    ellipse(x - .5, y - 1, length - .7, Math.max(1, width - .65), primary, angle);
    ellipse(x - 1, y - 1.5, Math.max(1, length * .55), Math.max(.8, width * .38), palette.highlight, angle);
  }
  function ring(x, y, radius, count, length, width, phase = 0) {
    for (let i = 0; i < count; i++) {
      const angle = i * Math.PI * 2 / count + phase;
      petal(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, length, width, angle);
    }
  }
  function disc(x, y, radius, height = radius) {
    ellipse(x, y, radius, height, palette.outline);
    ellipse(x - .5, y - .5, Math.max(1, radius - 1), Math.max(1, height - 1), accent);
    for (let i = -radius + 2; i < radius - 1; i += 2) {
      ellipse(x + i, y - (i % 3), .75, .75, palette.highlight);
    }
  }
  function twig(x, y, endX, endY, color = palette.stem) {
    const steps = Math.ceil(Math.max(Math.abs(x - endX), Math.abs(y - endY)));
    for (let i = 0; i <= steps; i++) {
      const t = i / (steps || 1);
      ellipse(Math.round(x + (endX - x) * t), Math.round(y + (endY - y) * t), 1, 1, color);
    }
  }

  switch (structure) {
    case 'ray':
      ring(center, 17, b * .6, a, b * .51, a < 6 ? 6 : a < 10 ? 4.5 : 2.8);
      disc(center, 17, detail + 1, detail + .3);
      break;
    case 'ruffle':
    case 'spiral':
      ellipse(center, 17, b, b * .84, palette.shadow);
      for (let i = 0; i < detail; i++) {
        const radius = b * (.67 - .55 * i / detail);
        const spiral = structure === 'spiral';
        const count = spiral ? a + (i % 2) : Math.max(4, a - i * 2);
        for (let j = 0; j < count; j++) {
          const angle = j * Math.PI * 2 / count + i * .64;
          petal(center + Math.cos(angle) * radius, 17 + Math.sin(angle) * radius * .8,
            radius * .55 + 2, radius * .26 + 1.2, angle + (spiral ? 1.15 : .45));
        }
      }
      if (structure === 'ruffle') disc(center, 17, a % 3 + 2, 2);
      break;
    case 'cup':
      for (let i = 0; i < a; i++) {
        const spread = (i / (a - 1) - .5) * 2;
        petal(center + spread * b * .6, 15 - Math.abs(spread) * 2, b * .8, 4, 1.57 - spread * .75);
      }
      if (detail) disc(center, 14, detail + 1, 2);
      petal(center - b * .35, 22, b * .65, 4, .65);
      petal(center + b * .35, 22, b * .65, 4, -.65);
      break;
    case 'tulip':
      petal(13, 15, 10, 5, 1.18);
      petal(23, 15, 10, 5, 1.96);
      petal(18, 15, 10.5, 5.5, 1.57);
      ellipse(18, 23, 6, 3, palette.secondary);
      ellipse(17, 16, 2, 6, palette.highlight, .15);
      break;
    case 'windmill':
      for (let i = 0; i < a; i++) {
        const angle = i * Math.PI * 2 / a;
        petal(center + Math.cos(angle) * 7, 17 + Math.sin(angle) * 7, 7, 4.5, angle + .85);
        petal(center + Math.cos(angle + .18) * 3, 17 + Math.sin(angle + .18) * 3, 4, 2, angle + 1);
      }
      ellipse(center, 17, 2, 2, accent);
      break;
    case 'funnel':
      ring(center, 16, b * .54, a, b * .61, b * .43, .3);
      disc(center, 16, detail + 2, detail * .7 + 2);
      if (detail === 3) {
        twig(center, 16, 26, 9);
        ellipse(26, 9, 3, 2, '#ffcc55', -.3);
      } else if (detail === 6 && a === 6) {
        ellipse(19, 20, 6, 4, palette.secondary);
        disc(20, 21, 4, 3);
      } else {
        for (let i = 0; i < 4; i++) ellipse(13 + i * 2, 13 + (i % 2), 1, 1, palette.highlight);
      }
      break;
    case 'iris':
      petal(13, 10, a * .63, 4, 1.04);
      petal(22, 9, a * .7, 4, 1.95);
      petal(center, 11, 7, 3, 1.57);
      petal(10, 21, b * .71, 4, -.48);
      petal(26, 21, b * .71, 4, .48);
      petal(center, 23, detail + 2, 4, 1.57);
      ellipse(12, 19, 3, 1.4, accent, -.48);
      ellipse(24, 19, 3, 1.4, accent, .48);
      break;
    case 'orchid':
      petal(center, 10, b, 4, 1.57);
      petal(center - b * .7, 15, a * .69, 5, .35);
      petal(center + b * .7, 15, a * .69, detail, -.35);
      petal(13, 21, b * .74, 3, -.65);
      petal(23, 21, b * .74, 3.5, .65);
      ellipse(center, 22, detail, 5, palette.shadow);
      ellipse(center, 21, 3.5, 2.5, accent);
      break;
    case 'sweet-pea':
      petal(15, 11, 10, 5.5, -.38);
      petal(22, 14, 9, 5, .28);
      petal(13, 19, 6, 4, .4);
      petal(21, 21, 8, 3, -.62);
      ellipse(17, 24, 4, 2.5, accent, .3);
      break;
    case 'lavender':
      for (const [x, top, sway] of [[10, 11, -3], [18, 3, 1], [25, 9, 3]]) {
        twig(18, 31, x + sway, top);
        for (let i = 0; i < 5; i++) {
          const y = top + i * 3;
          ring(x + sway * (1 - i / 6), y, 1.5, 4, 2.2, 1, i * .48);
        }
      }
      break;
    case 'branch': {
      const points = [[8, 17], [13, 8], [21, 8], [28, 12], [25, 22], [15, 20]];
      const wood = '#80573d';
      twig(18, 31, 15, 17, wood);
      twig(15, 17, 21, 9, wood);
      points.forEach(([x, y], index) => {
        twig(index % 2 ? 15 : 19, index % 2 ? 17 : 21, x, y, wood);
        ring(x, y, 2.3, 4, 2.4, 1.6, index * .34);
        ellipse(x, y, 1, 1, accent);
      });
      break;
    }
    case 'spike':
    case 'bells':
    case 'spray': {
      const points = [];
      const count = structure === 'spike' ? b : a;
      for (let i = 0; i < count; i++) {
        if (structure === 'spike') {
          const spread = i < 2 ? 2 : a + (i % 3);
          points.push([center + (i % 2 ? spread : -spread), 5 + i * 22 / (count - 1)]);
        } else if (structure === 'bells') {
          points.push([7 + i * 20 / (count - 1), 9 + (i - 1) ** 2 * .95]);
        } else {
          const angle = i * 2.39996;
          const radius = i === 0 ? 0 : 6 + i % 3 * 3;
          points.push([center + Math.cos(angle) * radius, 16 + Math.sin(angle) * radius * .74]);
        }
      }
      if (structure === 'bells') {
        twig(center, 31, 10, 10);
        points.forEach(([x, y]) => twig(x > 16 ? 14 : 10, x > 16 ? 16 : 10, x, y));
      } else {
        points.forEach(([x, y]) => twig(center, 31, x, y));
      }
      points.forEach(([x, y], index) => {
        if (structure === 'bells' && detail < 4) {
          ellipse(x, y + 2, b * .64, b, palette.shadow);
          ellipse(x, y + 1, b * .6, b * .91, primary);
          ellipse(x - 1, y, 1.4, b * .63, palette.highlight);
          ellipse(x, y + b * .8, b * .7, 1.8, palette.secondary);
        } else if (structure === 'bells') {
          petal(x, y + 1, b, 2.7, -.42);
          ellipse(x + b * .66, y - 1, 2.5, 3, accent, .4);
        } else {
          const bloomSize = structure === 'spike' ? (index < 2 ? a - 1 : a) : b * .67;
          ring(x, y, bloomSize * .67, detail + 2, bloomSize * .9, 1.6, index * .29);
          ellipse(x, y, 1.3, 1.3, accent);
        }
      });
      break;
    }
    case 'protea':
      ellipse(center, 22, b * .68, 8, palette.shadow);
      ring(center, 16, b * .61, a, 5.6, 2.9, .25);
      disc(center, 16, detail + 3, 6);
      for (let i = 0; i < 9; i++) ellipse(12 + i * 1.5, 15 + (i % 3) * 1.7, 1.1, 2, '#d88f81');
      for (let i = 0; i < 5; i++) petal(9 + i * 4.5, 23 + (2 - Math.abs(i - 2)), 6, 2.4, .8 + i * .38);
      break;
    case 'calla':
      ellipse(17, 15, 10, 13, palette.shadow, -.45);
      ellipse(18, 14, 9, 12, primary, -.45);
      ellipse(17, 12, 5, 8, palette.secondary, -.4);
      ellipse(18, 14, 2.5, 6, accent, -.3);
      petal(21, 20, 9, 4, -1.03);
      break;
  }

  // A short connector joins the lowest painted pixel to the stem anchor.
  let bottom = 0;
  for (let y = 0; y < size; y++) if (grid[y * size + center]) bottom = y;
  for (let y = bottom + 1; y <= 31; y++) grid[y * size + center] = palette.stem;
  const painted = grid.slice();
  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const index = y * size + x;
      if (!painted[index] && [1, -1, size, -size].some(offset => painted[index + offset])) grid[index] = palette.outline;
    }
  }
  const paths = new Map();
  let left = size, right = 0, top = size, lower = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size;) {
      const color = grid[y * size + x];
      if (!color) { x++; continue; }
      let end = x + 1;
      while (end < size && grid[y * size + end] === color) end++;
      paths.set(color, (paths.get(color) ?? '') + `M${x} ${y}h${end - x}v1H${x}z`);
      left = Math.min(left, x);
      right = Math.max(right, end);
      top = Math.min(top, y);
      lower = Math.max(lower, y + 1);
      x = end;
    }
  }
  return {structure, palette, paths: [...paths], bounds: {left, right, top, bottom: lower}};
}

export function getFlowerSprite(id) {
  if (cache.has(id)) return cache.get(id);
  const flower = catalog.get(id);
  const profile = flowerProfiles[id];
  if (!flower || !profile) return undefined;
  const drawing = drawFlower(profile);
  const sprite = {
    ...drawing,
    flowerId: id,
    spriteId: flower.spriteId,
    resolution: {width: size, height: size},
    anchor: {x: center, y: 31},
    preferredLayer: ['spike', 'protea', 'bells', 'lavender', 'branch'].includes(drawing.structure) ? 0 :
      drawing.bounds.right - drawing.bounds.left > 24 ? 1 : 2,
    leafShape: ['spike', 'iris', 'cup', 'tulip', 'lavender'].includes(drawing.structure) ? 'narrow' :
      ['spiral', 'ruffle', 'branch'].includes(drawing.structure) ? 'toothed' : 'broad',
  };
  cache.set(id, sprite);
  return sprite;
}
