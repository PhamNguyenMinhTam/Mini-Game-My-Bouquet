import React from 'react';
import {homeThemes, sceneVariables} from '../../config/homeThemes.js';
import Cottage from '../../graphics/scene/Cottage.jsx';
import GameNavigation from './GameNavigation.jsx';
import {TitleIcon} from './TitleIcon.jsx';
import './home.css';

export default function HomeScreen({theme, canContinue, onStart, ...navigation}) {
  const {greeting} = homeThemes[theme];

  return <div className="title-screen" data-theme={theme} style={sceneVariables[theme]}>
    <GameNavigation theme={theme} {...navigation}/>
    <main className="title-landscape">
      <div className="title-scene-frame">
        <Cottage/>
        <div className="title-greeting girl-greeting" aria-live="polite">{greeting}</div>
        <button type="button" className="title-start" onClick={onStart}>
          <TitleIcon name="arrow"/><span>{canContinue ? 'TIẾP TỤC' : 'BẮT ĐẦU'}</span>
        </button>
      </div>
    </main>
  </div>;
}
