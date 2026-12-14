import React from 'react';
import {SideItem, VaseIcon} from '../../graphics/pixel-art.jsx';
import {RoomTable} from '../../graphics/scene/RoomFurniture.jsx';
import {WallPattern} from '../../graphics/scene/RoomPatterns.jsx';
import {WindowThumbnail} from '../../graphics/scene/RoomWindow.jsx';
import {wallColors} from '../../config/customization.js';

function ChoicePreview({custom, field}) {
  if (field === 'shape' || field === 'decor') return <VaseIcon custom={custom}/>;
  if (field === 'item') return <svg viewBox="-5 -3 39 35" aria-hidden="true" shapeRendering="crispEdges"><SideItem kind={custom.item}/></svg>;
  if (field === 'window' || field === 'curtainStyle' || field === 'curtainPattern') {
    return <WindowThumbnail custom={custom} curtains={field !== 'window'}/>;
  }
  if (field === 'pattern') return <svg viewBox="0 0 48 32" aria-hidden="true" shapeRendering="crispEdges">
    <path d="M0 0H48V32H0Z" fill={wallColors[custom.wall]}/>
    <WallPattern index={custom.pattern} path="M0 0H48V32H0Z"/>
  </svg>;
  return <svg viewBox={field === 'tableStyle' ? '42 153 246 60' : '42 154 246 39'}
    aria-hidden="true" shapeRendering="crispEdges">
    <RoomTable preview styleId={custom.tableStyle} colorId={custom.tableColor}
      clothStyle={field === 'tableStyle' ? 0 : field === 'clothPattern' && !custom.clothStyle ? 1 : custom.clothStyle}
      clothColor={custom.clothColor} clothPattern={custom.clothPattern}/>
  </svg>;
}

export default function Choices({save, customize, label, field, items, type}) {
  const swatches = type === 'color' || type === 'named-color';
  return <fieldset className="custom-group" data-choice-field={field}>
    <legend>{label}</legend>
    <div className={`choice-grid ${swatches ? 'color-grid' : 'decoration-grid'}`}>
      {items.map((item, index) => {
        const chosen = save.custom[field] === index;
        const name = type === 'named-color' ? item[0] : type === 'color' ? `${label} ${index + 1}` : item;
        return <button type="button" key={index} className="choice-tile" aria-pressed={chosen}
          aria-label={name} title={name} onClick={() => customize(field, index)}>
          {swatches
            ? <span className="swatch" style={{backgroundColor: type === 'named-color' ? item[1] : item}}>{chosen && <b aria-hidden="true">✓</b>}</span>
            : <><ChoicePreview custom={{...save.custom, [field]: index}} field={field}/><span>{name}</span></>}
        </button>;
      })}
    </div>
  </fieldset>;
}
