import React, {forwardRef, useEffect, useRef, useState} from 'react';
import {FlowerIcon, Icon} from '../../graphics/pixel-art.jsx';
import {TitleIcon} from '../home/TitleIcon.jsx';
import legacyFlowers from './flowers.json' with {type: 'json'};
import {v2Flowers as flowers} from './flowerCatalog.js';
import FlowerDetails from './FlowerDetails.jsx';
import {colorLabels, filterJournal, journalColors} from './journalFilters.js';

const defaultFilters = {query: '', status: 'all', color: '', sort: 'default'};
const statuses = [
  ['all', 'Tất cả', 'palette-blue'],
  ['unlocked', 'Đã khám phá', 'palette-green'],
  ['locked', 'Chưa khám phá', 'palette-lavender'],
];
const swatches = {white: '#fff5d6', yellow: '#f4c361', pink: '#e889a8', blue: '#84afe1', purple: '#aa8bce'};

export default forwardRef(function FlowerJournal({journal}, dialog) {
  const [filters, setFilters] = useState(defaultFilters);
  const [selected, setSelected] = useState(null);
  const detail = useRef(null);
  const card = useRef(null);
  const search = useRef(null);
  const {unlockedFlowerIds, legacyUnlockedIds} = journal;
  const unlocked = new Set(unlockedFlowerIds);
  const matches = filterJournal(flowers, unlockedFlowerIds, filters);
  const update = (key, value) => setFilters(current => ({...current, [key]: value}));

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
        <button className="pixel-raised palette-journal journal-close" type="button" aria-label="Đóng sổ hoa"
          autoFocus onClick={() => dialog.current.close()}>×</button>
        <label className="journal-progress">Đã khám phá {unlocked.size}/{flowers.length} mẫu hoa
          <progress value={unlocked.size} max={flowers.length}/>
        </label>
      </header>
      {!selected && <div className="journal-controls">
        <div className="journal-search">
          <TitleIcon name="search"/>
          <input ref={search} type="search" aria-label="Tìm kiếm hoa" placeholder="Tìm kiếm hoa…" value={filters.query}
            onChange={event => update('query', event.target.value)}/>
          {filters.query && <button type="button" aria-label="Xóa tìm kiếm" onClick={() => {
            update('query', '');
            search.current.focus();
          }}>×</button>}
        </div>
        <div className="journal-filter-row" role="group" aria-label="Trạng thái khám phá">
          {statuses.map(([id, label, palette]) => <button className={`pixel-raised ${palette}`} type="button"
            key={id} aria-pressed={filters.status === id} onClick={() => update('status', id)}>{label}</button>)}
        </div>
        <div className="journal-filter-row" role="group" aria-label="Màu sắc và thứ tự">
          <label className="pixel-raised palette-yellow journal-select" data-active={Boolean(filters.color)}>
            <span>Màu sắc <i className="journal-swatch" aria-hidden="true" style={{background: swatches[filters.color]}}/></span>
            <select aria-label="Màu sắc" value={filters.color} onChange={event => update('color', event.target.value)}>
              <option value="">Tất cả màu</option>
              {Object.entries(colorLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="pixel-raised palette-peach journal-select" data-active={filters.sort !== 'default'}>
            <span>Sắp xếp</span>
            <select aria-label="Sắp xếp" value={filters.sort} onChange={event => update('sort', event.target.value)}>
              <option value="default">Thứ tự mặc định</option>
              <option value="name">Tên A–Z</option>
              <option value="unlocked">Đã khám phá trước</option>
            </select>
          </label>
          <button className="pixel-raised palette-settings" type="button" onClick={() => setFilters(defaultFilters)}>Xóa bộ lọc</button>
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
