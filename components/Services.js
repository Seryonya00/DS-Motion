'use client';

import { useState } from 'react';
import { imageUrl, videoInfo } from '../lib/shared';
import { Viewer } from './ui';

/* Услуги с превью: картинка или ролик из админки */
export function Services({ list }) {
  const [open, setOpen] = useState(null);
  return (
    <>
      <ol className="services">
        {list.map((s, i) => {
          const img = imageUrl(s.image, 700);
          const video = videoInfo(s.video);
          const media = img || video;
          return (
            <li key={i} data-reveal>
              <b>{String(i + 1).padStart(2, '0')}</b>
              <div><h3>{s.title}</h3><p>{s.text}</p></div>
              {media && (
                <button type="button" className="svc-media" data-tilt aria-label={s.title}
                  onClick={() => setOpen(video ? { title: s.title, video: s.video } : { title: s.title, image: s.image })}>
                  {img ? <img src={img} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span />}
                  {video && <i className="play" />}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {open && <Viewer item={open} onClose={() => setOpen(null)} />}
    </>
  );
}
