import React from 'react';
import Btn from '../../components/common/Btn.jsx';
import {Icon, FlowerIcon} from '../../graphics/pixel-art.jsx';

export default function QuestionnaireScreen({
  step,
  question,
  questionCount,
  groupTitle,
  selectedValue,
  answers,
  levels,
  referencePeriodLabel,
  selectedFlower,
  busy,
  error,
  onSelect,
  onNext,
  onPrevious,
}) {
  return <>
    <div className="question-heading">
      <span className="tiny-label">{groupTitle}</span>
      <strong className="question-count">Câu hỏi {step + 1}/{questionCount}</strong>
    </div>
    <div className="heart-progress" role="img" aria-label={`Đã trả lời ${answers.filter(value => value !== null).length} trên ${questionCount} câu`}>
      {answers.map((value, index) =>
        <span key={index} className={value !== null ? 'lit' : 'unanswered'} aria-hidden="true">
          <Icon name="heart" size={17}/>
          {value !== null ? <span className="heart-mark">✓</span> : null}
        </span>)}
    </div>
    <p className="reference-period">{referencePeriodLabel}</p>
    <h2 className="reflection-question" key={question.id}>{question.text.normalize('NFC')}</h2>
    <div className="answer-choices" role="radiogroup" aria-label={`Câu hỏi ${step + 1}, tần suất trong hai tuần gần đây`}>
      {levels.map(level => <label className={`answer-option ${selectedValue === level.value ? 'chosen' : ''}`} key={level.value}>
        <input
          type="radio"
          name={question.id}
          checked={selectedValue === level.value}
          onChange={() => onSelect(question.id, level.value)}
          disabled={busy}
        />
        <span>{level.label.normalize('NFC')}</span>
        <span className="answer-marker" aria-hidden="true">{selectedValue === level.value ? '✓' : ''}</span>
      </label>)}
    </div>
    {selectedFlower && <div className="flower-reveal revealed" aria-live="polite">
      <FlowerIcon key={selectedFlower.id} flowerId={selectedFlower.id} name={selectedFlower.vietnameseName}/>
      <div><strong>{selectedFlower.vietnameseName}</strong><p>{selectedFlower.symbolicTheme}</p></div>
    </div>}
    {error && <div className="questionnaire-error" role="alert">
      <p>{error}</p>
      <Btn onClick={onNext} disabled={busy || selectedValue === null}>Thử gửi lại câu trả lời</Btn>
    </div>}
    {busy && <p className="request-status" role="status">Đang xếp những bông hoa và viết lá thư cho bạn…</p>}
    <div className="question-navigation">
      <Btn onClick={onPrevious} disabled={step === 0 || busy}>← Câu trước</Btn>
      <Btn primary disabled={selectedValue === null || busy} onClick={onNext}>
        {busy ? 'Đang chuẩn bị…' : step === questionCount - 1 ? 'Hoàn thành & nhận bó hoa' : 'Câu tiếp theo →'}
      </Btn>
    </div>
  </>;
}
