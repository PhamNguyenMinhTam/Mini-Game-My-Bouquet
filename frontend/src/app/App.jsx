import React, {useCallback, useEffect, useRef, useState} from 'react';
import HomeScreen from '../features/home/HomeScreen.jsx';
import GameNavigation from '../features/home/GameNavigation.jsx';
import {TitleIcon} from '../features/home/TitleIcon.jsx';
import {sceneVariables} from '../config/homeThemes.js';
import LetterExperience from '../features/letter/LetterExperience.jsx';
import useLegacyLetter from '../features/letter/useLegacyLetter.js';
import './gameplay.css';
import {useGameAudio} from '../audio/useGameAudio.js';
import FlowerJournal from '../features/flowers/FlowerJournal.jsx';
import NotificationPanel from '../features/notifications/NotificationPanel.jsx';
import {bouquetEvents, dailyCareEvents, markNotificationsRead, recordNotifications, visibleNotifications} from '../features/notifications/notifications.js';
import './step043.css';
import legacyFlowers from '../features/flowers/flowers.json' with {type: 'json'};
import {flowerIndex, flowerById, v2Flowers} from '../features/flowers/flowerCatalog.js';
import {questions, levels, responseScale, narrativeGroups} from '../features/questionnaire/questionnaireData.js';
import {arrangementDefaults} from '../features/bouquet/utils/arrangement.js';
import {ARRANGEMENT_VERSION, clampFlowerPosition, defaultArrangement} from '../graphics/bouquet/arrangementEngine.js';
import FlowerDetails from '../features/flowers/FlowerDetails.jsx';
import {resolveFlower} from '../../../knowledge-base/utils/resolveKnowledgeBase.js';
import {vaseColors, wallColors, shapeNames, decorNames, patternNames, windowNames, itemNames, curtainStyles, curtainColors, curtainPatterns} from '../config/customization.js';
import {readSave, writeSave, deleteSavedData, hasPersistableData} from '../storage/gameStorage.js';
import {createDefaultSave} from '../storage/saveSchema.js';
import {composeBouquet} from '../services/letterService.js';
import {localDay} from '../utils/localDate.js';
import {Icon, Room, FlowerIcon} from '../graphics/pixel-art.jsx';
import Btn from '../components/common/Btn.jsx';
import CloseButton from '../components/common/CloseButton.jsx';
import SectionHeading from '../components/common/SectionHeading.jsx';
import Choices from '../features/customization/Choices.jsx';
import QuestionnaireScreen from '../features/questionnaire/QuestionnaireScreen.jsx';
import DailyCareScreen from '../features/daily-care/DailyCareScreen.jsx';
import {careActivities, finishCare, flowerCondition, normalizeFlowerCare, normalizeReflections} from '../features/daily-care/dailyCareModel.js';
import './daily-care.css';

const questionById = new Map(questions.map(question => [question.id, question]));
const groupById = new Map(narrativeGroups.map(group => [group.id, group]));
const legacyFlowerName = index => legacyFlowers[index]?.name ?? 'Hoa phiên bản cũ';
const legacyFlowersMigrationNotice = 'My Bouquet vừa có thêm những bông hoa và lời nhắn mới. Bạn có thể tạo một bình hoa mới từ bộ câu hỏi đã được mở rộng nhé.';

