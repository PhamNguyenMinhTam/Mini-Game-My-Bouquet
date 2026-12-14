import React, {memo} from 'react';
import {getFlowerSprite} from './flowerSpriteRegistry.js';

export const FlowerHead = memo(function FlowerHead({sprite}) {
  return sprite.paths.map(([color, path]) => <path key={color} fill={color} d={path}/>);
});

export function FlowerArt({flowerId, name, locked = false, stem = true}) {
  const sprite = getFlowerSprite(flowerId);
  if (!sprite) return null;
  const {palette, anchor, leafShape} = sprite;
  return <svg className={`flower-icon canonical-flower${locked ? ' locked' : ''}`} viewBox={stem ? '0 0 36 52' : '0 0 36 36'}
    role="img" aria-label={locked ? 'Hoa chưa mở khóa' : name} shapeRendering="crispEdges">
    {stem && <>
      <path d={`M${anchor.x} ${anchor.y}V49`} stroke={palette.stem} strokeWidth="2"/>
      <path d={leafShape === 'narrow' ? 'M18 46L7 37H12L18 42L28 34H30L22 44Z' :
        leafShape === 'toothed' ? 'M18 47L13 45H9V43L6 42V38L10 39L12 38L17 42L21 38L24 39L29 36V40L26 42V44L21 45Z' :
          'M18 46H12L7 42V38H12L18 42L22 37H29V40L25 44H20Z'} fill={palette.leaf}/>
      <path d="M9 40L17 44M20 43L27 38" stroke={palette.leafHighlight}/>
    </>}
    <FlowerHead sprite={sprite}/>
  </svg>;
}
