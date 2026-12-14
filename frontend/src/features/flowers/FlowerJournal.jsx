import React, {forwardRef, useEffect, useRef, useState} from 'react';
import {FlowerIcon, Icon} from '../../graphics/pixel-art.jsx';
import {TitleIcon} from '../home/TitleIcon.jsx';
import CloseButton from '../../components/common/CloseButton.jsx';
import legacyFlowers from './flowers.json' with {type: 'json'};
import {v2Flowers as flowers} from './flowerCatalog.js';
import FlowerDetails from './FlowerDetails.jsx';
import {colorLabels, filterJournal, journalColors} from './journalFilters.js';

const statuses = [
  ['all', 'Tất cả', 'palette-blue'],
  ['unlocked', 'Đã khám phá', 'palette-green'],
  ['locked', 'Chưa khám phá', 'palette-lavender'],
];

export default forwardRef(function FlowerJournal({journal}, dialog) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState(null);
  const detail = useRef(null);
  const card = useRef(null);
  const search = useRef(null);
  const {unlockedFlowerIds, legacyUnlockedIds} = journal;
  const unlocked = new Set(unlockedFlowerIds);
  const matches = filterJournal(flowers, unlockedFlowerIds, {query, status});

  useEffect(() => {
    if (selected) detail.current?.focus();
  }, [selected]);

  function closeDetail() {
    setSelected(null);
    requestAnimationFrame(() => card.current?.focus());
  }

  return <dialog ref={dialog} className="flower-journal-dialog" aria-labelledby="flower-journal-title"
    onClose={() => setSelected(null)}
    onCancel={event => { if (selected) {event.preventDefault(); closeDetail();} }}
    onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
    <div className="flower-journal-shell">
      <header className="journal-header palette-journal">
        <h2 id="flower-journal-title"><TitleIcon name="book" shaded/> SỔ HOA</h2>
        <CloseButton aria-label="Đóng sổ hoa" autoFocus onClick={() => dialog.current.close()}/>
        <label className="journal-progress">Đã khám phá {unlocked.size}/{flowers.length} mẫu hoa
          <progress value={unlocked.size} max={flowers.length}/>
        </label>
      </header>
      {!selected && <div className="journal-controls">
        <div className="journal-search">
          <TitleIcon name="search"/>
          <input ref={search} type="search" aria-label="Tìm kiếm hoa" placeholder="Tìm kiếm hoa…" value={query}
            onChange={event => setQuery(event.target.value)}/>
          {query && <CloseButton aria-label="Xóa tìm kiếm" onClick={() => {
            setQuery('');
            search.current.focus();
          }}/>}
        </div>
        <div className="journal-filter-row" role="group" aria-label="Trạng thái khám phá">
          {statuses.map(([id, label, palette]) => <button className={`pixel-raised ${palette}`} type="button"
            key={id} aria-pressed={status === id} onClick={() => setStatus(id)}>{label}</button>)}
        </div>
        <p className="journal-result-count" role="status">{matches.length} mẫu hoa phù hợp</p>
      </div>}
      <div className="flower-journal-body">
        <div hidden={Boolean(selected)}>
          {!matches.length && <p role="status">Không có mẫu hoa phù hợp.</p>}
          <ul className="flower-journal-grid">
            {matches.map(flower => <li key={flower.id}>
              {unlocked.has(flower.id) ? <button type="button" className="flower-journal-card unlocked"
                onClick={event => {card.current = event.currentTarget; setSelected(flower);}}>
                <FlowerIcon flowerId={flower.id}/>
                <strong>{flower.vietnameseName}</strong>
                <small>{journalColors(flower).filter(color => color !== 'multi').map(color => colorLabels[color]).join(' · ')}</small>
                <p>{flower.symbolicTheme}</p>
              </button> : <div className="flower-journal-card">
                <span className="journal-silhouette" aria-hidden="true"><Icon name="flower" size={62}/><b>?</b></span>
                <strong>Chưa khám phá</strong>
              </div>}
            </li>)}
          </ul>
          {legacyUnlockedIds.length > 0 && <section className="legacy-journal">
            <h3>Bộ sưu tập phiên bản trước</h3>
            <div>{legacyUnlockedIds.map(id => <span key={id}><FlowerIcon id={id}/>{legacyFlowers[id]?.name}</span>)}</div>
          </section>}
        </div>
        {selected && <section className="journal-detail">
          <button type="button" ref={detail} onClick={closeDetail}>Quay lại bộ sưu tập</button>
          <div><FlowerDetails flower={selected}/></div>
        </section>}
      </div>
    </div>
  </dialog>;
});
