'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Thumb, Viewer } from './ui';

/* Сменяющиеся избранные работы в карточке первого экрана */
export function Reel({ items }) {
  const [i, setI] = useState(0);
  const n = items.length;
  useEffect(() => {
    if (n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 3800);
    return () => clearTimeout(t);
  }, [i, n]);
  if (!n) return null;
  const cur = items[i % n];
  return (
    <>
      <Link href={`/c/${cur.catId}`} className="reel">
        <Thumb key={cur.id} item={cur} w={900} />
        <span>{cur.catTitle}</span>
      </Link>
      <div className="reel-dots">
        {items.map((it, k) => (
          <button type="button" key={it.id} className={k === i % n ? 'on' : ''} onClick={() => setI(k)} aria-label={it.title} />
        ))}
      </div>
    </>
  );
}

/* Работы: вкладки по категориям, компактная сетка, просмотр на месте */
export function Works({ cats, allLabel, openLabel }) {
  const [tab, setTab] = useState('all');
  const [open, setOpen] = useState(-1);
  const cat = cats.find((c) => c.id === tab);
  const list = cat
    ? cat.items.slice(0, 8)
    : [0, 1, 2, 3, 4, 5, 6, 7].flatMap((r) => cats.map((c) => c.items[r]).filter(Boolean)).slice(0, 8);
  const close = useCallback(() => setOpen(-1), []);
  const step = useCallback((d) => setOpen((o) => (o + d + list.length) % list.length), [list.length]);
  const pick = (id) => { setTab(id); setOpen(-1); };

  return (
    <>
      <div className="tabs">
        {[{ id: 'all', title: allLabel }, ...cats].map((c) => (
          <button type="button" key={c.id} className={tab === c.id ? 'on' : ''} onClick={() => pick(c.id)}>{c.title}</button>
        ))}
      </div>
      <div className="grid" key={tab}>
        {list.map((it, k) => (
          <button type="button" key={it.id} className="work card" style={{ animationDelay: `${k * 50}ms` }} onClick={() => setOpen(k)}>
            <Thumb item={it} w={700} />
            {(it.kind === 'video' || it.video) && <i className="play" />}
            <span>{it.title}</span>
          </button>
        ))}
      </div>
      {cat && <Link className="btn btn-ghost more" href={`/c/${cat.id}`}>{openLabel} ({cat.count})</Link>}
      {open >= 0 && list[open] && <Viewer item={list[open]} onClose={close} onStep={list.length > 1 ? step : undefined} />}
    </>
  );
}
