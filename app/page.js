import { loadPublic } from '../lib/server';
import { getLang } from '../lib/lang';
import { aosStyle, imageUrl, modelUrl, safeHref } from '../lib/shared';
import { Header, Footer, contactLinks, theme, visibleSections } from '../components/Chrome';
import { Blob3D, ContactForm, Effects, Model3D, SideNav } from '../components/fx';
import { Services } from '../components/Services';
import { Reel, Works } from '../components/Showcase';
import { Brief } from '../components/Brief';

export const dynamic = 'force-dynamic';

const ext = { target: '_blank', rel: 'noopener noreferrer' };

function Offers({ list, button, aos }) {
  return (
    <div className="offers">
      {list.map((p, i) => (
        <article key={i} className="offer card" data-aos={aos}>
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
  const hero = imageUrl(S.heroImage, 1400);
  const aos = aosStyle(S.aosStyle);
  const model = modelUrl(S.model);
  const photo = imageUrl(S.aboutImage || S.avatarId, 700);
  const formOn = !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

  return (
    <div style={theme(S)} data-respect={S.respectMotion ? '1' : ''}>
      <Header S={S} lang={lang} cats={cats.map(({ id, title }) => ({ id, title }))} />
      <SideNav links={nav} />
      {model && S.modelMode === 'float' && <Model3D src={model} mode="float" move={S.modelMove} angle={S.modelAngle} flip={!!S.modelFlip} />}
      <Effects />
      <main>
        <section id="home" className="container bento">
          <div className="card intro">
            <span className="tag live">{S.role}</span>
            <h1>{S.hello}</h1>
            <h2>{S.headline}</h2>
            <p>{S.sub}</p>
            <div className="cta-row">
              <a className="btn btn-primary" href={tg || '#contact'} {...(tg ? ext : {})}>{S.btnContact}</a>
              <a className="btn btn-ghost" href="#works">{S.btnWorks}</a>
            </div>
          </div>
          <div className="card object">
            {model && S.modelMode !== 'float' ? (
              <Model3D src={model} mode="hero" move={S.modelMove} angle={S.modelAngle} flip={!!S.modelFlip} fallback={<Blob3D color1={S.accent} color2={S.accent2} />} />
            ) : hero ? (
              <img src={hero} alt="" className="hero-img" referrerPolicy="no-referrer" />
            ) : (
              <Blob3D color1={S.accent} color2={S.accent2} />
            )}
          </div>
          <div className="card showcase">
            <Reel items={featured.slice(0, 6)} />
          </div>
          <div className="card stats">
            {S.stats.map((x, i) => (
              <div key={i} className="stat"><b data-count className={String(x.value).length > 7 ? 'long' : ''}>{x.value}</b><span>{x.label}</span></div>
            ))}
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div>
            {[0, 1].map((n) => (
              <span key={n}>{[...S.services, ...S.services].map((x, i) => <b key={i}>{x.title}</b>)}</span>
            ))}
          </div>
        </div>

        {has('works') && (
          <section id="works" className="container section">
            <div className="head" data-aos={aos}><span className="tag">{S.navWorks}</span><h2 className="title">{S.worksTitle}</h2></div>
            {cats.length ? <div data-aos={aos}><Works cats={cats} allLabel={S.all} openLabel={S.open} /></div> : <p className="empty">{error ? '…' : S.empty}</p>}
          </section>
        )}

        {has('about') && (
          <section id="about" className="container section">
            <div className="head" data-aos={aos}><span className="tag">{S.navAbout}</span><h2 className="title">{S.aboutTitle}</h2></div>
            <div className="about">
              <div className="card about-text" data-aos={aos}>
                {photo && <img className="avatar" src={photo} alt={S.name} referrerPolicy="no-referrer" />}
                <p>{S.about}</p>
                <small>{S.name}, {S.location}</small>
              </div>
              <ul className="card skills" data-reveal data-aos={aos}>
                {S.skills.map((k, i) => {
                  const level = Math.max(0, Math.min(100, Number(k.level) || 0));
                  return (
                    <li key={i} style={{ '--level': `${level}%` }}>
                      <span>{k.name}<em>{level}%</em></span><i className="bar"><i /></i>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}

        {has('services') && (
          <section id="services" className="container section">
            <div className="head" data-aos={aos}><span className="tag">{S.navServices}</span><h2 className="title">{S.servicesTitle}</h2></div>
            <div data-aos={aos}><Services list={S.services} /></div>
          </section>
        )}

        {has('brief') && (
          <section id="brief" className="container section">
            <div className="head" data-aos={aos}><span className="tag">{S.navBrief}</span><h2 className="title">{S.briefTitle}</h2></div>
            <p className="sub">{S.briefText}</p>
            <div data-aos={aos}><Brief S={S} telegram={tg} /></div>
          </section>
        )}

        {has('reviews') && (
          <section id="reviews" className="container section">
            <div className="head" data-aos={aos}><span className="tag">{S.navReviews}</span><h2 className="title">{S.reviewsTitle}</h2></div>
            <div className="offers">
              {S.reviews.map((r, i) => (
                <blockquote key={i} className="offer card" data-aos={aos}>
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
            <div className="head" data-aos={aos}><span className="tag">{S.navPay}</span><h2 className="title">{S.payTitle}</h2></div>
            <p className="sub">{S.payText}</p>
            <Offers list={S.payments} button={S.payBtn} aos={aos} />
          </section>
        )}

        {has('donate') && (
          <section id="donate" className="container section center">
            <div className="head" data-aos={aos}><span className="tag">{S.navDonate}</span><h2 className="title">{S.donateTitle}</h2></div>
            <p className="sub">{S.donateText}</p>
            <Offers list={S.donate} button={S.donateBtn} aos={aos} />
          </section>
        )}

        {has('contact') && (
          <section id="contact" className="container section">
            <div className="card contact" data-aos={aos}>
              <div>
                <span className="tag">{S.navContact}</span>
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
