'use client';

import { useState } from 'react';

/* Конструктор заказа: собирает готовое сообщение и открывает Telegram */
export function Brief({ S, telegram }) {
  const times = S.briefTimes.split(';').map((x) => x.trim()).filter(Boolean);
  const [picked, setPicked] = useState([]);
  const [when, setWhen] = useState('');
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState(false);
  const names = S.services.map((s) => s.title);
  const chosen = names.filter((_, k) => picked.includes(k));
  const text = [
    S.briefHello,
    ...chosen.map((n) => `• ${n}`),
    when && `${S.briefWhen}: ${when}`,
    details.trim() && `${S.briefDetails}: ${details.trim()}`,
  ].filter(Boolean).join('\n');
  const user = telegram.match(/^https:\/\/t\.me\/(\w{4,})\/?$/)?.[1];
  const toggle = (k) => { setCopied(false); setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k])); };

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="brief">
      <div className="card brief-form">
        <h4>{S.briefService}</h4>
        <div className="chips">
          {names.map((n, k) => (
            <button type="button" key={k} className={`chip${picked.includes(k) ? ' on' : ''}`} aria-pressed={picked.includes(k)} onClick={() => toggle(k)}>{n}</button>
          ))}
        </div>
        <h4>{S.briefWhen}</h4>
        <div className="chips">
          {times.map((t) => (
            <button type="button" key={t} className={`chip${when === t ? ' on' : ''}`} aria-pressed={when === t} onClick={() => { setCopied(false); setWhen(when === t ? '' : t); }}>{t}</button>
          ))}
        </div>
        <textarea rows={3} maxLength={800} value={details} placeholder={S.briefDetails} aria-label={S.briefDetails}
          onChange={(e) => { setCopied(false); setDetails(e.target.value); }} />
      </div>
      <div className="card brief-out">
        <pre>{text}</pre>
        {user && (
          <a className="btn btn-primary" href={`https://t.me/${user}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">{S.briefSend}</a>
        )}
        <button type="button" className="btn btn-ghost" onClick={copy}>{copied ? S.briefCopied : S.briefCopy}</button>
      </div>
    </div>
  );
}
