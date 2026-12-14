import React, {memo, useId} from 'react';
import {curtainColors, frameColors} from '../../config/customization.js';
import {SkyLights, Stars} from './SkyDetails.jsx';
import {WINDOW_TRANSFORM, windowProfiles} from './sceneGeometry.js';

// The left panel is mirrored about the window center line.
const fabrics = [
  'M1 8H21V35H19V58H23V83H18V86H5V83H1Z',
  'M1 8H27V17H25V27H21V37H16V45H12V50H16V65H20V82H12V85H0V80H3V64H7V50H4V34H1Z',
  'M1 44H21V49H20V69H23V82H17V85H5V82H1Z',
  'M1 8H27V14H23V20H18V27H14V36H12V60H17V84H12V87H7V84H2V86H0V57H3V31H0Z',
  'M2 8H16V27H14V58H18V79H15V84H11V86H6V84H2V79H0V60H3V31H2Z',
  'M1 8H22V25H20V41H17V49H19V57H16V61H11V64H4V61H0V45H3V25H1Z',
];

const motifs = [
  null,
  <path d="M2 2h1v1H2zM6 6h1v1H6z"/>,
  <path d="M2 0H4V8H2Z"/>,
  <path d="M0 0H4V8H0ZM4 0H8V4H4Z"/>,
  <path d="M4 1h1v2h2v1H5v2H4V4H2V3h2Z"/>,
  <path d="M1 2h2v1h2V2h2v3H6v1H5v1H3V6H2V5H1Z"/>,
  <path d="M3 0h2v2h3v2H6v2H5v2H3V6H2V4H0V2h3Z"/>,
  <path d="M0 1H2V3H4V1H6V3H8V5H6V7H4V5H2V7H0Z"/>,
];

function Curtains({style, color, pattern, uid}) {
  const fabric = fabrics[style] ?? fabrics[0];
  const tint = curtainColors[color]?.[1] ?? curtainColors[0][1];
  return <>
    <path d={style === 2 ? 'M0 43H96' : 'M0 7H96'} stroke="var(--room-rod, #9b7088)" strokeWidth="3"/>
    <path d={style === 2 ? 'M0 42h5v4H0zM91 42h5v4h-5z' : 'M0 6h5v4H0zM91 6h5v4h-5z'} fill="#e5b77a"/>
    <defs>
      <clipPath id={`${uid}-fabric`}><path d={fabric}/></clipPath>
      <pattern id={`${uid}-fabric-pattern`} width="8" height="8" patternUnits="userSpaceOnUse">
        <g fill="#fff0e5" opacity={pattern === 7 ? '.73' : '.42'}>{motifs[pattern]}</g>
      </pattern>
    </defs>
    {[false, true].map(mirror => <g key={String(mirror)} transform={mirror ? 'translate(96 0) scale(-1 1)' : undefined}>
      <g className="window-curtain" data-curtain-style={style} data-curtain-color={color} data-curtain-pattern={pattern}
        style={{animationDelay: mirror ? '-2.2s' : '0s', transformOrigin: style === 2 ? '10px 44px' : '10px 8px'}}>
        <path d={fabric} fill={tint} stroke="#795a72" strokeWidth="1"/>
        <g clipPath={`url(#${uid}-fabric)`}>
          <path d="M2 8H6V87H2ZM10 8H13V87H10ZM15 8H17V60H15Z" fill="#fff3e6" fillOpacity=".42"/>
          <path d="M0 8H2V87H0ZM7 8H10V87H7ZM17 8H20V87H17ZM23 8H27V87H23Z" fill="#856279" fillOpacity=".28"/>
          <path d="M2 81H27V87H2Z" fill="#856279" fillOpacity=".2"/>
          {pattern > 0 && <path d={fabric} fill={`url(#${uid}-fabric-pattern)`}/>}
          {(style === 4 || pattern === 7) && <path d="M0 79H26V83H0Z" fill="#fff7eb" opacity=".7"/>}
        </g>
        {style === 1 && <path d="M4 46H14V48H10V51H7V48H4Z" fill="#e8bd80" stroke="#926c70" strokeWidth=".5"/>}
      </g>
    </g>)}
  </>;
}

