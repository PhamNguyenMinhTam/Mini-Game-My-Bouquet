import React, {lazy, Suspense} from 'react';
import {FlowerArt} from '../../graphics/sprites/FlowerArt.jsx';
import {resolveMessage} from '../../../../knowledge-base/utils/resolveKnowledgeBase.js';

const FlowerEvidence = lazy(() => import('./FlowerEvidence.jsx'));

export default function FlowerDetails({flower}) {
  const [expanded, setExpanded] = React.useState(false);
  return <>
    <FlowerArt flowerId={flower.id} name={flower.vietnameseName}/>
    <div className="flower-information">
      <h3>{flower.vietnameseName}</h3>
      <small>{flower.englishName} · <i>{flower.botanicalName}</i></small>
      <p><strong>Ý nghĩa trong My Bouquet</strong>{flower.symbolicTheme}</p>
      <p><strong>Lời nhắn</strong>{resolveMessage(flower.id).text}</p>
      <details onToggle={event => setExpanded(event.currentTarget.open)}>
        <summary>Tìm hiểu thêm về mẫu hoa</summary>
        {expanded && <Suspense fallback={<p>Đang mở thông tin về hoa…</p>}><FlowerEvidence flowerId={flower.id}/></Suspense>}
      </details>
    </div>
  </>;
}
