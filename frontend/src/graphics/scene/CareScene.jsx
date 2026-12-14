import React from 'react';
import {TABLE_ANCHORS} from './sceneGeometry.js';

export function CareTool({id, mode}) {
  if (id === 'pruning') return <g stroke="#69475a" strokeWidth="1">
    <g className="care-blade care-blade-top">
      <path d="M0 0L-15 -4H-18L-15 -1L0 2Z" fill="#edf0ee"/>
      <path d="M0 0L8 6H13V11H7V8L-1 2Z" fill="#d8889c"/>
    </g>
    <g className="care-blade care-blade-bottom">
      <path d="M0 0L-15 4H-18L-15 1L0 -2Z" fill="#b5c8d6"/>
      <path d="M0 0L8 -6H13V-11H7V-8L-1 -2Z" fill="#efb2c1"/>
    </g>
    <rect x="-1" y="-1" width="2" height="2" fill="#e9b783" stroke="none"/>
  </g>;
  if (id === 'light') return mode === 'night' ?
    <g stroke="#765568" strokeWidth="1">
      <path d="M-5 -10H5L9 1H-9Z" fill="#f9d893"/>
      <path d="M0 2V10M-5 11H5" strokeWidth="2"/>
      <path d="M-4 -8H-2V-1H-6Z" fill="#ffefbf" stroke="none"/>
    </g> :
    <g fill="#f5c36f" stroke="#a66a49" strokeWidth="1">
      <path d="M-4 -6H4V-4H6V4H4V6H-4V4H-6V-4H-4Z"/>
      <path d="M0 -12V-8M0 8V12M-12 0H-8M8 0H12M-9 -9L-7 -7M7 7L9 9M-9 9L-7 7M7 -7L9 -9"/>
    </g>;
  if (id === 'replace-water') return <g stroke="#69506c" strokeWidth="1">
    <path d="M-7 -7H7V-4H9V10H-9V-4H-7Z" fill="#b5d8e4"/>
    <path d="M-8 4H8V9H-8Z" fill="#8cafcd" stroke="none"/>
    <path d="M-5 -5H5M-6 -1V5" stroke="#f8f4e6"/>
    <path d="M-15 -1V-10L-18 -7M-15 -10L-12 -7M15 1V10L12 7M15 10L18 7" fill="none" strokeWidth="2"/>
  </g>;
  return <g stroke="#41666a" strokeWidth="1" strokeLinejoin="round">
    <path d="M11 -7H17V4H11V1H15V-4H11Z" fill="#80acaa"/>
    <path d="M-3 -2L-11 -10H-15V-6H-12L-3 4Z" fill="#91c2b6"/>
    <path d="M-4 -7H10V-4H12V6H9V8H-4V6H-6V-4H-4Z" fill="#9cc8bb"/>
    <path d="M-3 -5H7M-4 -2V4" stroke="#e2f5df"/>
    <path d="M-3 6H10" stroke="#67968f"/>
  </g>;
}

export function OlderLeaf({leaf, className}) {
  const {x, y, direction} = leaf;
  return <g transform={`translate(${x} ${y}) scale(${direction} 1)`} pointerEvents="none">
    <g className={className}>
      <path d="M0 0L4 2L8 1L15 5L13 9L9 10L4 7L2 3Z" fill="#c29b5c" stroke="#94764f" strokeWidth=".8"/>
      <path d="M1 1L5 5L12 7M6 5L9 3" stroke="#efcf84" fill="none"/>
    </g>
  </g>;
}

export function fallenLeafPosition(leaf, mouth) {
  const side = leaf.x < mouth.x ? -1 : 1;
  const x = mouth.x + side * Math.max(46, mouth.halfWidth + 22);
  return {...leaf, x: Math.max(TABLE_ANCHORS.landing.left, Math.min(TABLE_ANCHORS.landing.right, x)),
    y: TABLE_ANCHORS.landing.y};
}

