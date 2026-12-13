import React from 'react';
import Btn from '../../components/common/Btn.jsx';
import {Icon, FlowerIcon} from '../../graphics/pixel-art.jsx';

export default function QuestionnaireScreen({step, choice, setChoice, sound, levels, themes, questions, flowers, collect, save, update}) {
  return <>
    <div className="question-heading">
      <span className="tiny-label">{themes[step]}</span>
      <span className="question-count">{step + 1} / {questions.length}</span>
    </div>
    <div className="heart-progress">
      {questions.map((_, index) => <Icon key={index} name="heart" size={17} className={index <= step ? 'lit' : ''}/>)}
    </div>
    <h2 className="reflection-question" key={step}>{questions[step]}</h2>
    <p className="selection-hint">Điều nào gần với bạn nhất hôm nay?</p>
    <div className="answer-choices" role="radiogroup" aria-label="Mức độ giống bạn">
      {levels.map((label, index) => <label className={`answer-option ${choice === index ? 'chosen' : ''}`} key={index}>
        <input type="radio" name="answer" checked={choice === index} onChange={() => {setChoice(index); sound()}}/>
        <span className="level-number">{index + 1}</span><span>{label}</span><Icon name="heart" size={14}/>
      </label>)}
    </div>
    <div className={`flower-reveal ${choice !== null ? 'revealed' : ''}`} aria-live="polite">
      {choice !== null
        ? <><FlowerIcon id={step * levels.length + choice}/><div><small>BÔNG HOA ĐÃ TÌM THẤY BẠN</small><strong>{flowers[step * levels.length + choice].name}</strong><p>{flowers[step * levels.length + choice].meaning}</p></div></>
        : <><Icon name="star"/><p>Một bông hoa đang chờ hé nở…</p></>}
    </div>
    <Btn primary className="wide" icon="flower" disabled={choice === null} onClick={collect}>
      {step === questions.length - 1 ? 'Nhận hoa & cùng cắm bình' : 'Nhận bông hoa này'}
    </Btn>
    {step > 0 && <button className="text-button" onClick={() => {
      const last = save.answers.at(-1);
      update({answers: save.answers.slice(0, -1)});
      setChoice(last);
      sound();
    }}>← Quay lại câu trước</button>}
  </>;
}
