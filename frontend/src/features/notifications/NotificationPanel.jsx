import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {TitleIcon} from '../home/TitleIcon.jsx';
import CloseButton from '../../components/common/CloseButton.jsx';

const groups = [['today', 'Hôm nay'], ['completed', 'Đã hoàn thành'], ['discoveries', 'Khám phá']];

export default function NotificationPanel({items, onRead, onAction}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef(null);
  const trigger = useRef(null);
  const presented = useRef(new Map());
  const unread = items.filter(item => !item.read);

  useLayoutEffect(() => {
    if (open) for (const item of unread) presented.current.set(item.id, item.category);
  }, [open, unread]);

  const close = useCallback((returnFocus = true) => {
    const session = presented.current;
    presented.current = new Map();
    setOpen(false);
    if (session.size) onRead(session);
    if (returnFocus) trigger.current.focus();
  }, [onRead]);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!wrapper.current.contains(event.target)) close(false);
    }
    function escape(event) {
      if (event.key !== 'Escape') return;
      close();
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open, close]);

  return <div className="game-notification" ref={wrapper}>
    <button ref={trigger} className="game-nav-button pixel-raised palette-bell" type="button"
      aria-label={unread.length ? `Thông báo · ${unread.length} chưa đọc` : 'Thông báo'}
      aria-expanded={open} aria-controls={open ? 'game-notification-panel' : undefined}
      onClick={() => open ? close() : setOpen(true)}>
      <TitleIcon name="bell" shaded/>
      {unread.length > 0 && <span className="notification-count" aria-hidden="true">{unread.length}</span>}
    </button>
    {open && <section className="game-notification-panel" id="game-notification-panel" aria-labelledby="game-notification-title">
      <header><h2 id="game-notification-title">Thông báo</h2>
        <CloseButton aria-label="Đóng thông báo" onClick={() => close()}/>
      </header>
      {items.length === 0 && <p>Hiện tại chưa có thông báo mới.</p>}
      {groups.map(([id, label]) => {
        const group = items.filter(item => item.category === id);
        if (!group.length) return null;
        return <section key={id}><h3>{label}</h3><ul>
          {group.map(item => <li key={item.id}>
            <button type="button" className="notification-item" data-unread={!item.read} onClick={() => {
              if (item.relatedAction === 'journal') trigger.current.focus();
              if (item.relatedAction && onAction(item)) close(item.relatedAction !== 'journal');
            }}>
              <strong>{item.title}</strong>
              <span>{item.message}</span>
            </button>
          </li>)}
        </ul></section>;
      })}
    </section>}
  </div>;
}
