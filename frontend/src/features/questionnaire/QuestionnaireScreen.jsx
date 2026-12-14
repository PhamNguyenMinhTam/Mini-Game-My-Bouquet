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
  onRestart,
  onPostpone,
}) {
  return <>
    <div className="question-heading">
      <span className="tiny-label">{groupTitle}</span>
      <span className="question-count">Câu hỏi {step + 1}/{questionCount}</span>
    </div>
    <div className="heart-progress" role="img" aria-label={`Đã trả lời ${answers.filter(value => value !== null).length} trên ${questionCount} câu`}>
      {answers.map((value, index) =>
        <Icon key={index} name="heart" size={14} className={value !== null ? 'lit' : ''}/>)}
    </div>
    <p className="reference-period">{referencePeriodLabel}</p>
    <h2 className="reflection-question" key={question.id}>{question.text}</h2>
    <p className="selection-hint">Chọn tần suất gần với trải nghiệm của bạn.</p>
    <div className="answer-choices" role="radiogroup" aria-label={`Câu hỏi ${step + 1}, tần suất trong hai tuần gần đây`}>
      {levels.map(level => <label className={`answer-option ${selectedValue === level.value ? 'chosen' : ''}`} key={level.value}>
        <input
          type="radio"
          name={question.id}
          checked={selectedValue === level.value}
          onChange={() => onSelect(question.id, level.value)}
          disabled={busy}
        />
        <span className="level-number">{level.value}</span>
        <span>{level.label}</span>
        <Icon name="heart" size={14}/>
      </label>)}
    </div>
    <div className={`flower-reveal ${selectedFlower ? 'revealed' : ''}`} aria-live="polite">
      {selectedFlower
        ? <><FlowerIcon id={selectedFlower.index} generic name={selectedFlower.vietnameseName}/><div><small>GỢI Ý HOA CHO LỰA CHỌN NÀY</small><strong>{selectedFlower.vietnameseName}</strong><p>Hình minh họa tạm thời · {selectedFlower.symbolicTheme}</p></div></>
        : <><Icon name="star"/><p>Một bông hoa đang chờ hé nở…</p></>}
    </div>
    {error && <div className="questionnaire-error" role="alert">
      <p>{error}</p>
      <Btn onClick={onNext} disabled={busy || selectedValue === null}>Thử gửi lại câu trả lời</Btn>
    </div>}
    {busy && <p className="request-status" role="status">Đang xếp những bông hoa và viết lá thư cho bạn…</p>}
    <div className="question-navigation">
      {step > 0 && <Btn onClick={onPrevious} disabled={busy}>← Câu trước</Btn>}
      <Btn primary className={step > 0 ? '' : 'wide'} disabled={selectedValue === null || busy} onClick={onNext}>
        {busy ? 'Đang chuẩn bị…' : step === questionCount - 1 ? 'Hoàn thành & nhận bó hoa' : 'Câu tiếp theo →'}
      </Btn>
    </div>
    <button className="text-button" onClick={onRestart} disabled={busy}>Bắt đầu lại bộ câu hỏi</button>
    <button className="text-button" onClick={onPostpone} disabled={busy}>Để câu hỏi lại sau</button>
  </>;
}
