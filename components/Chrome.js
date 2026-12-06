import Link from 'next/link';
import { SECTIONS, safeHref } from '../lib/shared';
import { LangSwitch, Menu } from './fx';
import { Palette } from './Palette';

export function contactLinks(S) {
  return [
    ['Telegram', S.telegram],
    ['Fiverr', S.fiverr],
    ['Freelancehunt', S.freelancehunt],
    ['Instagram', S.instagram],
    ['Behance', S.behance],
  ]
    .map(([label, v]) => [label, safeHref(v)])
    .filter(([, v]) => v);
}

export function visibleSections(S) {
  const needs = { reviews: S.reviews, pay: S.payments, donate: S.donate };
  return [
    ['home', S.navHome],
    ...SECTIONS.filter(([id]) => !S.hidden.includes(id) && (!(id in needs) || needs[id].length)).map(([id, key]) => [id, S[key]]),
  ];
}

export function Header({ S, lang, cats = [] }) {
  const links = visibleSections(S);
  const tg = safeHref(S.telegram);
  return (
    <>
      <header className="hdr">
        <div className="container hdr-in">
          <Link href="/" className="logo">{S.brand}</Link>
          <nav className="top-links">
            {links.slice(1, 6).map(([id, label]) => (
              <Link key={id} href={`/#${id}`}>{label}</Link>
            ))}
          </nav>
          <Palette
            label={S.formSearch}
            entries={[
              ...links.map(([id, label]) => [label, `/#${id}`]),
              ...cats.map((c) => [c.title, `/c/${c.id}`]),
              ...contactLinks(S),
            ]}
          />
          <LangSwitch lang={lang} />
          <a className="btn btn-small" href={tg || '/#contact'} {...(tg ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {S.btnContact}
          </a>
          <Menu links={links} />
        </div>
      </header>
      {tg && (
        <a className="tg" href={tg} target="_blank" rel="noopener noreferrer" aria-label="Telegram">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M21.5 3.2 2.8 10.6c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.5 4.7 3.5c.6.4 1.5.1 1.6-.6l3.1-15.7c.2-1-.6-1.7-1.4-1.4ZM9.8 14.1l8.4-6.3-6.8 7.5-.4 3.1-1.2-4.3Z" /></svg>
        </a>
      )}
    </>
  );
}

export function Footer({ S }) {
  return (
    <footer className="ftr">
      <div className="container ftr-in">
        <span>© {new Date().getFullYear()} {S.name}</span>
        <span className="ftr-links">
          {contactLinks(S).map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer">{label}</a>
          ))}
        </span>
      </div>
    </footer>
  );
}

export const theme = (S) => {
  const ok = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
  return { '--violet': ok(S.accent, '#e5232f'), '--pink': ok(S.accent2, '#ff7a70') };
};
