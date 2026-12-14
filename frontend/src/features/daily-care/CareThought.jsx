import React, {useEffect, useMemo, useState} from 'react';
import {splitGraphemes} from './dailyCareModel.js';

const outline = 'M62 25C52 11 74 3 97 10C113 -1 141 0 156 10C181 0 210 6 222 15C249 8 269 17 270 29C291 29 299 42 293 54C302 64 302 77 295 88C306 98 303 111 295 120C302 132 297 148 283 153C288 171 265 181 243 175C227 188 201 189 184 179C164 189 136 188 117 179C95 190 67 184 58 173C36 179 14 166 17 153C2 147 -1 132 8 120C-1 107 0 94 8 85C-2 72 4 58 13 50C6 34 24 23 44 25C48 21 56 22 62 25Z';

export default function CareThought({message}) {
  const letters = useMemo(() => splitGraphemes(message), [message]);
  const [visible, setVisible] = useState(0);
  const [revealed, setRevealed] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const complete = revealed || visible >= letters.length;

  useEffect(() => {
    if (complete) return;
    const delay = setTimeout(() => setVisible(visible + 1), visible === 0 ? 360 : 30);
    return () => clearTimeout(delay);
  }, [visible, complete]);

  return <button type="button" className="care-thought" onClick={() => setRevealed(true)}
    data-complete={complete} data-revealed={revealed} aria-label={complete ? message : `Hiện toàn bộ lời nhắn. ${message}`}>
    <svg className="care-cloud" viewBox="-4 -4 316 198" preserveAspectRatio="none" aria-hidden="true">
      <path d={outline} transform="translate(4 5)" fill="#ae748e" fillOpacity=".48"/>
      <path d={outline} fill="#fff5df" stroke="#795169" strokeWidth="2.6"/>
      <path d="M44 29C27 27 18 38 23 48M272 151C269 164 254 170 241 166" fill="none" stroke="#f3bdc9" strokeWidth="2"/>
    </svg>
    <span className="care-thought-tail" aria-hidden="true"><i/><i/><i/></span>
    <span className="care-thought-sizing" aria-hidden="true">{message}</span>
    <span className="care-thought-text" aria-hidden="true">{letters.slice(0, complete ? letters.length : visible).join('')}</span>
  </button>;
}
