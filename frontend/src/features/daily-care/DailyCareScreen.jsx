import React, {useEffect, useRef} from 'react';
import Btn from '../../components/common/Btn.jsx';
import {CareTool} from '../../graphics/scene/CareScene.jsx';
import {careActivities, nextCareActivity} from './dailyCareModel.js';

export default function DailyCareScreen({completed, active, result, theme, onAnswer, onContinue, onLeave}) {
  const activity = result ?? nextCareActivity(completed);
  const finished = completed.length === careActivities.length;
  const heading = useRef(null);
  const currentId = activity?.id;
  useEffect(() => { heading.current?.focus({preventScroll: true}); }, [currentId]);

  const canContinue = !active && (Boolean(result) || finished);
  const continueButton = canContinue &&
    <Btn primary className="wide" onClick={onContinue}>{finished ? 'Về góc nhỏ' : 'Câu tiếp theo'}</Btn>;

  return <>
    <p className="care-progress" role="status">Chăm hoa hôm nay: {completed.length}/{careActivities.length}</p>
    {activity ? <section className="care-question" aria-labelledby="care-question-title">
      <div className="care-question-action">
        <svg viewBox="-21 -14 42 28" aria-hidden="true" shapeRendering="crispEdges"><CareTool id={activity.id} mode={theme}/></svg>
        <span>{activity.label}</span>
      </div>
      <h2 id="care-question-title" tabIndex={-1} ref={heading}>{activity.question}</h2>
      {!result && <div className="care-answers" role="group" aria-labelledby="care-question-title">
        <button className="pixel-raised palette-green" type="button" onClick={() => onAnswer(activity.id, true)}>Có</button>
        <button className="pixel-raised palette-journal" type="button" onClick={() => onAnswer(activity.id, false)}>Không</button>
      </div>}
      {result && <p className="care-action-status" role="status">{active ? 'Đang chăm hoa…' : activity.message}</p>}
    </section> : <p>Hoa đã được chăm sóc hôm nay.</p>}
    {continueButton}
    {!finished && <button className="text-button" type="button" onClick={onLeave}>Để mình quay lại sau</button>}
  </>;
}
