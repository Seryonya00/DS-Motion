import Link from 'next/link';
import { loadPublic } from '../lib/server';
import { getLang } from '../lib/lang';
import { imageUrl, safeHref } from '../lib/shared';
import { Header, Footer, contactLinks, theme, visibleSections } from '../components/Chrome';
import { Thumb } from '../components/ui';
import { Arc, Blob3D, ContactForm, Effects, SideNav, Sparks } from '../components/fx';
import { Services } from '../components/Services';

export const dynamic = 'force-dynamic';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

function Offers({ list, button }) {
  return (
    <div className="offers">
      {list.map((p, i) => (
        <article key={i} className="offer" data-tilt data-reveal>
          {imageUrl(p.image) && <img src={imageUrl(p.image, 700)} alt="" loading="lazy" referrerPolicy="no-referrer" />}
          <h3>{p.title}</h3>
          {p.price && <b>{p.price}</b>}
          <p>{p.text}</p>
          {safeHref(p.url) && (
            <a className="btn btn-primary" href={safeHref(p.url)} {...ext}>{button}</a>
          )}
        </article>
      ))}
    </div>
  );
}

export default async function Home() {
  const lang = getLang();
  const { cats, featured, S, error } = await loadPublic(lang);
  const nav = visibleSections(S);
  const has = (id) => nav.some(([x]) => x === id);
  const links = contactLinks(S);
  const tg = safeHref(S.telegram);
  const wall = cats.flatMap((c) => c.items.slice(0, 8)).slice(0, 20);
  const hero = imageUrl(S.heroImage, 1400);
  const photo = imageUrl(S.aboutImage || S.avatarId, 700);
  const formOn = !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

  return (
    <div style={theme(S)}>
      <Header S={S} lang={lang} />
      <SideNav links={nav} />
      <Effects />
      <main>
        <section id="home" className="hero">
          <i className="grid-floor" aria-hidden="true" />
          <Sparks color={S.accent2} />
          <div className="container hero-in">
            <div className="hero-copy">
              <p className="kicker">{S.role}</p>
              <h1 className="hello" data-text={S.hello}>{S.hello}</h1>
              <h2>{S.headline}</h2>
              <p className="lead">{S.sub}</p>
              <div className="cta-row">
                <a className="btn btn-primary" href={tg || '#contact'} {...(tg ? ext : {})}>{S.btnContact}</a>
                <a className="btn btn-ghost" href="#works">{S.btnWorks}</a>
              </div>
            </div>
            <div className="hero-3d">
              <i className="hud h1" aria-hidden="true" /><i className="hud h2" aria-hidden="true" />
              {hero ? <img src={hero} alt="" className="hero-img" referrerPolicy="no-referrer" /> : <Blob3D color1={S.accent} color2={S.accent2} />}
            </div>
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div>
            {[0, 1].map((n) => (
              <span key={n}>{[...S.services, ...S.services].map((s, i) => <b key={i}>{s.title}</b>)}</span>
            ))}
          </div>
        </div>

        {has('works') && (
          <section id="works" className="section">
            <h2 className="title" data-reveal>{S.worksTitle}</h2>
            {featured.length ? <Arc items={featured} /> : <p className="empty">{S.empty}</p>}
            {wall.length > 5 && (
              <div className="wall" aria-hidden="true">
                {[wall.slice(0, Math.ceil(wall.length / 2)), wall.slice(Math.ceil(wall.length / 2))].map((row, r) => (
                  <div key={r} className={`wall-row r${r}`}>
                    {[...row, ...row, ...row].map((it, i) => (
                      <Link key={i} href={`/c/${it.catId}`} tabIndex={-1}><Thumb item={it} w={500} alt="" /></Link>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="container stats" aria-label="stats">
          {S.stats.map((s, i) => (
            <div key={i} className="stat" data-reveal><b data-count>{s.value}</b><span>{s.label}</span></div>
          ))}
        </section>

        {has('about') && (
          <section id="about" className="container section about">
            <i className="orb o1" /><i className="orb o2" /><i className="ring o3" />
            <h2 className="title outline" data-reveal>{S.aboutTitle}</h2>
            {photo && <img className="avatar" src={photo} alt={S.name} referrerPolicy="no-referrer" data-reveal />}
            <p className="about-text" data-reveal>{S.about}</p>
            <p className="about-loc">{S.name}, {S.location}</p>
            <ul className="skills">
              {S.skills.map((k, i) => (
                <li key={i} data-reveal style={{ '--level': `${Math.max(0, Math.min(100, Number(k.level) || 0))}%` }}>
                  <span>{k.name}</span><i className="bar"><i /></i>
                </li>
              ))}
            </ul>
          </section>
        )}

        {has('services') && (
          <section id="services" className="band">
            <div className="container">
              <h2 className="title" data-reveal>{S.servicesTitle}</h2>
              <Services list={S.services} />
            </div>
          </section>
        )}

        {has('projects') && (
          <section id="projects" className="container section">
            <h2 className="title" data-reveal>{S.projectsTitle}</h2>
            {!cats.length && <p className="empty">{error ? '…' : S.empty}</p>}
            <div className="stack">
              {cats.map((c, i) => (
                <article key={c.id} className="project" style={{ '--i': Math.min(i, 5) }}>
                  <div className="project-top">
                    <b>{String(i + 1).padStart(2, '0')}</b>
                    <div><h3>{c.title}</h3><small>{c.count} {S.count}</small></div>
                    <Link className="btn btn-ghost" href={`/c/${c.id}`}>{S.open}</Link>
                  </div>
                  <Link href={`/c/${c.id}`} className={`shots n${Math.min(3, c.items.length)}`}>
                    {[c.cover, ...c.items.filter((x) => x.id !== c.cover.id)].slice(0, 3).map((it) => (
                      <span key={it.id}><Thumb item={it} w={900} /></span>
                    ))}
                  </Link>
                </article>
              ))}
            </div>
          </section>
        )}

        {has('reviews') && (
          <section id="reviews" className="container section">
            <h2 className="title" data-reveal>{S.reviewsTitle}</h2>
            <div className="offers">
              {S.reviews.map((r, i) => (
                <blockquote key={i} className="offer" data-reveal data-tilt>
                  {imageUrl(r.image) && <img className="face" src={imageUrl(r.image, 200)} alt="" referrerPolicy="no-referrer" />}
                  <p>{r.text}</p>
                  {safeHref(r.url) ? <a href={safeHref(r.url)} {...ext}>{r.name}</a> : <cite>{r.name}</cite>}
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {has('pay') && (
          <section id="pay" className="container section center">
            <h2 className="title" data-reveal>{S.payTitle}</h2>
            <p className="lead">{S.payText}</p>
            <Offers list={S.payments} button={S.payBtn} />
          </section>
        )}

        {has('donate') && (
          <section id="donate" className="container section center donate">
            <h2 className="title" data-reveal>{S.donateTitle}</h2>
            <p className="lead">{S.donateText}</p>
            <Offers list={S.donate} button={S.donateBtn} />
          </section>
        )}

        {has('contact') && (
          <section id="contact" className="band contact">
            <i className="orb o1" /><i className="orb o2" />
            <div className="container contact-in">
              <div data-reveal>
                <h2 className="title">{S.contactTitle}</h2>
                <p>{S.contactText}</p>
                {S.email && <a className="mail" href={`mailto:${S.email}`}>{S.email}</a>}
                <div className="socials">
                  {links.map(([label, href]) => (
                    <a key={label} href={href} {...ext}>{label}<span>↗</span></a>
                  ))}
                </div>
              </div>
              {formOn && <ContactForm S={S} />}
            </div>
          </section>
        )}
      </main>
      <Footer S={S} />
    </div>
  );
}
