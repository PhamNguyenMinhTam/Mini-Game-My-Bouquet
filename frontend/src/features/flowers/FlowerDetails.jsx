import React from 'react';
import {FlowerArt} from '../../graphics/sprites/FlowerArt.jsx';
import {resolveMessage} from '../../../../knowledge-base/utils/resolveKnowledgeBase.js';

export default function FlowerDetails({flower}) {
  return <>
    <FlowerArt flowerId={flower.id} name={flower.vietnameseName}/>
    <div className="flower-information">
      <h3>{flower.vietnameseName}</h3>
      <small>{flower.englishName}</small>
      <p><strong>Ý nghĩa trong My Bouquet</strong>{flower.symbolicTheme}</p>
      <p><strong>Lời nhắn</strong>{resolveMessage(flower.id).text}</p>
    </div>
  </>;
}
