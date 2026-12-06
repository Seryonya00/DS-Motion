'use client';

import { useState } from 'react';
import { imageUrl, videoInfo } from '../lib/shared';
import { Viewer } from './ui';

/* Услуги: список слева, превью выбранной услуги (картинка или ролик) справа */
export function Services({ list }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const cur = list[i] || list[0];
  if (!cur) return null;
  const img = imageUrl(cur.image, 1000);
  const video = videoInfo(cur.video);

  return (
    <div className="svc">
      <ul>
        {list.map((s, k) => (
          <li key={k}>
            <button type="button" className={`card${k === i ? ' on' : ''}`} aria-pressed={k === i} onClick={() => setI(k)}>
              <b>{String(k + 1).padStart(2, '0')}</b>
              <span><strong>{s.title}</strong><small>{s.text}</small></span>
            </button>
          </li>
        ))}
      </ul>
      <div className="svc-view card">
        <button type="button" key={i} className="svc-media" disabled={!img && !video} onClick={() => setOpen(true)} aria-label={cur.title}>
          {img ? <img src={img} alt="" referrerPolicy="no-referrer" /> : <em>{String(i + 1).padStart(2, '0')}</em>}
          {video && <i className="play" />}
        </button>
        <h3>{cur.title}</h3>
        <p>{cur.text}</p>
      </div>
      {open && <Viewer item={{ title: cur.title, image: cur.image, video: cur.video }} onClose={() => setOpen(false)} />}
    </div>
  );
}
