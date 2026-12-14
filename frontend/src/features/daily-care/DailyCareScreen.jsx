import React, {useState} from 'react';
import Btn from '../../components/common/Btn.jsx';
import {CareTool} from '../../graphics/scene/CareScene.jsx';
import {careActivities, dailyQuestions} from './dailyCareModel.js';

export default function DailyCareScreen({day, completed, active, theme, reflection, onCare, onAnswer, go}) {
  const [reflect, setReflect] = useState(false);
  return <>
    <div className="care-cards care-activities">
      {careActivities.map(({id, label}) => {
        const done = completed.includes(id);
        const running = active?.id === id;
        return <button type="button" className={`care-card pixel-raised care-action care-action-${id}`}
          key={id} disabled={done || Boolean(active)} onClick={() => onCare(id)} aria-busy={running}>
          <svg viewBox="-21 -14 42 28" aria-hidden="true" shapeRendering="crispEdges"><CareTool id={id} mode={theme}/></svg>
          <span><strong>{label}</strong>{done && <small>Đã xong</small>}{running && <small>Đang chăm…</small>}</span>
        </button>;
      })}
    </div>
    <p className="care-progress" role="status">{completed.length}/{careActivities.length} hoạt động hôm nay</p>
    <section className="daily-reflection">
      <Btn onClick={() => setReflect(value => !value)} aria-expanded={reflect}>
        {reflect ? 'Thu gọn phần tự suy ngẫm' : 'Tự suy ngẫm hôm nay (tùy chọn)'}
      </Btn>
      {reflect && <>
        <div className="care-cards">
          {dailyQuestions(day).map(question => {
            const answer = reflection[question.id];
            const feedback = question.levels.find(level => level.value === answer);
            return <section className="care-card" key={question.id} aria-labelledby={`care-${question.id}`}>
              <h3 id={`care-${question.id}`}>{question.question}</h3>
              <div className="yes-no" role="group" aria-labelledby={`care-${question.id}`}>
                {question.scaleLevels.map(level => <button type="button" key={level.value}
                  aria-pressed={answer === level.value} className={answer === level.value ? 'chosen' : ''}
                  onClick={() => onAnswer(question.id, level.value)}>{level.label}</button>)}
              </div>
              {feedback && <div className="care-response" role="status">
                <p>{feedback.neutralInterpretation}</p><p>{feedback.supportiveResponse}</p>
              </div>}
            </section>;
          })}
        </div>
        <button className="text-button" type="button" onClick={() => setReflect(false)}>Bỏ qua phần tự suy ngẫm</button>
      </>}
    </section>
    <Btn primary className="wide" icon="home" disabled={Boolean(active)} onClick={() => go('home')}>Về góc nhỏ</Btn>
  </>;
}
