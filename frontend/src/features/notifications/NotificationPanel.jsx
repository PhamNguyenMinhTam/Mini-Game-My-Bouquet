import React, {useEffect, useRef, useState} from 'react';
import {TitleIcon} from '../home/TitleIcon.jsx';

const filters = [['all', 'Tất cả'], ['unread', 'Chưa đọc'], ['today', 'Hôm nay']];
const groups = [['today', 'Hôm nay'], ['completed', 'Đã hoàn thành'], ['discoveries', 'Khám phá']];

export default function NotificationPanel({items, day, onRead, onAction}) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const wrapper = useRef(null);
  const trigger = useRef(null);
  const unread = items.filter(item => !item.read);
  const filtered = items.filter(item =>
    filter === 'all' || (filter === 'unread' ? !item.read : item.localDate === day));

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!wrapper.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      trigger.current.focus();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return <div className="game-notification" ref={wrapper}>
    <button ref={trigger} className="game-nav-button pixel-raised palette-bell" type="button"
      aria-label={unread.length ? `Thông báo · ${unread.length} chưa đọc` : 'Thông báo'}
      aria-expanded={open} aria-controls={open ? 'game-notification-panel' : undefined}
      onClick={() => setOpen(value => !value)}>
      <TitleIcon name="bell" shaded/>
      {unread.length > 0 && <span className="notification-count" aria-hidden="true">{unread.length}</span>}
    </button>
    {open && <section className="game-notification-panel" id="game-notification-panel" aria-labelledby="game-notification-title">
      <header><h2 id="game-notification-title">Thông báo</h2>
        <button type="button" aria-label="Đóng thông báo" onClick={() => {setOpen(false); trigger.current.focus();}}>×</button>
      </header>
      <div className="overlay-filters" aria-label="Lọc thông báo">
        {filters.map(([id, label]) => <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
      <button type="button" disabled={!unread.length} onClick={() => onRead(unread.map(item => item.id))}>Đánh dấu tất cả đã đọc</button>
      {filtered.length === 0 && <p>Hiện tại chưa có thông báo mới.</p>}
      {groups.map(([id, label]) => {
        const group = filtered.filter(item => item.category === id);
        if (!group.length) return null;
        return <section key={id}><h3>{label}</h3><ul>
          {group.map(item => <li key={item.id}>
            <button type="button" className="notification-item" data-unread={!item.read} onClick={() => {
              onRead([item.id]);
              if (item.relatedAction === 'journal') trigger.current.focus();
              if (item.relatedAction && onAction(item)) {
                setOpen(false);
                if (item.relatedAction !== 'journal') trigger.current.focus();
              }
            }}>
              <strong>{item.title}{!item.read && <span className="unread-label"> · Chưa đọc</span>}</strong>
              <span>{item.message}</span>
            </button>
          </li>)}
        </ul></section>;
      })}
    </section>}
  </div>;
}
