import Link from 'next/link';
import { notFound } from 'next/navigation';
import { loadPublic } from '../../../lib/server';
import { getLang } from '../../../lib/lang';
import { Header, Footer, theme } from '../../../components/Chrome';
import { Effects } from '../../../components/fx';
import { Gallery } from '../../../components/ui';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { cats } = await loadPublic(getLang());
  const c = cats.find((x) => x.id === params.id);
  return { title: c ? `${c.title} | DS Motion` : 'DS Motion' };
}

export default async function CategoryPage({ params }) {
  const lang = getLang();
  const { cats, S } = await loadPublic(lang);
  const c = cats.find((x) => x.id === params.id);
  if (!c) notFound();

  return (
    <div style={theme(S)} data-respect={S.respectMotion ? '1' : ''}>
      <Header S={S} lang={lang} cats={cats.map(({ id, title }) => ({ id, title }))} />
      <Effects />
      <main className="container cat-page">
        <Link href="/#works" className="back">
          ‹ {S.allWorks}
        </Link>
        <h1 className="cat-title">{c.title}</h1>
        {c.desc && <p className="lead">{c.desc}</p>}
        <Gallery items={c.items} groups={c.groups} allLabel={S.all} />
      </main>
      <Footer S={S} />
    </div>
  );
}
