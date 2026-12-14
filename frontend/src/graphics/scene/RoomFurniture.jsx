import React, {useId, useState} from 'react';
import {clothColors, tableColors, itemNames} from '../../config/customization.js';
import {tableProfiles, TABLETOP_Y, TABLE_ANCHORS} from './sceneGeometry.js';
import {clothMotifs, PatternFill} from './RoomPatterns.jsx';

export function RoomShelves() {
  return <>
    <path d="M233 56H307V63H303V65H235V62H233Z" fill="#765d76" opacity=".22"/>
    <path d="M233 54H305V60H233Z" fill="#b99cac"/>
    <path d="M233 54H305V56H233Z" fill="#ecd2d5"/>
    <path d="M233 59H305V61H233ZM236 61H242V66H240V68H236ZM296 61H302V66H300V68H296Z" fill="#98798f"/>
    <path d="M237 62H239V66H237ZM297 62H299V66H297Z" fill="#d5b5be"/>
    {[[267,36,'#efd1a7','#c19b7d'], [277,31,'#bbcddd','#849db2'], [287,38,'#d0b8dd','#a185b0']].map(([x,y,cover,spine]) =>
      <g key={x} transform={`translate(${x} ${y})`}>
        <rect width="8" height={54-y} fill={cover} stroke="#a18897"/>
        <path d={`M5 1H8V${54-y}H5Z`} fill={spine}/>
        <path d="M1 2H5M1 5H5" stroke="#fff4e0"/>
      </g>)}
    <path d="M281 6V13H273V23H280V29H272V37" stroke="#708c71" strokeWidth="2" fill="none"/>
    <path d="M272 12H266V7H272ZM278 18H284V13H278ZM272 28H267V24H272Z" fill="#b1c598"/>
    <path d="M266 7H270V9H266ZM281 13H284V15H281ZM267 24H270V26H267Z" fill="#d5dda8"/>
    <g transform="translate(249 83)">
      <path d="M2 3H33V33H2Z" fill="#7d6179" opacity=".24"/>
      <path d="M0 0H30V30H0Z" fill="#bd9eae"/>
      <path d="M0 0H30V2H2V29H0Z" fill="#ecd3d2"/>
      <path d="M28 2H30V30H2V28H28Z" fill="#947287"/>
      <path d="M3 3H27V27H3Z" fill="#dfc5b8"/>
      <path d="M4 4H26V26H4Z" fill="#fff1df"/>
      <path d="M12 7H18V12H23V18H18V23H12V18H7V12H12Z" fill="#d4b2ce"/>
      <path d="M12 12H18V18H12Z" fill="#efcf91"/>
    </g>
  </>;
}

function RoomFloor() {
  return <>
    <path d="M0 164H320V210H0Z" fill="#dcc4a6"/>
    <path d="M0 166H320V170H0ZM0 177H320V179H0ZM0 196H320V198H0Z" fill="#f9e1bf" opacity=".44"/>
    <path d="M0 175H320M0 194H320M40 175V194M140 175V194M238 175V194M65 194V210M168 194V210M278 194V210" stroke="#ae9078"/>
    <path d="M8 183H34M81 187H110M167 182H199M255 185H280M14 202H36M90 204H126M180 201H213M294 205H310" stroke="#bea187"/>
    <path d="M0 162H320V167H0Z" fill="#a58a9d"/>
    <path d="M0 162H320V163H0Z" fill="#ecd3d7"/>
    <path d="M0 167H320V169H0Z" fill="#967389" opacity=".23"/>
  </>;
}

const clothProfiles = [
  null,
  {path: 'M52 157H277V185H271V187H260V185H246V187H223V185H201V188H185V186H152V188H128V185H101V187H76V185H58V182H52Z', folds: 'M67 163H72V187H67ZM102 165H108V187H102ZM168 165H174V189H168ZM225 164H230V188H225ZM260 163H266V188H260Z'},
  {path: 'M56 157H273V174H265V178H246V176H204V178H171V176H130V179H94V176H62V173H56Z', folds: 'M76 162H80V177H76ZM119 163H125V179H119ZM181 162H187V177H181ZM233 161H237V176H233Z'},
  {path: 'M111 158H207V166H111Z', folds: 'M111 164H207V166H111Z', trim: 'M115 160H203'},
  {path: 'M60 157H269V172H264V177H259V180H250V177H242V181H234V177H226V180H218V177H210V181H203V177H192V180H183V177H174V181H165V177H156V180H147V177H138V181H129V177H120V180H111V177H102V181H93V177H84V180H75V177H68V174H60Z', folds: 'M82 161H86V173H82ZM151 162H157V174H151ZM227 161H233V174H227Z', trim: 'M64 173H265'},
  {path: 'M48 157H280V173H277V182H271V191H261V185H254V177H239V174H216V171H194V174H151V171H127V174H102V177H83V183H76V190H67V186H60V178H53V170H48Z', folds: 'M63 162H69V189H63ZM89 164H96V178H89ZM227 164H233V176H227ZM261 164H267V191H261Z'},
  {path: 'M121 157H203V160H207V165H116V160H121Z', folds: 'M118 163H205V165H118Z', trim: 'M122 160H201'},
];

