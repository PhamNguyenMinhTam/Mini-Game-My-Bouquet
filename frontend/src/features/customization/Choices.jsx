import React from 'react';
import {Icon, SideItem, VaseIcon} from '../../graphics/pixel-art.jsx';

export default function Choices({save, customize, label, field, items, type = 'text'}) {
  const swatches = type === 'color' || type === 'named-color';
  return <fieldset className="custom-group" data-choice-field={field}>
    <legend>{label}</legend>
    <div className={`choice-grid ${swatches ? 'color-grid' : type === 'vase' ? 'vase-grid' : ''}`}>
      {items.map((item, index) => <button
        key={index}
        className={`choice-tile ${save.custom[field] === index ? 'chosen' : ''}`}
        aria-label={type === 'named-color' ? item[0] : type === 'color' ? `${label} ${index + 1}` : item}
        aria-pressed={save.custom[field] === index}
        title={type === 'named-color' ? item[0] : undefined}
        onClick={() => customize(field, index)}
      >
        {swatches
          ? <span className="swatch" style={{backgroundColor: type === 'named-color' ? item[1] : item}}>{save.custom[field] === index ? '✓' : ''}</span>
          : type === 'vase'
            ? <><VaseIcon custom={{...save.custom, shape: index}}/><span>{item}</span></>
            : type === 'item'
              ? <><svg viewBox="-5 -3 38 35" className="item-preview" aria-hidden="true" shapeRendering="crispEdges"><SideItem kind={index}/></svg><span>{item}</span></>
              : type === 'window'
                ? <><span className={`window-preview window-${index}`}/><span>{item}</span></>
                : type === 'pattern'
                  ? <><span className={`pattern-preview pattern-${index}`}/><span>{item}</span></>
                  : <><Icon name={['heart', 'flower', 'star'][index % 3]}/><span>{item}</span></>}
      </button>)}
    </div>
  </fieldset>;
}