function framePalette(index) {
  const edge = frameColors[index]?.[1] ?? frameColors[0][1];
  return {
    edge,
    sill: index ? edge : '#9b7893',
    highlight: index ? `color-mix(in srgb, ${edge}, #fff4e6 54%)` : '#d8b6bb',
    glint: index ? `color-mix(in srgb, ${edge}, #fff4e6 80%)` : '#fff4e6',
  };
}

function WindowFrame({opening, palette}) {
  return <>
    <path d={opening} fill="none" stroke={palette.edge} strokeWidth="3.5"/>
    <path d={opening} fill="none" stroke={palette.highlight} strokeWidth="1.2"/>
    <path d="M2 84H94V88H2ZM5 89H92V91H5Z" fill={palette.sill}/>
    <path d="M2 84H94V86H2Z" fill={palette.glint}/>
  </>;
}

export function WindowThumbnail({custom, curtains = false}) {
  const uid = useId();
  const {path, bars = 'M48 5V82M5 49H91'} = windowProfiles[custom.window] ?? windowProfiles[0];
  const palette = framePalette(custom.frameColor);
  return <svg viewBox="-4 -2 104 97" aria-hidden="true" shapeRendering="crispEdges">
    <defs><clipPath id={uid}><path d={path}/></clipPath></defs>
    <g clipPath={`url(#${uid})`}>
      <path d="M0 0H96V84H0Z" fill="#b7dce9"/>
      <path d="M0 65H25V58H45V69H66V59H96V84H0Z" fill="#91ae84"/>
      <path d={bars} stroke={palette.glint} strokeWidth="3"/>
    </g>
    <WindowFrame opening={path} palette={palette}/>
    {curtains && <Curtains style={custom.curtainStyle} color={custom.curtainColor} pattern={custom.curtainPattern} uid={uid}/>}
  </svg>;
}

export default memo(function RoomWindow({shape, frameColor, curtainStyle, curtainColor, curtainPattern}) {
  const uid = useId();
  const {path: opening, bars} = windowProfiles[shape] ?? windowProfiles[0];
  const palette = framePalette(frameColor);
  const {x, y, scaleX, scaleY} = WINDOW_TRANSFORM;
  return <g className="room-window" data-window-style={shape} transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`}>
    <defs><clipPath id={`${uid}-opening`}><path d={opening}/></clipPath></defs>
    <path d={opening} transform="translate(2 2)" stroke="#74566f" strokeWidth="7" fill="none" opacity=".25"/>
    <g className="window-outdoors" clipPath={`url(#${uid}-opening)`}>
      <path d="M0 0H96V86H0Z" fill="var(--scene-sky, #c8e8f3)"/>
      <path d="M0 44H96V85H0Z" fill="var(--scene-horizon, #dcefe7)"/>
      <Stars/>
      <SkyLights x={63} y={29} scale={.68}/>
      <g className="window-clouds" fill="var(--scene-cloud, #fffdf5)">
        <path d="M12 33H18V29H29V31H36V35H42V39H12ZM62 47H68V43H80V46H87V51H61Z"/>
      </g>
      <path d="M0 67H8V60H22V65H33V60H43V56H56V60H63V65H75V59H91V63H96V85H0Z" fill="var(--scene-tree, #8ab488)"/>
      <path d="M0 73H12V69H26V73H49V67H68V72H82V68H96V85H0Z" fill="var(--scene-ground, #c5dd9e)"/>
      <g className="window-tree" fill="var(--scene-hedge, #80a37c)">
        <path d="M22 72V56H25V50H34V54H38V68H31V75H28V68H22ZM79 75V60H82V54H89V59H93V72H86V77H83V71H79Z"/>
      </g>
      <path d="M14 19H31V21H26V23H21V25H14ZM54 59H67V61H63V63H59V65H54Z" fill="#f8fdff" opacity=".32"/>
      <path d={bars ?? 'M49 4V85M0 50H96'} stroke={palette.edge} strokeWidth="3"/>
      <path d={bars ?? 'M47.5 4V85M0 48.5H96'} stroke={palette.glint} strokeWidth="2.2" transform={bars ? 'translate(-.6 -.6)' : undefined}/>
      <path d={opening} stroke="#584459" strokeWidth="7" opacity=".24" fill="none"/>
    </g>
    <WindowFrame opening={opening} palette={palette}/>
    <Curtains style={curtainStyle} color={curtainColor} pattern={curtainPattern} uid={uid}/>
  </g>;
});
