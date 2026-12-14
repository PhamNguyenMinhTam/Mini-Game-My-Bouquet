import React, {useEffect, useMemo, useRef, useState} from 'react';
import {flowerById} from '../../features/flowers/flowerCatalog.js';
import {bouquetPlacements, clampFlowerPosition} from './arrangementEngine.js';
import {FlowerHead} from '../sprites/FlowerArt.jsx';

const moves = {ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3]};

function swayStyle({rootX, rootY, index}) {
  return {transformOrigin: `${rootX}px ${rootY}px`, animationDelay: `${-(index % 5) * .64}s`};
}

function Stem({flower}) {
  const {x, y, rootX, rootY, sprite, scale} = flower;
  const tipY = y + (sprite.anchor.y - 17) * scale;
  const midX = .58 * x + .42 * rootX;
  const midY = .58 * tipY + .42 * rootY;
  const dx = flower.index % 2 ? 1 : -1;
  const width = sprite.leafShape === 'narrow' ? 8 : 13;
  return <g className="bouquet-stem canonical-sway-part" style={swayStyle(flower)} pointerEvents="none">
    <path d={`M${x} ${tipY}L${midX} ${midY}L${rootX} ${rootY}`} fill="none"
      stroke={sprite.palette.stem} strokeWidth={sprite.preferredLayer === 1 ? 2.3 : 1.6}/>
    <path d={`M0 0L${dx * 4} -6L${dx * width} -9L${dx * (width - 2)} -4L${dx * 5} 1Z`}
      transform={`translate(${midX} ${midY})`} fill={sprite.palette.leaf}/>
    <path d={`M${midX} ${midY}l${dx * (width - 3)} -6`} stroke={sprite.palette.leafHighlight}/>
  </g>;
}

export default function BouquetRenderer({ids, positions, shape, bouquetKey, selected, editable, onSelect, onMove, onTap}) {
  const drag = useRef(null);
  const frame = useRef(0);
  const [draft, setDraft] = useState(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const layout = useMemo(() => bouquetPlacements(ids, positions, shape, bouquetKey), [ids, positions, shape, bouquetKey]);
  const displayed = layout.map(flower => draft?.index === flower.index ? {...flower, ...draft.point} : flower);

  function pointerPosition(event, inverse) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
  }

  function begin(event, flower) {
    if (event.button !== 0 || drag.current) return;
    const matrix = event.currentTarget.ownerSVGElement.getScreenCTM();
    if (!matrix) return;
    const inverse = matrix.inverse();
    const start = pointerPosition(event, inverse);
    event.currentTarget.focus({preventScroll: true});
    event.currentTarget.setPointerCapture(event.pointerId);
    onSelect(flower.index);
    drag.current = {pointerId: event.pointerId, start, flower, point: null};
  }

  function updateDrag(event) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const matrix = event.currentTarget.ownerSVGElement.getScreenCTM();
    if (!matrix) return;
    const pointer = pointerPosition(event, matrix.inverse());
    const dx = pointer.x - current.start.x;
    const dy = pointer.y - current.start.y;
    if (!current.point && Math.hypot(dx, dy) < 3) return;
    current.point = clampFlowerPosition(current.flower.flowerId, {x: current.flower.x + dx, y: current.flower.y + dy});
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (drag.current?.point) setDraft({index: current.flower.index, point: current.point});
    });
  }

  function finish(event, commit) {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    drag.current = null;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setDraft(null);
    if (commit && current.point) onMove(current.flower.index, current.point);
  }

  function onKey(event, flower) {
    const movement = moves[event.key];
    if (!movement && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onSelect(flower.index);
    if (movement) onMove(flower.index, clampFlowerPosition(flower.flowerId,
      {x: flower.x + movement[0], y: flower.y + movement[1]}));
  }

  return <g className="canonical-bouquet" data-arranging={editable} data-dragging={Boolean(draft)}>
    {displayed.map(flower => <Stem key={flower.instanceId} flower={flower}/>)}
    {displayed.map(flower => {
      const {sprite, x, y, scale, index} = flower;
      const {left, right, top, bottom} = sprite.bounds;
      const name = flowerById(flower.flowerId).vietnameseName;
      return <g key={flower.instanceId} className="canonical-sway-part" style={swayStyle(flower)}>
        <g transform={`translate(${x} ${y}) scale(${scale}) translate(-18 -17)`}
        className={editable ? 'draggable-flower canonical-head' : 'canonical-head'}
        data-flower-id={flower.flowerId} data-layer={flower.layer}
        role={editable ? 'button' : undefined} tabIndex={editable ? 0 : undefined}
        aria-label={editable ? name : undefined} aria-pressed={editable ? selected === index : undefined}
        onPointerDown={editable ? event => begin(event, flower) : undefined}
        onPointerMove={editable ? updateDrag : undefined}
        onPointerUp={editable ? event => {updateDrag(event); finish(event, true);} : undefined}
        onPointerCancel={editable ? event => finish(event, false) : undefined}
        onLostPointerCapture={editable ? event => finish(event, false) : undefined}
        onKeyDown={editable ? event => onKey(event, flower) : undefined}
        onClick={editable ? undefined : onTap}>
        <rect className="flower-hit-area" x={left - 2} y={top - 2} width={right - left + 4} height={bottom - top + 4}
          fill="transparent"/>
        <g className="flower-head-pixels"><FlowerHead sprite={sprite}/></g>
        </g>
      </g>;
    })}
  </g>;
}
