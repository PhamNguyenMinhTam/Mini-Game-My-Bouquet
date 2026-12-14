import React, {useId} from 'react';

const motifs = {
  dots: 'M2 3h2v2H2zM10 11h2v2h-2z',
  vertical: 'M2 0h3v16H2zM12 0h1v16h-1z',
  horizontal: 'M0 3h16v2H0zM0 12h16v1H0z',
  grid: 'M0 0h16v2H0zM0 0h2v16H0z',
  gingham: 'M0 0h8v8H0zM8 8h8v8H8zM14 0h2v16h-2zM0 14h16v2H0z',
  flower: 'M6 3h4v3h3v4h-3v3H6v-3H3V6h3zm1 4v2h2V7z',
  rose: 'M4 3h8v2h2v6h-3v3H6v-2H3V6h1zm2 2v5h5V8H8V7h4V5z',
  leaf: 'M2 11h3V8h3V5h3V3h4v4h-2v3h-3v3H7v2H2zm4 0v1h2v-1h2V9H8v2z',
  heart: 'M2 4h5v2h2V4h5v6h-2v2h-2v2H6v-2H4v-2H2z',
  star: 'M7 2h2v4h2v2h4v2h-4v2H9v3H7v-3H5v-2H1V8h4V6h2z',
  lace: 'M0 2h16v2H0zM0 12h16v2H0zM2 4h2v3h2v2h4V7h2V4h2v4h-2v2h-2v2H6v-2H4V8H2z',
  wave: 'M0 9h3V7h3V5h4v2h3v2h3v2h-4V9H9V7H7v2H4v2H0z',
  diamond: 'M7 2h2v3h3v2h3v2h-3v2H9v3H7v-3H4V9H1V7h3V5h3zm0 5v2h2V7z',
  arcs: 'M0 12h2V8h2V5h3V3h2v2h3v3h2v4h2v2h-4V9h-2V7H6v2H4v5H0z',
};

export const wallMotifs = [null, 'dots', 'vertical', 'grid', 'flower', 'leaf', 'diamond', 'horizontal', 'gingham', 'rose', 'arcs', 'star'];
export const clothMotifs = [null, 'dots', 'vertical', 'gingham', 'flower', 'rose', 'leaf', 'heart', 'star', 'lace', 'wave', 'diamond'];
export const vaseMotifs = {5: 'gingham', 6: 'star', 7: 'leaf', 8: 'rose', 9: 'wave', 10: 'lace'};

export function PatternFill({motif, ink, scale = 1, opacity = .45, path}) {
  const uid = useId();
  if (!motifs[motif]) return null;
  return <>
    <defs><pattern id={uid} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform={`scale(${scale})`}>
      <path d={motifs[motif]} fill={ink} fillRule="evenodd"/>
    </pattern></defs>
    <path d={path} fill={`url(#${uid})`} opacity={opacity} pointerEvents="none"/>
  </>;
}

export function WallPattern({index, path = 'M0 0H320V167H0Z'}) {
  const legacy = [
    null,
    ['M7 7H9V9H7Z', '#be9eb4', .65],
    ['M0 0H3V16H0Z', '#fff7ef', .6],
    ['M0 0H16V2H2V16H0Z', '#fff5ed', 1],
    ['M7 4H9V6H11V8H9V10H7V8H5V6H7Z', '#c2a4b9', .72],
  ];
  const uid = useId();
  if (!index) return null;
  if (index < legacy.length) {
    const [mark, ink, opacity] = legacy[index];
    return <>
      <defs><pattern id={uid} width="16" height="16" patternUnits="userSpaceOnUse">
        <path d={mark} fill={ink} opacity={opacity}/>
      </pattern></defs>
      <path d={path} fill={`url(#${uid})`}/>
    </>;
  }
  return <PatternFill motif={wallMotifs[index]} ink={index % 2 ? '#805b71' : '#fff7e9'} scale={1.25}
    opacity={index % 2 ? .2 : .3} path={path}/>;
}
