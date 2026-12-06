'use client';

import { useEffect, useState } from 'react';

/* Быстрый поиск по сайту: кнопка или Ctrl+K */
export function Palette({ label, entries }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const list = entries.filter(([name]) => name.toLowerCase().includes(q.trim().toLowerCase()));

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
        e.preventDefault();
        setOpen((v) => !v);
        setQ('');
        setI(0);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const go = (entry) => {
    if (!entry) return;
    setOpen(false);
    if (entry[1].startsWith('http') || entry[1].startsWith('mailto:')) window.open(entry[1], '_blank', 'noopener');
    else window.location.assign(entry[1]);
  };
  const keys = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setI((v) => (v + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % (list.length || 1));
    }
    if (e.key === 'Enter') go(list[i]);
  };

  return (
    <>
      <button type="button" className="find" onClick={() => { setOpen(true); setQ(''); setI(0); }} aria-label={label}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
        <kbd>Ctrl K</kbd>
      </button>
      {open && (
        <div className="pal" onClick={() => setOpen(false)}>
          <div className="pal-box" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
            <input autoFocus value={q} placeholder={label} aria-label={label} onKeyDown={keys}
              onChange={(e) => { setQ(e.target.value); setI(0); }} />
            <ul>
              {list.map((entry, k) => (
                <li key={entry[1]}>
                  <button type="button" className={k === i ? 'on' : ''} onMouseEnter={() => setI(k)} onClick={() => go(entry)}>
                    {entry[0]}<span>→</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