export default function App() {
  const [save, setSave] = useState(readSave);
  const [screen, setScreen] = useState(() => {
    if (save.questionnaire.status === 'in_progress') return 'reflect';
    if (save.activeBouquet.letter && !save.hasVase) return 'arrange';
    return save.complete ? 'home' : 'intro';
  });
  const [editTab, setEditTab] = useState('vase');
  const [selected, setSelected] = useState(0);
  const [newFlowers, setNewFlowers] = useState([]);
  const [compositionStatus, setCompositionStatus] = useState('idle');
  const [compositionError, setCompositionError] = useState('');
  const [fx, setFx] = useState('');
  const [toast, setToast] = useState('');
  const [storageError, setStorageError] = useState(false);
  const journal = useRef(null);
  const [inspectedSlot, setInspectedSlot] = useState(null);
  const [burst, setBurst] = useState(null);
  const [day, setDay] = useState(localDay);
  const care = save.dailyCare.day === day ? save.dailyCare.completed : [];
  const caredToday = care.length === careActivities.length;
  const [activeCare, setActiveCare] = useState(null);
  const careRun = useRef(null);
  const music = useGameAudio(save.sound);
  const burstTimer = useRef(null);
  const fxTimer = useRef(null);
  const questionNavigationAt = useRef(-Infinity);
  const toastTimer = useRef(null);
  const heading = useRef(null);
  const initial = useRef(true);
  const submission = useRef(null);
  const preferenceChanged = useRef(false);

  const update = patch => setSave(current => ({...current, ...patch}));
  const readNotifications = useCallback(presented => setSave(current => ({
    ...current, notifications: markNotificationsRead(current.notifications, presented),
  })), []);
  const currentQuestion = questions[save.questionnaire.currentQuestionIndex];
  const selectedValue = currentQuestion ? save.questionnaire.answers[currentQuestion.id] : null;
  const answerVector = questions.map(question => save.questionnaire.answers[question.id]);
  const answersComplete = answerVector.every(value => value !== null);
  const v2BouquetActive = save.activeBouquet.flowerIds.length === questions.length;
  const displayedV2Flowers = v2BouquetActive ? save.activeBouquet.flowerIds : [];
  const displayedIndexes = displayedV2Flowers.length ? [] : save.legacyBouquet.flowerIds;
  const displayedPositions = displayedV2Flowers.length
    ? save.positions
    : save.legacyBouquet.positions;
  const hasBouquet = v2BouquetActive || save.legacyBouquet.complete;
  const condition = flowerCondition(save.flowerCare, day, displayedV2Flowers.length || displayedIndexes.length);
  const firstBouquetSetup = v2BouquetActive && !save.hasVase;
  const compositionBusy = compositionStatus === 'loading';
  const step = save.questionnaire.currentQuestionIndex;
  const legacyLetter = useLegacyLetter(!v2BouquetActive && save.legacyBouquet.complete ? save.legacyBouquet.answers : null, screen === 'letter');


  useEffect(() => {
    const interval = setInterval(() => setDay(localDay()), 30000);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    if (!hasBouquet) return;
    setSave(current => {
      const completed = current.dailyCare.day === day ? current.dailyCare.completed : [];
      const notifications = recordNotifications(current.notifications, dailyCareEvents(day, completed));
      const flowerCare = current.flowerCare.startedOn ? current.flowerCare :
        {...current.flowerCare, startedOn: current.dailyCare.day || day};
      return notifications === current.notifications && flowerCare === current.flowerCare ? current :
        {...current, notifications, flowerCare};
    });
  }, [day, hasBouquet]);
  useEffect(() => {
    if (!activeCare) return;
    const {id, duration, cues, day: actionDay, mode} = activeCare;
    const timers = cues.map(([at, cue]) => setTimeout(() => music.play(cue), at));
    timers.push(setTimeout(() => {
      if (careRun.current !== activeCare) return;
      setSave(current => {
        const next = finishCare(current, actionDay, id, mode);
        return next === current ? current : {...next,
          notifications: recordNotifications(next.notifications, dailyCareEvents(actionDay, next.dailyCare.completed))};
      });
      careRun.current = null;
      setActiveCare(null);
    }, duration));
    return () => timers.forEach(clearTimeout);
  }, [activeCare, music.play]);
  useEffect(() => {
    if (!preferenceChanged.current && !hasPersistableData(save)) {
      setStorageError(false);
      return;
    }
    setStorageError(!writeSave(save));
  }, [save]);
  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    heading.current?.focus({preventScroll: true});
  }, [screen]);
  useEffect(() => () => {
    clearTimeout(burstTimer.current);
    clearTimeout(fxTimer.current);
    clearTimeout(toastTimer.current);
    submission.current?.abort();
  }, []);
  function sound(kind = 'tap', force = false) {
    music.play(kind, force);
  }

  function toggleSound() {
    preferenceChanged.current = true;
    if (!save.sound) sound('bloom', true);
    else sound();
    setSave(current => ({...current, sound: !current.sound}));
  }

  function toggleTheme() {
    sound();
    preferenceChanged.current = true;
    setSave(current => ({...current, theme: current.theme === 'night' ? 'day' : 'night'}));
  }

  function effect(type) {
    setFx(type);
    clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setFx(''), 1800);
  }

  function notify(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }

  function deletePersonalData() {
    if (!window.confirm('Xóa câu trả lời, bó hoa, thư và tiến trình My Bouquet đã lưu trên trình duyệt này? Không thể khôi phục sau khi xóa.')) return false;
    if (!deleteSavedData()) {
      notify('Chưa thể xóa toàn bộ dữ liệu đã lưu. Hãy thử lại hoặc kiểm tra quyền lưu trữ của trình duyệt.');
      return false;
    }
    submission.current?.abort();
    submission.current = null;
    preferenceChanged.current = false;
    setSave(createDefaultSave());
    careRun.current = null;
    setActiveCare(null);
    setNewFlowers([]);
    setCompositionStatus('idle');
    setCompositionError('');
    setScreen('intro');
    setStorageError(false);
    notify('Dữ liệu My Bouquet đã lưu trên trình duyệt này đã được xóa.');
    return true;
  }

  function go(next) {
    if (careRun.current && next !== screen) return;
    sound();
    setScreen(next);
    setInspectedSlot(null);
  }

  function initializeQuestionnaire() {
    submission.current?.abort();
    submission.current = null;
    questionNavigationAt.current = -Infinity;
    setInspectedSlot(null);
    setCompositionStatus('idle');
    setCompositionError('');
    setSelected(0);
    setNewFlowers([]);
    setSave(current => ({
      ...current,
      questionnaire: {
        currentQuestionIndex: 0,
        answers: Object.fromEntries(questions.map(question => [question.id, null])),
        status: 'in_progress',
      },
    }));
    setScreen('reflect');
  }

  function continueQuestionnaire() {
    setScreen('reflect');
  }

  function startNewBouquet() {
    if (hasBouquet && !window.confirm('Bó hoa hiện tại sẽ được giữ nguyên cho tới khi bó mới hoàn tất. Bạn muốn bắt đầu một bộ câu hỏi mới không?')) return;
    initializeQuestionnaire();
  }

  function restartQuestionnaire() {
    const hasProgress = questions.some(question => save.questionnaire.answers[question.id] !== null);
    if (hasProgress && !window.confirm('Bắt đầu lại sẽ xóa phần trả lời chưa hoàn thành. Bạn muốn tiếp tục không?')) return;
    initializeQuestionnaire();
  }

  function postponeQuestionnaire() {
    setScreen(hasBouquet ? 'home' : 'intro');
  }

  function selectAnswer(questionId, value) {
    if (compositionBusy || !questionById.has(questionId) ||
        !levels.some(level => level.value === value)) return;
    setSave(current => ({
      ...current,
      questionnaire: {
        ...current.questionnaire,
        answers: {...current.questionnaire.answers, [questionId]: value},
        status: 'in_progress',
      },
    }));
    setCompositionError('');
    sound();
  }

  function changeQuestion(index) {
    if (!Number.isInteger(index) || index < 0 || index >= questions.length || compositionBusy) return;
    const now = performance.now();
    if (now - questionNavigationAt.current < 220) return;
    questionNavigationAt.current = now;
    setInspectedSlot(null);
    setSave(current => ({
      ...current,
      questionnaire: {...current.questionnaire, currentQuestionIndex: index},
    }));
  }

  async function completeQuestionnaire() {
    if (submission.current || !answersComplete || answerVector.some(value => value === null)) return;
    const controller = new AbortController();
    submission.current = controller;
    setCompositionStatus('loading');
    setCompositionError('');
    try {
      const result = await composeBouquet(answerVector, controller.signal);
      if (submission.current !== controller) return;
      if (!Array.isArray(result?.flowers) || result.flowers.length !== questions.length ||
          !Array.isArray(result.letter?.paragraphs) || result.letter.paragraphs.length !== narrativeGroups.length ||
          typeof result.letter.fullText !== 'string') {
        throw new Error('Lá thư nhận được chưa đầy đủ. Câu trả lời của bạn vẫn được giữ lại.');
      }
      const flowerIds = result.flowers.map(flower => flower.flowerId);
      flowerIds.forEach(flowerIndex);
      const positions = defaultArrangement(flowerIds, result.bouquetKey);
      if (positions.length !== questions.length) throw new Error('Bó hoa chưa đầy đủ. Bạn thử lại nhé.');
      setNewFlowers(flowerIds.filter(id => !save.flowerJournal.unlockedFlowerIds.includes(id)));
      const instanceId = globalThis.crypto.randomUUID?.() ?? Array.from(
        globalThis.crypto.getRandomValues(new Uint32Array(4)), value => value.toString(16).padStart(8, '0'),
      ).join('');
      const eventDay = localDay();
      const activeBouquet = {
        instanceId,
        bouquetId: result.bouquetId,
        combinationKey: result.combinationKey,
        bouquetKey: result.bouquetKey,
        knowledgeBaseVersion: result.knowledgeBaseVersion,
        compositionVersion: result.compositionVersion,
        answers: answerVector.slice(),
        flowerIds,
        arrangementVersion: ARRANGEMENT_VERSION,
        positions,
        letter: result,
      };
      setSave(current => ({
        ...current,
        questionnaire: {...current.questionnaire, status: 'completed'},
        activeBouquet,
        flowerCare: normalizeFlowerCare({startedOn: eventDay}),
        notifications: recordNotifications(current.notifications, bouquetEvents(instanceId, eventDay, flowerIds.length,
          flowerIds.filter(id => !current.flowerJournal.unlockedFlowerIds.includes(id)).length)),
        positions: activeBouquet.positions.map(position => ({...position})),
        complete: true,
        flowerJournal: {
          ...current.flowerJournal,
          unlockedFlowerIds: [...new Set([...current.flowerJournal.unlockedFlowerIds, ...flowerIds])],
        },
      }));
      setCompositionStatus('success');
      setScreen('arrange');
      sound('bloom');
      effect('sparkle');
    } catch (error) {
      if (error.name !== 'AbortError' && submission.current === controller) {
        setCompositionStatus('error');
        setCompositionError(error.message || 'Góc hoa của bạn vẫn ở đây. Lá thư chưa thể được gửi đến ngay lúc này, bạn thử lại một chút nhé.');
      }
    } finally {
      if (submission.current === controller) submission.current = null;
    }
  }

  function nextQuestion() {
    if (selectedValue === null || selectedValue === undefined || compositionBusy) return;
    if (step === questions.length - 1) {
      if (answersComplete) {
        completeQuestionnaire();
      } else {
        changeQuestion(answerVector.indexOf(null));
      }
      return;
    }
    changeQuestion(step + 1);
  }

  function openBook() {
    journal.current.showModal();
  }

  function openNotificationAction(item) {
    if (compositionBusy) return false;
    const action = item.relatedAction;
    const currentBouquet = item.id === `${save.activeBouquet.instanceId}:${item.type}`;
    if (action === 'journal') openBook();
    else if (action === 'care' && hasBouquet && item.localDate === day) openCare();
    else if (action === 'home' && currentBouquet && save.hasVase) go('home');
    else if (action === 'letter' && currentBouquet && save.hasVase) go('letter');
    else return false;
    return true;
  }

  function openDecoration() {
    setEditTab('vase');
    go('custom');
  }

  function arrangeDone() {
    if (save.hasVase) {
      go('letter');
    } else {
      setEditTab('vase');
      go('custom');
    }
  }

  function finishCustom() {
    update({hasVase: true});
    if (!firstBouquetSetup) {
      notify('Góc hoa đã được lưu lại rồi.');
      go('home');
    } else {
      go('letter');
    }
  }

  function customize(key, value) {
    setSave(current => ({...current, custom: {...current.custom, [key]: value}}));
    sound();
  }

  function moveFlower(index, position) {
    setSave(current => {
      const clamped = clampFlowerPosition(current.activeBouquet.flowerIds[index], position);
      if (!clamped) return current;
      const positions = current.positions.map((item, currentIndex) =>
        currentIndex === index ? {...item, ...clamped} : item);
      return {...current, positions, activeBouquet: {...current.activeBouquet, arrangementVersion: ARRANGEMENT_VERSION, positions}};
    });
  }

  function nudge(dx, dy) {
    const position = save.positions[selected];
    if (!position) return;
    moveFlower(selected, {
      x: position.x + dx,
      y: position.y + dy,
    });
    sound();
  }

  function openCare() {
    go('care');
  }

  function startCare(id) {
    const today = localDay();
    if (careRun.current || (save.dailyCare.day === today && save.dailyCare.completed.includes(id))) return;
    const activity = careActivities.find(item => item.id === id);
    if (!activity) return;
    setDay(today);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = {...activity, day: today, mode: save.theme, duration: reduced ? 350 : activity.duration,
      cues: reduced ? activity.cues.slice(0, 1).map(([, cue]) => [0, cue]) : activity.cues};
    careRun.current = run;
    setActiveCare(run);
  }

  function reflectAnswer(questionId, value) {
    setSave(current => ({...current, reflections: normalizeReflections({
      ...current.reflections, [day]: {...current.reflections[day], [questionId]: value},
    })}));
  }

  const titles = {
    home: 'Mừng bạn trở về',
    reflect: 'Lắng nghe mình một chút',
    arrange: 'Cắm hoa theo cách của bạn',
    custom: 'Trang trí góc hoa',
    letter: 'Một lá thư gửi riêng bạn',
    care: 'Chăm hoa, chăm mình',
  };
  const feedback = <>
    {toast && <div className="toast" role="status"><Icon name="heart"/>{toast}</div>}
    {storageError && <div className="storage-warning" role="status">Trình duyệt chưa lưu được tiến trình. Bạn vẫn có thể chơi trong phiên này.</div>}
  </>;

  const navigation = {
    theme: save.theme, soundEnabled: save.sound, onSoundToggle: toggleSound,
    onThemeToggle: toggleTheme, onDeleteData: deletePersonalData, playTap: sound,
  };
  const previewFlowers = screen === 'reflect'
    ? questions.map(({id}, index) => answerVector[index] === null ? null : resolveFlower(id, answerVector[index]))
    : null;
  const inspectedFlower = inspectedSlot === null ? null : previewFlowers
    ? previewFlowers[inspectedSlot]
    : flowerById(displayedV2Flowers[inspectedSlot]);
  const inspectedLegacy = inspectedSlot !== null && !previewFlowers ? displayedIndexes[inspectedSlot] : undefined;
  const letterNetwork = v2BouquetActive ? {status: 'ready', data: save.activeBouquet.letter} : legacyLetter.network;
  const secondaryActions = [
    ...(screen === 'reflect' ? [
      {label: 'Để câu hỏi lại sau', run: postponeQuestionnaire, disabled: compositionBusy},
      {label: 'Bắt đầu lại bộ câu hỏi', run: restartQuestionnaire, disabled: compositionBusy},
    ] : []),
    ...(hasBouquet && screen !== 'home' ? [{label: 'Về góc hoa', run: () => go('home'), disabled: compositionBusy}] : []),
  ];

  if (screen === 'intro') {
    const inProgress = save.questionnaire.status === 'in_progress';
    return <>
      <HomeScreen {...navigation} canContinue={inProgress || hasBouquet}
        headingRef={heading} migrationNotice={save.legacyQuestionnaire.status === 'in_progress' ? legacyFlowersMigrationNotice : ''}
        onStart={() => {
          sound();
          if (inProgress) continueQuestionnaire();
          else if (hasBouquet) go(v2BouquetActive && !save.hasVase ? 'arrange' : 'home');
          else startNewBouquet();
        }}
      />
      {feedback}
    </>;
  }

  return <div className="title-screen gameplay-screen" data-theme={save.theme} style={sceneVariables[save.theme]} onPointerOver={event => {
    const button = event.target.closest('button:not(:disabled)');
    if (event.pointerType === 'mouse' && button && !button.contains(event.relatedTarget)) music.play('hover');
  }} onClickCapture={event => {
    const button = event.target.closest('button:not(:disabled)');
    if (!button || button.classList.contains('letter-envelope')) return;
    music.wake();
    music.play('tap');
    const rect = button.getBoundingClientRect();
    setBurst({
      x: event.detail ? event.clientX : rect.left + rect.width / 2,
      y: event.detail ? event.clientY : rect.top + rect.height / 2,
      id: performance.now(),
    });
    clearTimeout(burstTimer.current);
    burstTimer.current = setTimeout(() => setBurst(null), 650);
  }}>
    <GameNavigation {...navigation} actions={secondaryActions} gameplay={{
      openJournal: openBook,
      collectionCount: `${save.flowerJournal.unlockedFlowerIds.length}/${v2Flowers.length}`,
      notifications: <NotificationPanel items={visibleNotifications(save.notifications, day)} onRead={readNotifications}
        onAction={openNotificationAction}/>,
    }}/>
    <FlowerJournal ref={journal} journal={save.flowerJournal}/>
    <main className={`gameplay-main screen-${screen}`}>
      <div className="play-layout">
        <section className="room-panel" aria-label="Góc hoa của bạn">
          <Room
              flowerIndexes={displayedIndexes}
              canonicalIds={displayedV2Flowers}
              bouquetKey={save.activeBouquet.bouquetKey}
              custom={save.custom}
              positions={displayedPositions.length ? displayedPositions : arrangementDefaults}
              showVase={v2BouquetActive || save.hasVase || ['custom', 'letter', 'home', 'care'].includes(screen)}
              editable={screen === 'arrange' && displayedV2Flowers.length === questions.length}
              selected={selected}
              onSelect={setSelected}
              onMove={moveFlower}
              fx={fx}
              care={activeCare}
              condition={{...condition, target: care.includes('pruning') && !condition.pruned ? -1 : condition.target}}
              onBouquetTap={() => {effect('sparkle'); sound('bloom');}}
            />
          <div className="room-collection">
            <div className="collection-toolbar">
              <span>Bộ hoa của bạn</span>
            </div>
            <div className="flower-tray" aria-label="Mười vị trí hoa trong bó">
              {Array.from({length: questions.length}, (_, index) => {
                const flowerIndexValue = previewFlowers ? undefined : displayedIndexes[index];
                const v2Flower = previewFlowers ? previewFlowers[index] : flowerById(displayedV2Flowers[index]);
                const hasFlower = Boolean(v2Flower) || flowerIndexValue !== undefined;
                const name = v2Flower?.vietnameseName ?? (flowerIndexValue !== undefined ? legacyFlowerName(flowerIndexValue) : null);
                return <button disabled={!hasFlower} className={`tray-cell ${hasFlower ? 'has-flower' : ''} ${(screen === 'arrange' ? selected === index : inspectedSlot === index) ? 'selected' : ''}`} key={v2Flower?.id ?? index} onClick={() => {
                  if (screen === 'arrange') setSelected(index);
                  else setInspectedSlot(index);
                  sound();
                }} aria-label={name ? `Chọn ${name}` : `Chỗ hoa ${index + 1}`} aria-pressed={hasFlower ? (screen === 'arrange' ? selected === index : inspectedSlot === index) : undefined}>
                  {hasFlower ? <FlowerIcon id={flowerIndexValue} flowerId={v2Flower?.id} stem={false} name={name}/> : <span className="empty-slot">?</span>}
                  <small>{name ?? `Hoa ${index + 1}`}</small>
                </button>;
              })}
            </div>
            {screen !== 'arrange' && (inspectedFlower || inspectedLegacy !== undefined) && <section className="flower-detail slot-detail" aria-live="polite">
              {inspectedFlower ? <FlowerDetails flower={inspectedFlower}/> :
                <><FlowerIcon id={inspectedLegacy}/><strong>{legacyFlowerName(inspectedLegacy)}</strong></>}
              <CloseButton className="close-detail" onClick={() => setInspectedSlot(null)} aria-label="Đóng chi tiết hoa"/>
            </section>}
          </div>
        </section>
        <section className="interaction-panel">
          <h1 className={screen === 'reflect' ? 'game-sr-only' : 'panel-title'} ref={heading} tabIndex={-1}>{titles[screen]}</h1>
          {screen === 'reflect' && currentQuestion && <QuestionnaireScreen
            step={step}
            question={currentQuestion}
            questionCount={questions.length}
            groupTitle={groupById.get(currentQuestion.narrativeGroup).title}
            selectedValue={selectedValue}
            answers={answerVector}
            levels={levels}
            referencePeriodLabel={responseScale.displayInstruction}
            selectedFlower={previewFlowers?.[step]}
            busy={compositionBusy}
            error={compositionError}
            onSelect={selectAnswer}
            onNext={nextQuestion}
            onPrevious={() => changeQuestion(step - 1)}
          />}
          {screen === 'arrange' && <><SectionHeading label="TEN FEELINGS, ONE BOUQUET">Mười bông hoa đã ở đây.</SectionHeading>
            <p>Kéo hoa hoặc chọn hoa rồi dùng phím mũi tên để sắp xếp.</p>
            {newFlowers.length > 0 && <div className="unlock-card" role="status">
              <FlowerIcon flowerId={newFlowers[0]} name={flowerById(newFlowers[0]).vietnameseName}/>
              <span>{newFlowers.length} mẫu hoa mới đã vào sổ hoa.</span>
            </div>}
            {displayedV2Flowers[selected] && <div className="selected-flower">
              <FlowerDetails flower={flowerById(displayedV2Flowers[selected])}/>
            </div>}
            <div className="arrange-pad" aria-label="Di chuyển bông hoa đã chọn">
              <button onClick={() => nudge(0, -3)} aria-label="Nâng hoa lên">↑</button>
              <div><button onClick={() => nudge(-3, 0)} aria-label="Dịch hoa sang trái">←</button><span><Icon name="flower"/></span><button onClick={() => nudge(3, 0)} aria-label="Dịch hoa sang phải">→</button></div>
              <button onClick={() => nudge(0, 3)} aria-label="Hạ hoa xuống">↓</button>
            </div>
            <button className="text-button" onClick={() => {
              const positions = defaultArrangement(displayedV2Flowers, save.activeBouquet.bouquetKey);
              update({positions, activeBouquet: {...save.activeBouquet, positions, arrangementVersion: ARRANGEMENT_VERSION}});
              setSelected(0);
              sound();
            }}>Đặt lại bố cục</button>
            <Btn primary className="wide" icon="arrow" onClick={arrangeDone}>{save.hasVase ? 'Bó hoa xong rồi · Nhận thư' : 'Chọn một chiếc bình'}</Btn>
            {save.hasVase && <Btn className="wide" icon="brush" onClick={openDecoration}>Trang trí góc hoa</Btn>}
          </>}
          {screen === 'custom' && <><SectionHeading label="MAKE YOURSELF AT HOME">{editTab === 'vase' ? 'Một ngôi nhà cho hoa.' : editTab === 'curtains' ? 'Rèm cửa' : 'Thêm chút riêng mình.'}</SectionHeading>
            <div className="custom-tabs">
              <button aria-pressed={editTab === 'vase'} className={editTab === 'vase' ? 'active' : ''} onClick={() => {setEditTab('vase'); sound();}}><Icon name="flower"/> Chiếc bình</button>
              <button aria-pressed={editTab === 'curtains'} className={editTab === 'curtains' ? 'active' : ''} onClick={() => {setEditTab('curtains'); sound();}}><Icon name="brush"/> Rèm cửa</button>
              <button aria-pressed={editTab === 'corner'} className={editTab === 'corner' ? 'active' : ''} onClick={() => {setEditTab('corner'); sound();}}><Icon name="home"/> Góc đặt hoa</button>
            </div>
            <div className="custom-scroller">{editTab === 'vase'
              ? <><Choices save={save} customize={customize} label="Dáng bình" field="shape" items={shapeNames} type="vase"/><Choices save={save} customize={customize} label="Màu bình" field="color" items={vaseColors} type="color"/><Choices save={save} customize={customize} label="Trang trí bình" field="decor" items={decorNames}/></>
              : editTab === 'curtains'
                ? <><Choices save={save} customize={customize} label="Kiểu rèm" field="curtainStyle" items={curtainStyles}/><Choices save={save} customize={customize} label="Màu rèm" field="curtainColor" items={curtainColors} type="named-color"/><Choices save={save} customize={customize} label="Họa tiết rèm" field="curtainPattern" items={curtainPatterns} type="pattern"/></>
                : <><Choices save={save} customize={customize} label="Họa tiết tường" field="pattern" items={patternNames} type="pattern"/><Choices save={save} customize={customize} label="Màu tường" field="wall" items={wallColors} type="color"/><Choices save={save} customize={customize} label="Khung cửa sổ" field="window" items={windowNames} type="window"/><Choices save={save} customize={customize} label="Một món đồ nhỏ" field="item" items={itemNames} type="item"/></>}
            </div>
            <Btn primary className="wide" icon={editTab === 'vase' ? 'arrow' : firstBouquetSetup ? 'letter' : 'heart'} onClick={editTab === 'vase' ? () => {setEditTab('corner'); sound();} : finishCustom}>
              {editTab === 'vase' ? 'Tiếp theo · Góc đặt hoa' : firstBouquetSetup ? 'Góc nhỏ xong rồi · Nhận thư' : 'Lưu góc hoa'}
            </Btn>
          </>}
          {screen === 'letter' && <LetterExperience network={letterNetwork} load={legacyLetter.load}
            play={sound} onRead={() => { if (!save.complete || !save.hasVase) update({complete: true, hasVase: true}); }}
            onDone={() => go('home')}/>}
          {screen === 'home' && <><SectionHeading label="YOUR LITTLE SANCTUARY">Hoa vẫn ở đây,<br/>đợi bạn một chút.</SectionHeading>
            {save.legacyBouquet.complete && !v2BouquetActive && <p className="migration-notice" role="note">{legacyFlowersMigrationNotice}</p>}
            <div className="daily-note">
              <Icon name={caredToday ? 'heart' : 'water'} size={27}/>
              <strong>Chăm hoa hôm nay · {care.length}/{careActivities.length}</strong>
            </div>
            <div className="bouquet-actions">
              <button className="pixel-raised palette-yellow" onClick={() => {
                setNewFlowers([]);
                if (v2BouquetActive) go('arrange');
                else openDecoration();
              }}><TitleIcon name="arrange" shaded/> Sắp xếp và trang trí</button>
              <button className="pixel-raised palette-yellow" onClick={() => go('letter')}><TitleIcon name="envelope" shaded/> Đọc lại lá thư</button>
              <button className="pixel-raised palette-pink bouquet-action-wide" onClick={openCare}><TitleIcon name="watering" shaded/> Chăm hoa</button>
              <button className="pixel-raised palette-green bouquet-action-wide" onClick={save.questionnaire.status === 'in_progress' ? continueQuestionnaire : startNewBouquet}>
                <TitleIcon name="bouquet" shaded/> {save.questionnaire.status === 'in_progress' ? 'Tiếp tục câu hỏi' : 'Tạo bó hoa mới'}
              </button>
            </div>
          </>}
          {screen === 'care' && <DailyCareScreen day={day} completed={care} active={activeCare} theme={save.theme}
            reflection={save.reflections[day] ?? {}} onCare={startCare} onAnswer={reflectAnswer} go={go}/>}
        </section>
      </div>
    </main>
    {burst && <div className="click-burst" key={burst.id} style={{left: burst.x, top: burst.y}} aria-hidden="true">
      {Array.from({length: 7}, (_, index) => <i key={index} style={{
        '--dx': `${Math.cos(index * Math.PI * 2 / 7) * 37}px`,
        '--dy': `${Math.sin(index * Math.PI * 2 / 7) * 37}px`,
        '--turn': `${index * 45}deg`,
      }}/>)}
    </div>}
    <div className="garden-motes" aria-hidden="true">{Array.from({length: 9}, (_, index) => <i key={index} style={{left: `${6 + index * 11}%`, animationDelay: `${-index * 1.7}s`, animationDuration: `${12 + index % 4 * 2}s`}}/>)}</div>
    {feedback}
  </div>;
}
