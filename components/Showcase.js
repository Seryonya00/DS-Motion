'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { calm } from '../lib/shared';
import { Thumb, Viewer } from './ui';

/* Сменяющиеся избранные работы в карточке первого экрана */
export function Reel({ items }) {
  const [i, setI] = useState(0);
  const n = items.length;
  useEffect(() => {
    if (n < 2 || calm()) return undefined;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 3800);
    return () => clearTimeout(t);
  }, [i, n]);
  if (!n) return null;
  const cur = items[i % n];
  return (
    <>
      <Link href={`/c/${cur.catId}`} className="reel">
        <Thumb key={`bg${cur.id}`} item={cur} w={500} alt="" className="reel-bg" />
        <Thumb key={cur.id} item={cur} w={1200} className="reel-img" />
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

  const rail = useRef(null);
  const drag = useRef({ on: false, x: 0, left: 0, moved: false });
  const [edge, setEdge] = useState({ l: false, r: false });
  const measure = useCallback(() => {
    const el = rail.current;
    if (el) setEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(rail.current);
    Array.from(rail.current.children).forEach((c) => ro.observe(c));
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, cats]);
  const slide = (d) => rail.current?.scrollBy({ left: d * Math.max(180, rail.current.clientWidth * 0.7), behavior: 'smooth' });
  const down = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag.current = { on: true, x: e.clientX, left: rail.current.scrollLeft, moved: false };
  };
  const move = (e) => {
    const d = drag.current;
    if (!d.on) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 5) d.moved = true;
    if (d.moved) rail.current.scrollLeft = d.left - dx;
  };
  const up = () => { drag.current.on = false; };
  const stopClick = (e) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };

  return (
    <>
      <div className="tabs-wrap">
        <button type="button" className="tabs-arrow" onClick={() => slide(-1)} disabled={!edge.l} aria-label="←" hidden={!edge.l && !edge.r}>‹</button>
        <div className="tabs" ref={rail} onScroll={measure} onPointerDown={down} onPointerMove={move} onPointerUp={up}
          onPointerLeave={up} onClickCapture={stopClick}>
          {[{ id: 'all', title: allLabel }, ...cats].map((c) => (
            <button type="button" key={c.id} className={tab === c.id ? 'on' : ''} onClick={(e) => {
              pick(c.id);
              e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
            }}>{c.title}</button>
          ))}
        </div>
        <button type="button" className="tabs-arrow" onClick={() => slide(1)} disabled={!edge.r} aria-label="→" hidden={!edge.l && !edge.r}>›</button>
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
