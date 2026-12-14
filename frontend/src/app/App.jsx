import React, {useEffect, useRef, useState} from 'react';
import Cottage from '../graphics/scene/Cottage.jsx';
import {useGameAudio} from '../audio/useGameAudio.js';
import {v2Flowers as flowers} from '../features/flowers/flowerCatalog.js';
import legacyFlowers from '../features/flowers/flowers.json' with {type: 'json'};
import {flowerIndex, flowerById} from '../features/flowers/flowerCatalog.js';
import {questions, levels, responseScale, narrativeGroups} from '../features/questionnaire/questionnaireData.js';
import {arrangementDefaults} from '../features/bouquet/utils/arrangement.js';
import {ARRANGEMENT_VERSION, clampFlowerPosition, defaultArrangement} from '../graphics/bouquet/arrangementEngine.js';
import FlowerDetails from '../features/flowers/FlowerDetails.jsx';
import {resolveFlower} from '../../../knowledge-base/utils/resolveKnowledgeBase.js';
import {vaseColors, wallColors, shapeNames, decorNames, patternNames, windowNames, itemNames} from '../config/customization.js';
import {readSave, writeSave, deleteSavedData, hasPersistableData} from '../storage/gameStorage.js';
import {createDefaultSave} from '../storage/saveSchema.js';
import {composeBouquet, getLegacyLetter} from '../services/letterService.js';
import {localDay} from '../utils/localDate.js';
import {PixelTitle, Icon, Room, FlowerIcon} from '../graphics/pixel-art.jsx';
import Btn from '../components/common/Btn.jsx';
import SectionHeading from '../components/common/SectionHeading.jsx';
import Choices from '../features/customization/Choices.jsx';
import QuestionnaireScreen from '../features/questionnaire/QuestionnaireScreen.jsx';
import DailyCareScreen from '../features/daily-care/DailyCareScreen.jsx';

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
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [letter, setLetter] = useState(null);
  const [letterError, setLetterError] = useState('');
  const [retry, setRetry] = useState(0);
  const [compositionStatus, setCompositionStatus] = useState('idle');
  const [compositionError, setCompositionError] = useState('');
  const [fx, setFx] = useState('');
  const [toast, setToast] = useState('');
  const [storageError, setStorageError] = useState(false);
  const [bookFilter, setBookFilter] = useState('all');
  const [bookFlower, setBookFlower] = useState(null);
  const [returnScreen, setReturnScreen] = useState('home');
  const [care, setCare] = useState(() => save.careDate === localDay() ? save.care : [null, null, null]);
  const [notice, setNotice] = useState(false);
  const [burst, setBurst] = useState(null);
  const [day, setDay] = useState(localDay);
  const music = useGameAudio(save.sound);
  const burstTimer = useRef(null);
  const fxTimer = useRef(null);
  const letterTimer = useRef(null);
  const toastTimer = useRef(null);
  const heading = useRef(null);
  const initial = useRef(true);
  const submission = useRef(null);

  const update = patch => setSave(current => ({...current, ...patch}));
  const currentQuestion = questions[save.questionnaire.currentQuestionIndex];
  const selectedValue = currentQuestion ? save.questionnaire.answers[currentQuestion.id] : null;
  const answerVector = questions.map(question => save.questionnaire.answers[question.id]);
  const answersComplete = answerVector.every(value => value !== null);
  const v2BouquetActive = save.activeBouquet.flowerIds.length === questions.length;
  const displayedV2Flowers = v2BouquetActive ? save.activeBouquet.flowerIds : [];
  const displayedLegacyFlowers = displayedV2Flowers.length ? [] : save.legacyBouquet.flowerIds;
  const displayedIndexes = displayedLegacyFlowers;
  const displayedPositions = displayedV2Flowers.length
    ? save.positions
    : save.legacyBouquet.positions;
  const hasBouquet = v2BouquetActive || save.legacyBouquet.complete;
  const firstBouquetSetup = v2BouquetActive && !save.hasVase;
  const compositionBusy = compositionStatus === 'loading';
  const step = save.questionnaire.currentQuestionIndex;
  const activeStep = screen === 'reflect' ? 0 : screen === 'arrange' ? 1 :
    screen === 'custom' ? (editTab === 'vase' ? 2 : 3) : screen === 'letter' ? 4 : -1;
  const bookList = flowers.filter(flower => {
    if (bookFilter === 'all') return true;
    const unlocked = save.flowerJournal.unlockedFlowerIds.includes(flower.id);
    return bookFilter === 'unlocked' ? unlocked : !unlocked;
  });

  useEffect(() => {
    const interval = setInterval(() => setDay(localDay()), 30000);
    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
    if (!hasPersistableData(save)) {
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
    clearTimeout(letterTimer.current);
    clearTimeout(toastTimer.current);
    submission.current?.abort();
  }, []);
  useEffect(() => {
    if (screen !== 'letter') return undefined;
    const cachedLetter = v2BouquetActive ? save.activeBouquet.letter : null;
    if (cachedLetter) {
      setLetter(cachedLetter);
      setLetterError('');
      return undefined;
    }
    if (!save.legacyBouquet.complete) {
      setLetterError('Chưa có lá thư hoàn chỉnh cho bó hoa này.');
      return undefined;
    }
    const controller = new AbortController();
    setLetter(null);
    setLetterError('');
    getLegacyLetter(save.legacyBouquet.answers, controller.signal)
      .then(value => {
        setLetter(value);
        music.play('arrival');
      })
      .catch(error => {
        if (error.name !== 'AbortError') setLetterError(error.message);
      });
    return () => controller.abort();
  }, [screen, save.activeBouquet, save.legacyBouquet, v2BouquetActive, retry]);

  function sound(kind = 'tap', force = false) {
    music.play(kind, force);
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
    if (!window.confirm('Xóa câu trả lời, bó hoa, thư và tiến trình My Bouquet đã lưu trên trình duyệt này? Không thể khôi phục sau khi xóa.')) return;
    if (!deleteSavedData()) {
      notify('Chưa thể xóa toàn bộ dữ liệu đã lưu. Hãy thử lại hoặc kiểm tra quyền lưu trữ của trình duyệt.');
      return;
    }
    submission.current?.abort();
    submission.current = null;
    clearTimeout(letterTimer.current);
    setSave(createDefaultSave());
    setCare([null, null, null]);
    setNewFlowers([]);
    setLetter(null);
    setLetterError('');
    setCompositionStatus('idle');
    setCompositionError('');
    setOpened(false);
    setOpening(false);
    setScreen('intro');
    setStorageError(false);
    notify('Dữ liệu My Bouquet đã lưu trên trình duyệt này đã được xóa.');
  }

  function go(next) {
    sound();
    setScreen(next);
    setBookFlower(null);
    setNotice(false);
  }

  function initializeQuestionnaire() {
    submission.current?.abort();
    submission.current = null;
    setCompositionStatus('idle');
    setCompositionError('');
    setOpened(false);
    setOpening(false);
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
      const activeBouquet = {
        instanceId: null,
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
        positions: activeBouquet.positions.map(position => ({...position})),
        complete: true,
        flowerJournal: {
          ...current.flowerJournal,
          unlockedFlowerIds: [...new Set([...current.flowerJournal.unlockedFlowerIds, ...flowerIds])],
        },
      }));
      setLetter(result);
      setOpened(false);
      setOpening(false);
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
    if (screen !== 'journal') setReturnScreen(screen);
    go('journal');
  }

  function returnHome() {
    go(save.questionnaire.status === 'in_progress' ? 'reflect' : hasBouquet ? 'home' : 'intro');
  }

  function arrangeDone() {
    if (save.hasVase) {
      setOpened(false);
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
      setOpened(false);
      go('letter');
    }
  }

  function openEnvelope() {
    if (!letter || opening) return;
    sound('letter');
    setOpening(true);
    letterTimer.current = setTimeout(() => {
      setOpened(true);
      setOpening(false);
      update({complete: true, hasVase: true});
    }, 720);
  }

  function customize(key, value) {
    update({custom: {...save.custom, [key]: value}});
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

  function careAnswer(index, value) {
    const next = care.map((answer, currentIndex) => currentIndex === index ? value : answer);
    setCare(next);
    effect(['water', 'sun', 'scissors'][index]);
    sound('bloom');
    if (next.every(answer => answer !== null)) update({careDate: localDay(), care: next});
  }

  const titles = {
    intro: 'Một góc nhỏ dành cho bạn',
    home: 'Mừng bạn trở về',
    reflect: 'Lắng nghe mình một chút',
    arrange: 'Cắm hoa theo cách của bạn',
    custom: 'Trang trí góc hoa',
    letter: 'Một lá thư gửi riêng bạn',
    care: 'Chăm hoa, chăm mình',
    journal: 'Sổ hoa của bạn',
  };
  const stageNames = ['Lắng nghe', 'Cắm hoa', 'Chiếc bình', 'Góc nhỏ', 'Lá thư'];
  const selectedFlower = selectedValue === null || selectedValue === undefined
    ? null
    : (() => {
      const flower = resolveFlower(currentQuestion.id, selectedValue);
      return flower;
    })();
  const letterText = letter?.letter?.fullText ?? letter?.text ?? '';

  return <div className="world" onPointerOver={event => {
    const button = event.target.closest('button:not(:disabled)');
    if (event.pointerType === 'mouse' && button && !button.contains(event.relatedTarget)) music.play('hover');
  }} onClickCapture={event => {
    const button = event.target.closest('button:not(:disabled)');
    if (!button) return;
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
    <div className="ambient-flower ambient-one"><FlowerIcon id={10}/></div>
    <div className="ambient-flower ambient-two"><FlowerIcon id={1}/></div>
    <div className="ambient-star star-one">✦</div>
    <div className="ambient-star star-two">✦</div>
    <div className="game-shell">
      <header className="game-header">
        <button className="brand" onClick={returnHome} aria-label="My Bouquet — về góc hoa">
          <span className="brand-flower brand-flower-left" aria-hidden="true"><FlowerIcon id={10}/></span>
          <span className="brand-wordmark"><PixelTitle/><span className="brand-tagline">A LITTLE KINDNESS GROWS HERE</span></span>
          <span className="brand-flower brand-flower-right" aria-hidden="true"><FlowerIcon id={1}/></span>
          <i className="brand-star star-a" aria-hidden="true">✦</i>
          <i className="brand-star star-b" aria-hidden="true">✧</i>
        </button>
        <div className="header-controls" hidden={screen === 'intro'}>
          <div className="notification-wrap">
            <button className="care-bell" aria-label="Thông báo chăm hoa" aria-expanded={notice} onClick={() => setNotice(value => !value)}>
              <Icon name="bell" size={26}/>{hasBouquet && save.careDate !== day && <span className="notification-dot"/>}
            </button>
            {notice && <div className="notification-card" role="status">
              <strong>{!hasBouquet ? 'Góc hoa đang chờ bạn' : save.careDate === day ? 'Hoa đã được chăm hôm nay' : 'Hoa nhớ bạn rồi!'}</strong>
              <p>{!hasBouquet ? 'Tạo bó hoa đầu tiên để bắt đầu chăm hoa mỗi ngày.' : save.careDate === day ? 'Mai mình lại ghé thăm nhé.' : 'Một chút nước, chút nắng và một lần tỉa lá nhé?'}</p>
              {hasBouquet && <Btn primary onClick={() => {setCare(save.careDate === day ? save.care : [null, null, null]); go('care');}}>Ghé chăm hoa</Btn>}
            </div>}
          </div>
          <Btn icon="book" onClick={openBook} aria-current={screen === 'journal' ? 'page' : undefined}>
            Sổ hoa <b>{save.flowerJournal.unlockedFlowerIds.length}/{flowers.length}</b>
          </Btn>
          <button className={`sound-button ${save.sound ? 'sound-on' : ''}`} aria-label={save.sound ? 'Tắt âm thanh' : 'Bật âm thanh'} aria-pressed={save.sound} onClick={() => {
            update({sound: !save.sound});
            if (!save.sound) sound('bloom', true);
          }}>
            <Icon name="music"/>{!save.sound && <span className="mute-line"/>}
          </button>
        </div>
      </header>
      <main className={`game-window screen-${screen}`}>
        <div className="window-titlebar"><span><Icon name="flower" size={14}/> MY BOUQUET</span><span className="window-dots" aria-hidden="true">◇ &nbsp; □ &nbsp; ×</span></div>
        <div className="game-topline"><div>
          <p className="eyebrow">{screen === 'journal' ? 'FLOWER JOURNAL' : screen === 'care' ? 'A LITTLE CARE' : screen === 'home' ? 'HOME, SWEET HOME' : 'YOUR FEELINGS CAN BLOOM HERE'}</p>
          <h1 ref={heading} tabIndex={-1}>{titles[screen]}</h1>
        </div></div>
        {activeStep >= 0 && <ol className="journey" aria-label="Hành trình tạo bó hoa">
          {stageNames.map((name, index) => <li className={`${activeStep === index ? 'current' : ''} ${activeStep > index ? 'done' : ''}`} key={name} aria-current={activeStep === index ? 'step' : undefined}>
            <span>{activeStep > index ? '✓' : index + 1}</span>{name}
          </li>)}
        </ol>}

        {screen === 'journal' ? <section className="journal-layout">
          <div className="journal-toolbar">
            <p>Bạn đã khám phá {save.flowerJournal.unlockedFlowerIds.length}/{flowers.length} mẫu hoa.</p>
            <Btn onClick={() => go(returnScreen)} icon="home">Quay lại</Btn>
          </div>
          {save.flowerJournal.legacyUnlockedIds.length > 0 && <p className="legacy-journal-note">
            Còn lưu riêng {save.flowerJournal.legacyUnlockedIds.length} hoa đã tìm thấy ở phiên bản trước.
          </p>}
          <div className="book-filters" aria-label="Lọc sổ hoa">
            {[
              ['all', 'Tất cả'],
              ['unlocked', 'Đã khám phá'],
              ['locked', 'Chưa khám phá'],
            ].map(([value, label]) => <button key={value} aria-pressed={bookFilter === value} className={bookFilter === value ? 'active' : ''} onClick={() => {
              setBookFilter(value);
              sound();
            }}>{label}</button>)}
          </div>
          <div className="journal-grid">{bookList.map(flower => {
            const unlocked = save.flowerJournal.unlockedFlowerIds.includes(flower.id);
            return <button className={`journal-card ${unlocked ? 'unlocked' : ''}`} key={flower.id} onClick={() => {
              setBookFlower(flower.id);
              sound();
            }} aria-label={unlocked ? `Xem ${flower.vietnameseName}` : 'Xem mẫu hoa chưa mở khóa'}>
              <span className="flower-number">{flower.id.slice(1)}</span>
              <FlowerIcon flowerId={flower.id} name={flower.vietnameseName} locked={!unlocked}/>
              <strong>{unlocked ? flower.vietnameseName : 'Chưa hé nở'}</strong>
              <small>{unlocked ? flower.symbolicTheme : 'Một điều dịu dàng đang đợi'}</small>
              {unlocked ? <span className="unlocked-label">Đã tìm thấy</span> : <Icon name="lock" size={13}/>}
            </button>;
          })}</div>
          {bookFlower && <section className="flower-detail" aria-live="polite">
            {save.flowerJournal.unlockedFlowerIds.includes(bookFlower) ? <FlowerDetails flower={flowerById(bookFlower)}/> :
              <><FlowerIcon flowerId={bookFlower} locked/><div><h2>Một bông hoa chưa hé nở</h2><p>Thông tin sẽ xuất hiện khi bạn tìm thấy mẫu hoa này.</p></div></>}
            <button className="close-detail" onClick={() => setBookFlower(null)} aria-label="Đóng chi tiết hoa">×</button>
          </section>}
          {save.flowerJournal.legacyUnlockedIds.length > 0 && <section className="legacy-journal">
            <h2>Bộ sưu tập phiên bản trước</h2>
            <div>{save.flowerJournal.legacyUnlockedIds.map(id => <span key={id}><FlowerIcon id={id}/>{legacyFlowerName(id)}</span>)}</div>
          </section>}
          {!bookList.length && <div className="empty-book">
            <Icon name="flower" size={32}/><p>Bông hoa đầu tiên đang đợi bạn ở hành trình lắng nghe.</p><Btn primary onClick={returnHome}>Về góc hoa</Btn>
          </div>}
        </section> : <div className="play-layout">
          <section className="room-panel" aria-label="Góc hoa của bạn">
            <div className="room-top"><span><Icon name="sun" size={14}/> {screen === 'care' ? 'Một ngày để dịu dàng' : screen === 'arrange' ? 'Bàn cắm hoa của bạn' : 'Một góc bình yên'}</span><span>✦ &nbsp; ✦ &nbsp; ✦</span></div>
            {screen === 'intro'
              ? <Cottage/>
              : <Room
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
                onBouquetTap={() => {effect('sparkle'); sound('bloom');}}
              />}
            <div className="room-caption"><Icon name="heart" size={13}/>
              {screen === 'arrange'
                ? 'Kéo bông hoa để sắp xếp. Hoặc chọn hoa rồi dùng nút mũi tên.'
                : fx ? {water: 'Một chút nước mát cho hoa.', sun: 'Nắng ghé vào góc nhỏ rồi.', scissors: 'Bớt một chiếc lá, thêm một khoảng thở.', sparkle: 'Bó hoa khẽ chào bạn.'}[fx]
                  : 'Không cần vội. Hoa cũng nở theo nhịp riêng.'}
            </div>
            {screen !== 'intro' && <div className="flower-tray" aria-label="Mười vị trí hoa trong bó">
              {Array.from({length: questions.length}, (_, index) => {
                const flowerIndexValue = displayedIndexes[index];
                const v2Flower = displayedV2Flowers[index] ? flowerById(displayedV2Flowers[index]) : null;
                const hasFlower = Boolean(v2Flower) || flowerIndexValue !== undefined;
                const name = v2Flower?.vietnameseName ?? (flowerIndexValue !== undefined ? legacyFlowerName(flowerIndexValue) : null);
                return <button disabled={!hasFlower || screen !== 'arrange'} className={`tray-cell ${hasFlower ? 'has-flower' : ''} ${screen === 'arrange' && selected === index ? 'selected' : ''}`} key={v2Flower?.id ?? index} onClick={() => {
                  setSelected(index);
                  sound();
                }} aria-label={name ? `Chọn ${name}` : `Chỗ hoa ${index + 1}`} aria-pressed={screen === 'arrange' ? selected === index : undefined}>
                  {hasFlower ? <FlowerIcon id={flowerIndexValue} flowerId={v2Flower?.id} stem={false} name={name}/> : <span className="empty-slot">?</span>}
                  <small>{name ?? `Hoa ${index + 1}`}</small>
                </button>;
              })}
            </div>}
            {v2BouquetActive && screen !== 'intro' && <div className="bouquet-label">MY BOUQUET <span>No. {save.activeBouquet.bouquetId} · {save.activeBouquet.bouquetKey}</span></div>}
          </section>
          <section className="interaction-panel">
            {screen === 'intro' && <div className="welcome-panel">
              <span className="tiny-label"><Icon name="heart" size={14}/> MỘT MÓN QUÀ CHO CHÍNH MÌNH</span>
              <h2>Một bó hoa<br/>dành riêng cho bạn.</h2>
              <div className="welcome-path"><span><Icon name="heart"/>Lắng nghe</span><i>···</i><span><Icon name="flower"/>Cắm hoa</span><i>···</i><span><Icon name="letter"/>Nhận thư</span></div>
              {save.legacyQuestionnaire.status === 'in_progress' && <p className="migration-notice" role="note">{legacyFlowersMigrationNotice} Phần trả lời cũ vẫn được lưu riêng.</p>}
              <Btn primary className="wide" onClick={save.questionnaire.status === 'in_progress' ? continueQuestionnaire : startNewBouquet}>{save.questionnaire.status === 'in_progress' ? 'Tiếp tục câu hỏi' : 'Bắt đầu'}</Btn>
              <small className="gentle-note">Mười câu hỏi tự suy ngẫm, không có đáp án đúng hay sai. Bạn có thể dừng lại bất cứ lúc nào.</small>
            </div>}
            {screen === 'reflect' && currentQuestion && <QuestionnaireScreen
              step={step}
              question={currentQuestion}
              questionCount={questions.length}
              groupTitle={groupById.get(currentQuestion.narrativeGroup).title}
              selectedValue={selectedValue}
              answers={answerVector}
              levels={levels}
              referencePeriodLabel={responseScale.displayInstruction}
              selectedFlower={selectedFlower}
              busy={compositionBusy}
              error={compositionError}
              onSelect={selectAnswer}
              onNext={nextQuestion}
              onPrevious={() => changeQuestion(step - 1)}
              onRestart={restartQuestionnaire}
              onPostpone={postponeQuestionnaire}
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
            </>}
            {screen === 'custom' && <><SectionHeading label="MAKE YOURSELF AT HOME">{editTab === 'vase' ? 'Một ngôi nhà cho hoa.' : 'Thêm chút riêng mình.'}</SectionHeading>
              <div className="custom-tabs">
                <button aria-pressed={editTab === 'vase'} className={editTab === 'vase' ? 'active' : ''} onClick={() => {setEditTab('vase'); sound();}}><Icon name="flower"/> Chiếc bình</button>
                <button aria-pressed={editTab === 'corner'} className={editTab === 'corner' ? 'active' : ''} onClick={() => {setEditTab('corner'); sound();}}><Icon name="home"/> Góc đặt hoa</button>
              </div>
              <div className="custom-scroller">{editTab === 'vase'
                ? <><Choices save={save} customize={customize} label="Dáng bình" field="shape" items={shapeNames} type="vase"/><Choices save={save} customize={customize} label="Màu bình" field="color" items={vaseColors} type="color"/><Choices save={save} customize={customize} label="Trang trí bình" field="decor" items={decorNames}/></>
                : <><Choices save={save} customize={customize} label="Họa tiết tường" field="pattern" items={patternNames} type="pattern"/><Choices save={save} customize={customize} label="Màu tường" field="wall" items={wallColors} type="color"/><Choices save={save} customize={customize} label="Khung cửa sổ" field="window" items={windowNames} type="window"/><Choices save={save} customize={customize} label="Một món đồ nhỏ" field="item" items={itemNames} type="item"/></>}
              </div>
              <Btn primary className="wide" icon={editTab === 'vase' ? 'arrow' : firstBouquetSetup ? 'letter' : 'heart'} onClick={editTab === 'vase' ? () => {setEditTab('corner'); sound();} : finishCustom}>
                {editTab === 'vase' ? 'Tiếp theo · Góc đặt hoa' : firstBouquetSetup ? 'Góc nhỏ xong rồi · Nhận thư' : 'Lưu góc hoa'}
              </Btn>
            </>}
            {screen === 'letter' && <><SectionHeading label="A LETTER, JUST FOR YOU">{opened ? 'Gửi bạn, với thật nhiều thương.' : 'Có một lá thư vừa đến.'}</SectionHeading>
              {!opened ? <div className="envelope-panel">
                <p>Chạm để mở lời nhắn của bạn.</p>
                <button className={`pixel-envelope ${opening ? 'opening' : ''}`} aria-label="Mở lá thư" disabled={!letter || opening} onClick={openEnvelope}>
                  <span className="envelope-paper"/><span className="envelope-body"/><span className="envelope-flap"/><span className="envelope-seal"><Icon name="heart" size={26}/></span><span className="envelope-spark">✦</span>
                </button>
                {letterError ? <div role="alert"><p>{letterError}</p><Btn onClick={() => setRetry(value => value + 1)}>Thử lấy thư lại</Btn></div>
                  : <p className="tap-invitation" aria-live="polite">{letter ? 'CHẠM VÀO PHONG THƯ ĐỂ MỞ' : 'Đang mang thư đến…'}</p>}
              </div> : <><article className="letter-paper">
                <div className="letter-corner"><Icon name="flower" size={23}/></div><div className="letter-content">{letterText}</div><div className="letter-signoff"><Icon name="heart" size={14}/> MY BOUQUET</div>
              </article><Btn primary className="wide" icon="home" onClick={() => go('home')}>Cất thư & về góc hoa</Btn></>}
            </>}
            {screen === 'home' && <><SectionHeading label="YOUR LITTLE SANCTUARY">Hoa vẫn ở đây,<br/>đợi bạn một chút.</SectionHeading>
              {save.legacyBouquet.complete && !v2BouquetActive && <p className="migration-notice" role="note">{legacyFlowersMigrationNotice}</p>}
              <div className="daily-note"><Icon name={save.careDate === day ? 'heart' : ['water', 'sun', 'scissors'][new Date().getDate() % 3]} size={27}/>
                <div><strong>{save.careDate === day ? 'Hôm nay hoa đã được chăm rồi.' : ['Hoa đang mong một chút nước mát.', 'Góc hoa đang đợi chút nắng ấm.', 'Vài chiếc lá đang đợi được chăm.'][new Date().getDate() % 3]}</strong>
                  <p>{save.careDate === day ? 'Cảm ơn bạn đã dành chút dịu dàng cho góc nhỏ này.' : 'Mình ghé thăm hoa, rồi hỏi han chính mình một chút nhé.'}</p>
                </div>
              </div>
              <Btn primary className="wide" icon="water" onClick={() => {setCare(save.careDate === day ? save.care : [null, null, null]); go('care');}}>Chăm hoa hôm nay</Btn>
              <div className="home-menu">
                {v2BouquetActive && <Btn icon="flower" onClick={() => {setNewFlowers([]); go('arrange');}}>Sắp xếp lại hoa</Btn>}
                <Btn icon="brush" onClick={() => {setEditTab('vase'); go('custom');}}>Trang trí góc hoa</Btn>
                <Btn icon="letter" onClick={() => {setOpened(false); go('letter');}}>Đọc lại lá thư</Btn>
                <Btn icon="flower" onClick={save.questionnaire.status === 'in_progress' ? continueQuestionnaire : startNewBouquet}>{save.questionnaire.status === 'in_progress' ? 'Tiếp tục câu hỏi' : 'Tạo bó hoa mới'}</Btn>
              </div>
            </>}
            {screen === 'care' && <DailyCareScreen care={care} careAnswer={careAnswer} go={go}/>}
          </section>
        </div>}
        <div className="game-bottom">
          <span><Icon name="heart" size={12}/> Không có cảm xúc nào là sai.</span>
          <span>{screen === 'journal' ? `${save.flowerJournal.unlockedFlowerIds.length} / ${flowers.length} mẫu hoa đã khám phá` : 'Made of pixels & a little tenderness'}</span>
        </div>
      </main>
      <footer className="page-footer">
        <span>MY BOUQUET · một chút dịu dàng, mỗi ngày.</span>
        <span>Câu trả lời được gửi đến máy chủ để ghép hoa và viết thư. Tiến trình được lưu trên trình duyệt này.</span>
        <button className="privacy-delete" onClick={deletePersonalData}>Xóa dữ liệu đã lưu</button>
      </footer>
      {['intro', 'home'].includes(screen) && <p className="quiet-disclaimer">Một trò chơi tự suy ngẫm, không phải bài đánh giá sức khỏe tâm lý.</p>}
    </div>
    {burst && <div className="click-burst" key={burst.id} style={{left: burst.x, top: burst.y}} aria-hidden="true">
      {Array.from({length: 7}, (_, index) => <i key={index} style={{
        '--dx': `${Math.cos(index * Math.PI * 2 / 7) * 37}px`,
        '--dy': `${Math.sin(index * Math.PI * 2 / 7) * 37}px`,
        '--turn': `${index * 45}deg`,
      }}/>)}
    </div>}
    <div className="garden-motes" aria-hidden="true">{Array.from({length: 9}, (_, index) => <i key={index} style={{left: `${6 + index * 11}%`, animationDelay: `${-index * 1.7}s`, animationDuration: `${12 + index % 4 * 2}s`}}/>)}</div>
    {toast && <div className="toast" role="status"><Icon name="heart"/>{toast}</div>}
    {storageError && <div className="storage-warning" role="status">Trình duyệt chưa lưu được tiến trình. Bạn vẫn có thể chơi trong phiên này.</div>}
  </div>;
}
