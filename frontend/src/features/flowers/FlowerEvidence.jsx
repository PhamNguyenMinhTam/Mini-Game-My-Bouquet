import React from 'react';
import entries from './flower-visual-summary.json' with {type: 'json'};

export default function FlowerEvidence({flowerId}) {
  const entry = entries[flowerId];
  if (!entry) return null;
  return <div className="flower-evidence">
    <p>{entry.shape}</p>
    <p>{entry.ready ? 'Minh họa pixel dựa trên đặc điểm hình thái đã đối chiếu.' :
      'Minh họa nghệ thuật. Một số đặc điểm hình thái đang chờ đối chiếu.'}</p>
    {entry.sources.length > 0 && <ul>{entry.sources.map(([title, url]) =>
      <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>)}</ul>}
    {entry.symbolism === 'documented_symbolism' ? <p>
      Chủ đề trong game có tham khảo biểu tượng văn hóa được ghi nhận.
      {entry.symbolismSource && <> <a href={entry.symbolismSource[1]} target="_blank" rel="noreferrer">{entry.symbolismSource[0]}</a></>}
    </p> : <p>{entry.symbolism === 'botanical_metaphor' ?
      'My Bouquet xây dựng chủ đề bằng một ẩn dụ từ đặc điểm của hoa.' :
      'Ý nghĩa biểu tượng là diễn giải của My Bouquet.'}</p>}
  </div>;
}
