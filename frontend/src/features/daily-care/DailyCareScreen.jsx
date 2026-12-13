import React from 'react';
import Btn from '../../components/common/Btn.jsx';
import {Icon} from '../../graphics/pixel-art.jsx';
import {careActions, careQuestions, careMessages} from './dailyCareData.js';

export default function DailyCareScreen({care, careAnswer, go}) {
  return <>
    <div className="section-heading"><span>LITTLE THINGS MATTER</span><h2>Mình chăm nhau<br/>từng chút một.</h2></div>
    <p className="care-intro">Dù câu trả lời là gì, hoa vẫn được chăm. Bạn cũng xứng đáng được dịu dàng như thế.</p>
    <div className="care-cards">
      {careQuestions.map((question, index) => <section className={`care-card ${care[index] !== null ? 'cared' : ''}`} key={question}>
        <div className="care-title"><Icon name={['water', 'sun', 'scissors'][index]}/><small>0{index + 1} · {careActions[index]}</small>{care[index] !== null && <span>✓</span>}</div>
        <h3>{question}</h3>
        <div className="yes-no">{[true, false].map(value => <button key={String(value)} aria-pressed={care[index] === value} className={care[index] === value ? 'chosen' : ''} onClick={() => careAnswer(index, value)}>{value ? 'Có' : 'Chưa / Không'}</button>)}</div>
        {care[index] !== null && <p className="care-response" role="status">{careMessages[index][care[index] ? 0 : 1]}</p>}
      </section>)}
    </div>
    <Btn primary className="wide" icon="home" disabled={care.some(value => value === null)} onClick={() => go('home')}>Hoa được chăm rồi · Về góc nhỏ</Btn>
    <button className="text-button" onClick={() => go('home')}>Để mình quay lại sau</button>
  </>;
}
