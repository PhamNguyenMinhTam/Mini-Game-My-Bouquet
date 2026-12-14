import React from 'react';
import {createRoot} from 'react-dom/client';
import {v2Flowers} from '../features/flowers/flowerCatalog.js';
import summaries from '../features/flowers/flower-visual-summary.json' with {type: 'json'};
import {FlowerArt} from './sprites/FlowerArt.jsx';
import {getFlowerSprite} from './sprites/flowerSpriteRegistry.js';
import './flowerGallery.css';

if (import.meta.env.DEV) {
  createRoot(document.getElementById('gallery')).render(<main>
    <h1>Bộ mẫu hoa My Bouquet</h1>
    <p>{v2Flowers.length} mẫu · 36 × 36 px · Màu và tỷ lệ dùng trong trò chơi</p>
    <div className="contact-sheet">{v2Flowers.map(flower => {
      const sprite = getFlowerSprite(flower.id);
      return <figure key={flower.id} data-flower-id={flower.id}>
        <FlowerArt flowerId={flower.id} name={flower.vietnameseName}/>
        <figcaption><strong>{flower.vietnameseName}</strong>
          <span>{flower.id} · {sprite.structure} · {sprite.resolution.width} × {sprite.resolution.height}</span>
          <span>{summaries[flower.id]?.ready ? 'Dựa trên hình thái đã đối chiếu' : 'Minh họa nghệ thuật'}</span>
        </figcaption>
      </figure>;
    })}</div>
  </main>);
}
