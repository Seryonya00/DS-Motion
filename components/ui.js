'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { src, altSrc, imageUrl, videoInfo, videoPreview } from '../lib/shared';

/* Картинка работы: своё превью из админки или файл из Google Drive с запасным адресом */
export function Thumb({ item, w = 800, className = '', style, alt }) {
  const own = imageUrl(item.preview, w);
  const urls = [own, src(item, w), altSrc(item, w)].filter(Boolean);
  const [fb, setFb] = useState(0);
  if (fb >= urls.length) return <div className={`thumb-fail ${className}`} style={style} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} style={style} src={urls[fb]} alt={alt ?? item.title ?? ''} loading="lazy"
      draggable={false} referrerPolicy="no-referrer" onError={() => setFb((v) => v + 1)} />
  );
}

/* Просмотр на весь экран */
export function Viewer({ item, onClose, onStep }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep?.(1);
      if (e.key === 'ArrowLeft') onStep?.(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onStep]);

  const video = videoInfo(item.video) || (item.kind === 'video' ? { type: 'frame', url: videoPreview(item.id) } : null);
  const nav = (d) => (e) => {
    e.stopPropagation();
    onStep(d);
  };
  const [host, setHost] = useState(null);
  useEffect(() => setHost(document.body), []);
  const view = (
    <div className="lb" role="dialog" aria-modal="true" onClick={onClose}>
      <button type="button" className="lb-x" onClick={onClose} aria-label="Close">×</button>
      {onStep && (
        <>
          <button type="button" className="lb-nav prev" onClick={nav(-1)} aria-label="Previous">‹</button>
          <button type="button" className="lb-nav next" onClick={nav(1)} aria-label="Next">›</button>
        </>
      )}
      <figure className="lb-fig" onClick={(e) => e.stopPropagation()}>
        {video ? (
          video.type === 'file' ? (
            <video key={video.url} className="lb-video" src={video.url} controls autoPlay playsInline />
          ) : (
            <iframe key={video.url} className="lb-video" src={video.url} allow="autoplay; fullscreen" allowFullScreen title={item.title} />
          )
        ) : item.id ? (
          <Thumb key={item.id} item={{ ...item, preview: '' }} w={2000} className="lb-img" />
        ) : (
          <img className="lb-img" src={imageUrl(item.image, 2000)} alt={item.title} referrerPolicy="no-referrer" />
        )}
        <figcaption>{item.title}</figcaption>
      </figure>
    </div>
  );
  // Выводим поверх страницы, иначе анимированный блок сдвигает окно просмотра
  return host ? createPortal(view, host) : null;
}

/* Сетка работ + фильтр по подкатегориям + просмотр на весь экран */
export function Gallery({ items, groups, allLabel }) {
  const [g, setG] = useState('all');
  const [open, setOpen] = useState(-1);
  const list = useMemo(() => (g === 'all' ? items : items.filter((x) => x.group === g)), [g, items]);

  const close = useCallback(() => setOpen(-1), []);
  const step = useCallback((d) => setOpen((o) => (o < 0 ? o : (o + d + list.length) % list.length)), [list.length]);

  const cur = open >= 0 ? list[open] : null;

  return (
    <>
      {groups.length > 0 && (
        <div className="chips" role="tablist">
          <button
            type="button"
            className={`chip${g === 'all' ? ' on' : ''}`}
            onClick={() => setG('all')}
          >
            {allLabel} <small>{items.length}</small>
          </button>
          {groups.map((x) => (
            <button
              type="button"
              key={x.key}
              className={`chip${g === x.key ? ' on' : ''}`}
              onClick={() => setG(x.key)}
            >
              {x.label} <small>{x.count}</small>
            </button>
          ))}
        </div>
      )}

      <div className="masonry">
        {list.map((it, idx) => (
          <button
            type="button"
            key={it.id}
            className="tile"
            data-tilt
            onClick={() => setOpen(idx)}
            style={{ aspectRatio: it.w && it.h ? `${it.w} / ${it.h}` : it.kind === 'video' ? '16 / 9' : undefined }}
          >
            <Thumb item={it} w={700} />
            {(it.kind === 'video' || it.video) && <span className="play" aria-hidden="true" />}
            <span className="tile-cap">{it.title}</span>
          </button>
        ))}
      </div>

      {cur && <Viewer item={cur} onClose={close} onStep={list.length > 1 ? step : undefined} />}
    </>
  );
}
