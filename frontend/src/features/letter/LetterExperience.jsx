import React, {useEffect, useRef, useState} from 'react';
import Btn from '../../components/common/Btn.jsx';
import {Icon} from '../../graphics/pixel-art.jsx';

export default function LetterExperience({network, load, play, onRead, onDone}) {
  const [requested, setRequested] = useState(false);
  const heading = useRef(null);
  const read = useRef(false);
  const reading = requested && network.status === 'ready';
  useEffect(() => {
    if (!reading || read.current) return;
    read.current = true;
    heading.current?.focus({preventScroll: true});
    onRead();
  }, [reading, onRead]);

  function open(retry = false) {
    if (!requested) {
      play('letter');
      setRequested(true);
    }
    if (network.status !== 'ready') load(retry);
  }

  if (reading) {
    const text = (network.data.letter?.fullText ?? network.data.text).normalize('NFC');
    const paragraphs = text.split(/\r?\n\s*\r?\n/);
    return <>
      <article className="letter-paper invitation-paper">
        <div className="letter-corner" aria-hidden="true"><Icon name="flower" size={24}/></div>
        <div className="letter-content">
          {paragraphs[0] === 'Gửi bạn,' ? <h2 ref={heading} tabIndex={-1}>{paragraphs.shift()}</h2> :
            <h2 ref={heading} tabIndex={-1} className="game-sr-only">Lá thư của bạn</h2>}
          {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
      </article>
      <Btn primary className="wide" icon="home" onClick={onDone}>Cất thư & về góc hoa</Btn>
    </>;
  }

  return <div className="letter-interaction" data-phase={requested ? 'opening' : 'closed'}>
    <button className="letter-envelope" type="button" aria-label="Mở lá thư"
      aria-disabled={requested} onClick={() => { if (!requested) open(); }}>
      <span className="letter-envelope-sheet" aria-hidden="true"/>
      <span className="letter-envelope-fold" aria-hidden="true"/>
      <span className="letter-envelope-flap" aria-hidden="true"/>
      <span className="letter-envelope-seal" aria-hidden="true"><Icon name="heart" size={29}/></span>
      <span className="letter-envelope-glint" aria-hidden="true"><Icon name="star" size={19}/></span>
    </button>
    {network.status === 'error' ? <div className="letter-retry" role="alert">
      <p>Lá thư vẫn đang trên đường đến với bạn. Thử lại nhé.</p>
      <Btn onClick={() => open(true)}>Thử lấy thư lại</Btn>
    </div> : <p className="letter-status" role="status">
      {requested ? 'Đang mang thư đến…' : 'Chạm để mở lá thư'}
    </p>}
  </div>;
}
