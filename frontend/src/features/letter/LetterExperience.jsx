import React, {useEffect, useReducer, useRef} from 'react';
import Btn from '../../components/common/Btn.jsx';
import {Icon} from '../../graphics/pixel-art.jsx';
import {letterPhase} from './letterInteraction.js';

export default function LetterExperience({network, load, play, onRead, onDone}) {
  const [phase, dispatch] = useReducer(letterPhase, 'closed');
  const heading = useRef(null);
  useEffect(() => {
    if (phase !== 'opening') return undefined;
    const fallback = setTimeout(() => dispatch('motion-complete'), 650);
    return () => clearTimeout(fallback);
  }, [phase]);
  useEffect(() => {
    if (phase === 'open' && network.status === 'ready') {
      onRead();
      dispatch('content-ready');
    }
  }, [phase, network.status, onRead]);
  useEffect(() => {
    if (phase === 'reading') heading.current?.focus({preventScroll: true});
  }, [phase]);

  function open() {
    if (phase !== 'closed') return;
    play('letter');
    dispatch('activate');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) dispatch('motion-complete');
    load(false);
  }

  if (phase === 'reading') {
    const text = (network.data.letter?.fullText ?? network.data.text).normalize('NFC');
    const paragraphs = text.split(/\r?\n\s*\r?\n/);
    return <>
      <article className="letter-paper invitation-paper">
        <div className="letter-corner" aria-hidden="true"><Icon name="flower" size={24}/></div>
        <div className="letter-content">
          {paragraphs[0] === 'Gửi bạn,' ? <h2 ref={heading} tabIndex={-1}>{paragraphs.shift()}</h2> :
            <h2 ref={heading} tabIndex={-1} className="game-sr-only">Lá thư của bạn</h2>}
          {paragraphs.map((paragraph, index) => <p key={index} style={{'--paragraph-index': index}}>{paragraph}</p>)}
        </div>
      </article>
      <Btn primary className="wide" icon="home" onClick={onDone}>Cất thư & về góc hoa</Btn>
    </>;
  }

  const waiting = phase !== 'closed' && network.status !== 'ready' && network.status !== 'error';
  return <div className="letter-interaction" data-phase={phase}>
    <button className="letter-envelope" type="button" aria-label="Mở lá thư"
      aria-disabled={phase !== 'closed'} onClick={open}>
      <span className="letter-envelope-sheet" aria-hidden="true"/>
      <span className="letter-envelope-fold" aria-hidden="true"/>
      <span className="letter-envelope-flap" aria-hidden="true"
        onAnimationEnd={() => dispatch('motion-complete')}/>
      <span className="letter-envelope-seal" aria-hidden="true"><Icon name="heart" size={29}/></span>
      <span className="letter-envelope-glint" aria-hidden="true"><Icon name="star" size={19}/></span>
    </button>
    {network.status === 'error' ? <div className="letter-retry" role="alert">
      <p>Lá thư vẫn đang trên đường đến với bạn. Thử lại nhé.</p>
      <Btn onClick={() => {
        if (phase === 'closed') open();
        load(true);
      }}>Thử lấy thư lại</Btn>
    </div> : <p className="letter-status" role="status">
      {waiting ? 'Đang mang thư đến…' : phase === 'closed' ? 'Chạm để mở lá thư' : 'Đang mở phong thư…'}
    </p>}
  </div>;
}
