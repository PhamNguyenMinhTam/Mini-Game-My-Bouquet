import React, {useRef} from 'react';
import {homeThemes} from '../../config/homeThemes.js';
import {FlowerIcon, PixelTitle} from '../../graphics/pixel-art.jsx';
import {TitleIcon} from './TitleIcon.jsx';
import CloseButton from '../../components/common/CloseButton.jsx';

export default function GameNavigation({
  theme, soundEnabled, migrationNotice, headingRef, onSoundToggle,
  onThemeToggle, onDeleteData, playTap, actions = [], gameplay,
}) {
  const LogoHeading = headingRef ? 'h1' : 'div';
  const settings = useRef(null);
  const information = useRef(null);
  const night = theme === 'night';
  const {label} = homeThemes[theme];
  const soundLabel = soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh';
  const themeLabel = night ? 'Ban đêm. Chuyển sang ban ngày' : 'Ban ngày. Chuyển sang ban đêm';

  function openSettings() {
    playTap();
    settings.current.showModal();
  }

  return <>
    <header className={gameplay ? "title-nav game-navigation" : "title-nav"}>
      <LogoHeading className="title-logo" ref={headingRef} tabIndex={-1}>
        <span className="title-logo-flower" aria-hidden="true"><FlowerIcon id={10}/></span>
        <span className="title-wordmark"><PixelTitle/><span>A LITTLE KINDNESS GROWS HERE</span></span>
        <span className="title-logo-flower title-logo-flower-end" aria-hidden="true"><FlowerIcon id={1}/></span>
      </LogoHeading>
      <nav className="title-controls" aria-label="Điều khiển trò chơi">
        {gameplay ? <>
          <button type="button" className="game-nav-button pixel-raised palette-journal" aria-haspopup="dialog"
            aria-label="Sổ hoa" aria-describedby="nav-collection-count" onClick={gameplay.openJournal}>
            <TitleIcon name="book" shaded/>
            <span>Sổ hoa <small id="nav-collection-count">{gameplay.collectionCount}</small></span>
          </button>
          {gameplay.notifications}
          <button type="button" className="game-nav-button pixel-raised palette-sound" onClick={onSoundToggle} aria-label={soundLabel} title={soundLabel} aria-pressed={soundEnabled}><TitleIcon name="speaker" extra={soundEnabled ? 'waves' : 'mute'} shaded/></button>
          <button type="button" className="game-nav-button pixel-raised palette-settings" onClick={openSettings} aria-label="Cài đặt" title="Cài đặt" aria-haspopup="dialog"><TitleIcon name="settings" shaded/></button>
          <button type="button" className="game-nav-button pixel-raised palette-mode" aria-label={themeLabel} title={themeLabel} aria-pressed={night} onClick={onThemeToggle}><TitleIcon name={night ? 'moon' : 'sun'} shaded/></button>
        </> : <>
          <button type="button" className="title-control" onClick={onSoundToggle} aria-label={soundLabel} title={soundLabel} aria-pressed={soundEnabled}>
            <TitleIcon name="speaker" extra={soundEnabled ? 'waves' : 'mute'}/>
          </button>
          <button type="button" className="title-control title-theme" aria-label={themeLabel} title={themeLabel} aria-pressed={night} onClick={onThemeToggle}>
            <span className="title-theme-sun"><TitleIcon name="sun"/></span>
            <span className="title-theme-moon"><TitleIcon name="moon"/></span>
          </button>
          <button type="button" className="title-control" onClick={openSettings} aria-label="Cài đặt" title="Cài đặt" aria-haspopup="dialog">
            <TitleIcon name="settings"/>
          </button>
        </>}
      </nav>
    </header>
    <dialog ref={settings} className="title-settings" aria-labelledby="title-settings-heading"
      onClose={() => { if (information.current) information.current.open = false; }}
      onClick={event => { if (event.target === settings.current) settings.current.close(); }}>
      <div className="title-settings-panel">
        <header>
          <h2 id="title-settings-heading">Cài đặt</h2>
          <CloseButton aria-label="Đóng cài đặt" onClick={() => settings.current.close()}/>
        </header>
        <div className="title-settings-row">
          <span>Âm thanh</span>
          <button type="button" aria-label={soundLabel} aria-pressed={soundEnabled} onClick={onSoundToggle}>{soundEnabled ? 'Đang bật' : 'Đang tắt'}</button>
        </div>
        <div className="title-settings-row">
          <span>Khung cảnh</span>
          <button type="button" aria-label={themeLabel} aria-pressed={night} onClick={onThemeToggle}>{label}</button>
        </div>
        {migrationNotice && <p>{migrationNotice}</p>}
        {actions.length > 0 && <div className="title-settings-actions">{actions.map(({label, run, disabled}) => <button type="button" key={label} disabled={disabled} onClick={() => { settings.current.close(); run(); }}>{label}</button>)}</div>}
        <details className="title-settings-information" ref={information}>
          <summary>Về trò chơi và quyền riêng tư</summary>
          <p>My Bouquet giúp bạn dành thời gian tự suy ngẫm. Trò chơi không dùng để đánh giá sức khỏe tâm lý.</p>
          <p>Câu trả lời được gửi đến máy chủ để ghép hoa và viết thư. Tiến trình, thư và tùy chọn được lưu trên trình duyệt này.</p>
        </details>
        <button type="button" className="title-delete" onClick={() => { if (onDeleteData()) settings.current.close(); }}>Xóa dữ liệu</button>
      </div>
    </dialog>
  </>;
}
