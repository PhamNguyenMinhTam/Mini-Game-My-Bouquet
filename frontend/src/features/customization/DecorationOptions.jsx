import React from 'react';
import {Icon} from '../../graphics/pixel-art.jsx';
import Choices from './Choices.jsx';
import {
  shapeNames, vaseColors, decorNames, wallColors, patternNames, windowNames, frameColors, curtainStyles,
  curtainColors, curtainPatterns, tableStyles, tableColors, clothStyles, clothColors, clothPatterns, itemNames,
} from '../../config/customization.js';

const categories = [
  {id: 'vase', label: 'Bình hoa', icon: 'flower', tone: 'journal',
    fields: [['shape', 'Dáng bình', shapeNames], ['color', 'Màu bình', vaseColors, 'color'], ['decor', 'Trang trí bình', decorNames]]},
  {id: 'wall', label: 'Tường', icon: 'brush', tone: 'peach',
    fields: [['wall', 'Màu tường', wallColors, 'color'], ['pattern', 'Họa tiết tường', patternNames]]},
  {id: 'window', label: 'Cửa sổ', icon: 'sun', tone: 'blue',
    fields: [['window', 'Kiểu cửa sổ', windowNames], ['frameColor', 'Màu khung cửa', frameColors, 'named-color']]},
  {id: 'curtains', label: 'Rèm cửa', icon: 'book', tone: 'lavender',
    fields: [['curtainStyle', 'Kiểu rèm', curtainStyles], ['curtainColor', 'Màu rèm', curtainColors, 'named-color'],
      ['curtainPattern', 'Họa tiết rèm', curtainPatterns]]},
  {id: 'table', label: 'Bàn', icon: 'home', tone: 'yellow',
    fields: [['tableStyle', 'Kiểu bàn', tableStyles], ['tableColor', 'Màu bàn', tableColors, 'named-color']]},
  {id: 'cloth', label: 'Khăn trải bàn', icon: 'star', tone: 'green',
    fields: [['clothStyle', 'Kiểu khăn', clothStyles], ['clothColor', 'Màu khăn', clothColors, 'named-color'],
      ['clothPattern', 'Họa tiết khăn', clothPatterns]]},
  {id: 'objects', label: 'Đồ trang trí', icon: 'heart', tone: 'settings',
    fields: [['item', 'Món đồ', itemNames]]},
];

export default function DecorationOptions({save, customize, category, onCategory}) {
  const active = categories.find(item => item.id === category) ?? categories[0];
  return <>
    <div className="decoration-tabs" role="group" aria-label="Danh mục trang trí">
      {categories.map(({id, label, icon, tone}) => <button type="button" key={id}
        className={`pixel-raised palette-${tone}`} aria-pressed={active.id === id} onClick={() => onCategory(id)}>
        <Icon name={icon}/>{label}
      </button>)}
    </div>
    <div className="decoration-options" key={active.id}>
      {active.fields.map(([field, label, items, type]) => <Choices key={field}
        save={save} customize={customize} label={label} field={field} items={items} type={type}/>)}
    </div>
  </>;
}
