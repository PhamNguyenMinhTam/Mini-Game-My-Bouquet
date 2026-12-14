import React, {useRef} from 'react';
import {homeThemes} from '../../config/homeThemes.js';
import {FlowerIcon, PixelTitle} from '../../graphics/pixel-art.jsx';
import Cottage from '../../graphics/scene/Cottage.jsx';
import './home.css';

const pixels = {
  speaker: 'M2 6H5L10 2V16L5 12H2Z',
  waves: 'M12 6H14V12H12ZM15 3H17V15H15Z',
  mute: 'M12 6H14V8H15V6H17V8H16V10H17V12H15V10H14V12H12V10H13V8H12Z',
  sun: 'M6 5H12V6H13V12H12V13H6V12H5V6H6ZM8 1H10V3H8ZM8 15H10V17H8ZM1 8H3V10H1ZM15 8H17V10H15ZM3 3H5V5H3ZM13 3H15V5H13ZM3 13H5V15H3ZM13 13H15V15H13Z',
  moon: 'M6 2H12V4H9V6H7V10H9V12H13V10H16V13H14V15H11V16H6V15H4V13H2V6H4V4H6Z',
  settings: 'M7 1H11V4H13V3H15V5H14V7H17V11H14V13H15V15H13V14H11V17H7V14H5V15H3V13H4V11H1V7H4V5H3V3H5V4H7ZM7 7V11H11V7Z',
  arrow: 'M3 3H5V4H7V5H9V6H11V7H13V8H15V10H13V11H11V12H9V13H7V14H5V15H3Z',
};

function TitleIcon({name, extra}) {
  return <svg viewBox="0 0 18 18" aria-hidden="true" shapeRendering="crispEdges">
    <path d={pixels[name]} fill="currentColor" fillRule="evenodd"/>
    {extra && <path d={pixels[extra]} fill="currentColor"/>}
  </svg>;
}

const sceneVariables = Object.fromEntries(Object.entries(homeThemes).map(([mode, {palette}]) =>
  [mode, Object.fromEntries(Object.entries(palette).map(([role, color]) => [`--scene-${role}`, color]))]));

export default function HomeScreen({
  theme, soundEnabled, questionnaireInProgress, migrationNotice, headingRef,
  onSoundToggle, onThemeToggle, onStart, onDeleteData, playTap,
}) {
  const settings = useRef(null);
  const night = theme === 'night';
  const {label, greeting} = homeThemes[theme];
  const soundLabel = soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh';
  const themeLabel = night ? 'Ban đêm. Chuyển sang ban ngày' : 'Ban ngày. Chuyển sang ban đêm';

  function openSettings() {
    playTap();
    settings.current.showModal();
  }

  return <div className="title-screen" data-theme={theme} style={sceneVariables[theme]}>
    <header className="title-nav">
      <h1 className="title-logo" ref={headingRef} tabIndex={-1}>
        <span className="title-logo-flower" aria-hidden="true"><FlowerIcon id={10}/></span>
        <span className="title-wordmark"><PixelTitle/><span>A LITTLE KINDNESS GROWS HERE</span></span>
        <span className="title-logo-flower title-logo-flower-end" aria-hidden="true"><FlowerIcon id={1}/></span>
      </h1>
      <nav className="title-controls" aria-label="Điều khiển trò chơi">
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
      </nav>
    </header>
    <main className="title-landscape">
      <div className="title-scene-frame">
        <Cottage/>
        <div className="title-greeting girl-greeting" aria-live="polite">{greeting}</div>
        <button type="button" className="title-start" onClick={onStart}>
          <TitleIcon name="arrow"/><span>{questionnaireInProgress ? 'TIẾP TỤC' : 'BẮT ĐẦU'}</span>
        </button>
      </div>
    </main>
    <dialog ref={settings} className="title-settings" aria-labelledby="title-settings-heading"
      onClick={event => { if (event.target === settings.current) settings.current.close(); }}>
      <div className="title-settings-panel">
        <header>
          <h2 id="title-settings-heading">Cài đặt</h2>
          <button type="button" className="title-control" aria-label="Đóng cài đặt" onClick={() => settings.current.close()}>×</button>
        </header>
        <div className="title-settings-row">
          <span>Âm thanh</span>
          <button type="button" aria-label={soundLabel} aria-pressed={soundEnabled} onClick={onSoundToggle}>{soundEnabled ? 'Đang bật' : 'Đang tắt'}</button>
        </div>
        <div className="title-settings-row">
          <span>Khung cảnh</span>
          <button type="button" aria-label={themeLabel} aria-pressed={night} onClick={onThemeToggle}>{label}</button>
        </div>
        <p>My Bouquet là trò chơi tự suy ngẫm qua những bông hoa và lời nhắn. Trò chơi không dùng để đánh giá sức khỏe tâm lý.</p>
        {migrationNotice && <p>{migrationNotice}</p>}
        <h3>Quyền riêng tư</h3>
        <p>Câu trả lời được gửi đến máy chủ để ghép hoa và viết thư. Tiến trình, thư và tùy chọn được lưu trên trình duyệt này.</p>
        <button type="button" className="title-delete" onClick={() => { if (onDeleteData()) settings.current.close(); }}>Xóa dữ liệu đã lưu</button>
      </div>
    </dialog>
  </div>;
}
