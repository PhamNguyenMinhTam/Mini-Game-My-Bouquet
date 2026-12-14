import React from 'react';

const nightStars = [
  [7, 12, 1], [19, 40, 1], [30, 24, 3], [43, 10, 2],
  [55, 41, 1], [69, 16, 1], [90, 48, 2], [96, 10, 1],
];

export function Stars({points = nightStars}) {
  return <g className="night-sky" fill="var(--scene-sparkle, #fff0b0)" aria-hidden="true">
    {points.map(([x, y, size], index) => <path key={`${x},${y}`} className="night-star"
      style={{animationDelay: `${-(index % 9) * .53}s`}} transform={`translate(${x} ${y})`}
      d={size === 3 ? 'M0-3H1V-1H3V1H1V3H0V1H-2V-1H0Z' : `M0 0h${size}v${size}H0Z`}/>)}
  </g>;
}

export function SkyLights({x, y, scale = 1}) {
  return <g transform={`translate(${x - 275 * scale} ${y - 32 * scale}) scale(${scale})`} fill="var(--scene-sun, #ffe28a)" aria-hidden="true">
    <g className="day-sky"><path className="cottage-sun" d="M268 21H282V25H287V39H282V43H268V39H263V25H268Z"/></g>
    <g className="night-sky">
      <path d="M260 20H264V16H285V20H290V43H286V48H264V44H260Z" opacity=".12"/>
      <path d="M270 21H280V24H275V28H272V35H276V38H284V34H288V40H284V43H271V40H266V35H264V28H267V24H270Z"/>
    </g>
  </g>;
}