function Pour({mouth, replacement, gentle}) {
  return <g transform={`translate(${mouth.x} ${mouth.y})`} className={replacement ? 'care-fresh-pour' : undefined}>
    <g transform="translate(1 -29)">
      <g className="care-can" transform="rotate(-24)">
        <g transform="translate(14 7)"><CareTool id="watering"/></g>
      </g>
    </g>
    <g className="care-water-stream">
      <path d="M1 -28Q-3 -17 0 0" stroke="#729fc5" strokeWidth="3" fill="none"/>
      <path d="M1 -28Q-3 -17 0 0" className="care-flow-highlight" stroke="#d0f2f3" strokeDasharray="2 5" fill="none"/>
      <path d="M-6 -2H-4V0H-6ZM4 -2H6V0H4Z" fill="#bfebef"/>
      {Array.from({length: gentle ? 2 : 5}, (_, index) => <rect key={index}
        className="care-water-drop" x={index % 2 ? 2 : -2} y="-26" width="1.5" height="2"
        fill="#bce8f0" style={{animationDelay: `${-index * .14}s`}}/>)}
    </g>
  </g>;
}

export function CareScene({active, mouth, leaf, light, windowAnchor, hasTableLamp}) {
  const id = active?.id;
  const landed = leaf && fallenLeafPosition(leaf, mouth);
  const {x: wx, y: wy} = windowAnchor;
  const lamp = hasTableLamp ? TABLE_ANCHORS.tableLamp : TABLE_ANCHORS.careLamp;
  const basin = TABLE_ANCHORS.basin;
  return <g className="room-care-illustration" pointerEvents="none" aria-hidden="true">
    {light === 'day' && <path className="care-window-rays" data-light-origin={`${wx},${wy}`}
      d={`M${wx} ${wy}L122 113H140ZM${wx+2} ${wy+8}L111 125H124ZM${wx+3} ${wy-6}L148 99H163Z`} fill="#fff3b0" opacity=".48"/>}
    {id === 'light' && light === 'day' && <g className="care-window-dust" fill="#fff6cf">
      {Array.from({length: active.gentle ? 3 : 8}, (_, index) =>
        <rect key={index} x={wx + 8 + index * 8} y={wy + 3 + index * 4 + (index % 2) * 7} width="2" height="2"
          style={{animationDelay: `${-index * .17}s`}}/>)}
    </g>}
    {light === 'night' && <g className="care-lamp-glow" transform={`translate(${lamp.x} ${lamp.y})`}>
      <path d="M-7 -1H7L18 23H-19Z" fill="#ffd790" opacity=".33"/>
      <path d="M-1 -1H4L11 17H-11Z" fill="#ffe1a5" opacity=".37"/>
    </g>}
    {!hasTableLamp && <g transform={`translate(${lamp.x} ${lamp.y})`}>
      <path d="M-8 11H8V14H-8Z" fill="#927481" opacity=".26"/>
      <g opacity={light === 'night' ? 1 : .8}><CareTool id="light" mode="night"/></g>
    </g>}
    {id === 'watering' && <Pour mouth={mouth} gentle={active.gentle}/>}
    {id === 'pruning' && leaf && <>
      <g transform={`translate(${leaf.x} ${leaf.y}) scale(${leaf.direction} 1)`}>
        <g className="care-scissors"><CareTool id="pruning"/></g>
      </g>
      <g style={{'--fall-y': `${landed.y - leaf.y}px`, '--fall-x': `${landed.x - leaf.x}px`}} className="care-falling-leaf">
        <OlderLeaf leaf={leaf} className="care-tumbling-leaf"/>
      </g>
    </>}
    {id === 'replace-water' && <>
      <g className="care-waste-water">
        <g transform={`translate(${basin.x} ${basin.y})`}>
          <path d={`M-${basin.halfWidth} -9H${basin.halfWidth}L9 0H-8Z`} fill="#bd8e9c" stroke="#755365"/>
          <path d="M-10 -8H10V-5H-10Z" fill="#9eb7b1"/>
        </g>
        <path className="care-old-stream"
          d={`M${mouth.x+mouth.halfWidth} ${mouth.y-3}Q${basin.x-9} ${mouth.y+5} ${basin.x-2} ${basin.y-8}`}
          fill="none" stroke="#9bab91" strokeWidth="3" strokeDasharray="6 2"/>
      </g>
      <Pour mouth={mouth} replacement gentle={active.gentle}/>
    </>}
  </g>;
}