export function Tablecloth({styleId, colorId, patternId, profile}) {
  const cloth = clothProfiles[styleId];
  if (!cloth) return null;
  const tint = clothColors[colorId]?.[1] ?? clothColors[0][1];
  const {left, right} = profile;
  return <g className="room-tablecloth" data-cloth-style={styleId}
    transform={`translate(${left} 0) scale(${(right-left)/225} 1) translate(-52 0)`}>
    <path d={cloth.path} fill="#6d4d59" opacity=".24" transform="translate(1 2)"/>
    <path d={cloth.path} fill={tint} stroke="#a68591" strokeWidth=".55"/>
    <PatternFill path={cloth.path} motif={clothMotifs[patternId]} ink={colorId < 4 ? '#7c526b' : '#fff4dd'} opacity=".55" scale=".7"/>
    <path d={cloth.folds} fill="#694862" opacity=".24"/>
    <path d={`M${styleId === 3 ? 114 : styleId === 6 ? 122 : 62} 158H${styleId === 3 ? 204 : styleId === 6 ? 201 : 269}`} stroke="#fff6eb" opacity=".61"/>
    {cloth.trim && <path d={cloth.trim} stroke={styleId === 4 ? '#fff4e8' : '#a9859e'} opacity=".8" strokeWidth={styleId === 4 ? 2 : 1} strokeDasharray="3 3"/>}
  </g>;
}

export function RoomTable({styleId = 0, colorId = 0, clothStyle = 3, clothColor = 0, clothPattern = 0, preview = false}) {
  const uid = useId();
  const profile = tableProfiles[styleId] ?? tableProfiles[0];
  const {top, legs, apron, detail, left, right} = profile;
  const [, surface, side, highlight, edge] = tableColors[colorId] ?? tableColors[0];
  return <>
    {!preview && <RoomFloor/>}
    <g className="room-table" data-table-style={styleId}>
      <defs><clipPath id={`${uid}-legs`}><path d={legs}/></clipPath><clipPath id={`${uid}-top`}><path d={top}/></clipPath></defs>
      <path d={legs} transform="translate(3 2)" fill="#725859" opacity=".26"/>
      <path d={legs} fill={side} stroke={edge} strokeWidth=".65"/>
      <g clipPath={`url(#${uid}-legs)`}>
        <path d="M65 176H69V210H65ZM257 177H260V210H257Z" fill={highlight} opacity=".53"/>
        <path d="M58 179H78V182H58ZM249 179H271V182H249Z" fill={edge} opacity=".4"/>
      </g>
      {apron && <path d={apron} fill={edge}/>}
      <path d={top} fill={surface} stroke={edge} strokeWidth={styleId === 2 ? 1 : 2}/>
      <g clipPath={`url(#${uid}-top)`}>
        <path d={`M${left} 158H${right}V161H${left}Z`} fill={highlight}/>
        <path d={`M${left} 166H${right}V173H${left}Z`} fill={side} opacity=".55"/>
        <path d={styleId === 3 ? 'M50 161H280M50 165H280M103 161V165M206 165V169' :
          'M62 164H89M91 162H105M216 163H247M251 165H265'} stroke={side} opacity={styleId === 2 ? .25 : .75}/>
      </g>
      {detail && <path d={detail} fill={highlight} opacity=".51"/>}
      <Tablecloth styleId={clothStyle} colorId={clothColor} patternId={clothPattern} profile={profile}/>
    </g>
  </>;
}

export function RoomDecoration({kind, children}) {
  const [reacting, setReacting] = useState(false);
  const [lampOn, setLampOn] = useState(false);
  const isLamp = kind === 7;

  function react() {
    if (isLamp) setLampOn(value => !value);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setReacting(true);
  }

  return <g className="room-decoration" role="button" tabIndex={0}
    aria-label={kind === 3 ? 'Chào mèo nhỏ' : itemNames[kind]}
    aria-pressed={isLamp ? lampOn : undefined} data-lamp-on={isLamp ? lampOn : undefined}
    data-reacting={reacting} onAnimationEnd={event => {
      if (event.animationName === 'room-decoration-reaction') setReacting(false);
    }}
    onClick={react} onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); react(); }
    }}>
    <path d={`M${TABLE_ANCHORS.objectX-2} ${TABLETOP_Y}h29v3h-29Z`} fill="#927481" opacity=".3"/>
    <g className="room-decoration-art">{children}</g>
  </g>;
}
