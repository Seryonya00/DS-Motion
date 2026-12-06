'use client';

import { useState } from 'react';
import { AOS_STYLES, DEFAULT_I18N, DEFAULT_SITE, LANGS, SECTIONS, imageUrl, localize, sortBy, src } from '../../lib/shared';

/* ---------- Вход ---------- */

export function Login({ configured }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) window.location.reload();
      else setErr(j.error || 'Не удалось войти');
    } catch {
      setErr('Нет связи с сервером');
    }
    setBusy(false);
  }

  return (
    <div className="a-login">
      <form onSubmit={submit} className="a-login-box">
        <h1>Админка</h1>
        {!configured && (
          <p className="a-err">
            Пароль не задан. Добавь переменную ADMIN_PASSWORD в настройках Vercel и задеплой заново.
          </p>
        )}
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Пароль"
          autoFocus
          autoComplete="current-password"
        />
        {err && <p className="a-err">{err}</p>}
        <button className="a-save" disabled={busy || !pw}>
          {busy ? 'Проверяю…' : 'Войти'}
        </button>
      </form>
    </div>
  );
}

/* ---------- Вспомогательное ---------- */

const countFiles = (f) => f.files.length + f.children.reduce((a, c) => a + countFiles(c), 0);

function Field({ label, value, onChange, textarea, hint, placeholder }) {
  return (
    <label className="a-field">
      <span>{label}</span>
      {textarea ? (
        <textarea rows={4} value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
      {hint && <em>{hint}</em>}
    </label>
  );
}

/* ---------- Картинка: загрузить с компьютера или вставить ссылку ---------- */

async function shrink(file) {
  const img = await createImageBitmap(file);
  let size = 1600;
  let q = 0.85;
  for (let n = 0; n < 8; n++) {
    const k = Math.min(1, size / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const data = c.toDataURL('image/webp', q);
    if (data.length < 850000) return data;
    size *= 0.8;
    q -= 0.05;
  }
  throw new Error('Картинка слишком большая');
}

function MediaField({ label, value, onChange, hint }) {
  const [state, setState] = useState('');
  async function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setState('Загружаю…');
    try {
      const r = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: await shrink(file) }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      onChange(j.url);
      setState('Загружено. Не забудь нажать «Сохранить».');
    } catch (err) {
      setState(String(err.message || 'Не удалось загрузить'));
    }
  }
  const url = imageUrl(value, 160);
  return (
    <div className="a-field">
      <span>{label}</span>
      <div className="a-media">
        <i className="a-thumb">{url && <img src={url} alt="" referrerPolicy="no-referrer" />}</i>
        <input type="text" value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="Ссылка на картинку или файл в Drive" />
        <label className="a-btn">
          Загрузить
          <input type="file" accept="image/*" onChange={pick} hidden />
        </label>
        <button type="button" className="a-btn" onClick={() => onChange('')}>Убрать</button>
      </div>
      {(state || hint) && <em>{state || hint}</em>}
    </div>
  );
}

/* ---------- 3D-модель GLB: загрузить файл или вставить ссылку ---------- */

const GLB_LIMIT = 650000;

function ModelField({ value, onChange }) {
  const [state, setState] = useState('');
  function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!/\.glb$/i.test(file.name)) return setState('Нужен файл формата .glb');
    if (file.size > GLB_LIMIT)
      return setState(`Файл ${Math.round(file.size / 1024)} КБ, а можно до ${Math.round(GLB_LIMIT / 1024)} КБ. Сожмите модель (gltf.report, Draco) или вставьте ссылку на .glb.`);
    setState('Загружаю…');
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = String(reader.result).replace(/^data:[^;]*;base64,/, 'data:model/gltf-binary;base64,');
        const r = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data }),
        });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error);
        onChange(j.url);
        setState('Загружено. Не забудь нажать «Сохранить».');
      } catch (err) {
        setState(String(err.message || 'Не удалось загрузить'));
      }
    };
    reader.readAsDataURL(file);
  }
  return (
    <div className="a-field">
      <span>3D-модель (файл .glb)</span>
      <div className="a-media" style={{ gridTemplateColumns: '1fr auto auto auto' }}>
        <input type="text" value={value === 'off' ? '' : value || ''} onChange={(e) => onChange(e.target.value)} placeholder="Путь /models/имя.glb, ссылка https://…/model.glb или загрузите файл" />
        <label className="a-btn">
          Загрузить .glb
          <input type="file" accept=".glb,model/gltf-binary" onChange={pick} hidden />
        </label>
        <button type="button" className="a-btn" onClick={() => onChange('')}>По умолчанию</button>
        <button type="button" className="a-btn" onClick={() => onChange('off')}>Убрать</button>
      </div>
      <em>{state || 'Загрузка через админку: файл до 650 КБ. Большие модели лежат в папке public/models репозитория на GitHub: впишите сюда путь вида /models/имя.glb. «По умолчанию» вернёт вашу голову /models/head.glb, «Убрать» отключит модель.'}</em>
    </div>
  );
}

function Translations({ o, set, desc }) {
  return (
    <>
      <p className="a-muted">Основное название пишется по-русски в строке выше и подставляется на всех языках. Здесь можно задать отдельно английский и украинский: пока поле пустое, берётся русский текст.</p>
      {[['', 'на английском'], ['_uk', 'на украинском']].map(([sfx, name]) => (
        <div key={name} className="a-more-pair">
          <Field label={`Название ${name}`} value={o[`title${sfx}`]} placeholder={o.title_ru} onChange={(v) => set({ [`title${sfx}`]: v })} />
          {desc && <Field label={`Описание ${name}`} textarea value={o[`description${sfx}`]} placeholder={o.description_ru} onChange={(v) => set({ [`description${sfx}`]: v })} />}
        </div>
      ))}
    </>
  );
}

/* ---------- Дерево папок ---------- */

function FileRow({ file, siblingIds, topId, ctx }) {
  const { s, setFile, move, setCover } = ctx;
  const o = s.files[file.id] || {};
  const isCover = topId && s.folders[topId]?.cover === file.id;
  const [more, setMore] = useState(false);
  return (
    <>
    <div className={`a-row a-file${o.hidden ? ' off' : ''}`}>
      <span className="a-thumb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl(o.preview, 120) || src(file, 120)} alt="" loading="lazy" referrerPolicy="no-referrer" />
      </span>
      <input
        className="a-title"
        value={o.title_ru ?? ''}
        placeholder={o.title || file.title}
        title="Название по-русски (подставится на всех языках)"
        onChange={(e) => setFile(file.id, { title_ru: e.target.value })}
      />
      <span className="a-kind">{file.kind === 'video' ? 'видео' : 'фото'}</span>
      <button
        type="button"
        className={`a-btn${o.featured ? ' on' : ''}`}
        title="Показывать на первом экране"
        onClick={() => setFile(file.id, { featured: !o.featured })}
      >
        ★
      </button>
      {topId && (
        <button
          type="button"
          className={`a-btn${isCover ? ' on' : ''}`}
          title="Сделать обложкой категории"
          onClick={() => setCover(topId, isCover ? '' : file.id)}
        >
          Обложка
        </button>
      )}
      <button
        type="button"
        className="a-btn"
        title={o.hidden ? 'Показать на сайте' : 'Скрыть с сайта'}
        onClick={() => setFile(file.id, { hidden: !o.hidden })}
      >
        {o.hidden ? 'Скрыто' : 'Видно'}
      </button>
      <button type="button" className="a-btn" onClick={() => move('file', siblingIds, file.id, -1)} aria-label="Выше">
        ↑
      </button>
      <button type="button" className="a-btn" onClick={() => move('file', siblingIds, file.id, 1)} aria-label="Ниже">
        ↓
      </button>
      <button type="button" className={`a-btn${more ? ' on' : ''}`} onClick={() => setMore(!more)}>Превью и видео</button>
    </div>
    {more && (
      <div className="a-more">
        <MediaField label="Своё превью" value={o.preview} onChange={(v) => setFile(file.id, { preview: v })} />
        <Field label="Ролик вместо картинки (YouTube, Drive или .mp4)" value={o.video} onChange={(v) => setFile(file.id, { video: v })} />
        <Translations o={o} set={(p) => setFile(file.id, p)} />
      </div>
    )}
    </>
  );
}

function FolderNode({ folder, depth, topId, siblingIds, ctx }) {
  const { s, setFolder, move } = ctx;
  const [open, setOpen] = useState(false);
  const o = s.folders[folder.id] || {};
  const kids = sortBy(folder.children, s.folders);
  const files = sortBy(folder.files, s.files);
  const kidIds = kids.map((k) => k.id);
  const fileIds = files.map((f) => f.id);
  const total = countFiles(folder);

  return (
    <div className="a-node" style={{ marginLeft: depth ? 18 : 0 }}>
      <div className={`a-row a-folder${o.hidden ? ' off' : ''}`}>
        <button type="button" className="a-toggle" onClick={() => setOpen(!open)} aria-label="Раскрыть">
          {open ? '▾' : '▸'}
        </button>
        <input
          className="a-title"
          value={o.title_ru ?? ''}
          placeholder={o.title || folder.name}
          title="Название по-русски (подставится на всех языках)"
          onChange={(e) => setFolder(folder.id, { title_ru: e.target.value })}
        />
        <span className="a-kind">{total} шт.</span>
        <button
          type="button"
          className="a-btn"
          title={o.hidden ? 'Показать на сайте' : 'Скрыть с сайта'}
          onClick={() => setFolder(folder.id, { hidden: !o.hidden })}
        >
          {o.hidden ? 'Скрыта' : 'Видна'}
        </button>
        <button type="button" className="a-btn" onClick={() => move('folder', siblingIds, folder.id, -1)} aria-label="Выше">
          ↑
        </button>
        <button type="button" className="a-btn" onClick={() => move('folder', siblingIds, folder.id, 1)} aria-label="Ниже">
          ↓
        </button>
      </div>
      {open && (
        <div className="a-more">
          {depth === 0 && (
            <>
              <textarea className="a-desc" rows={2} placeholder="Описание категории по-русски (подставится на всех языках)" value={o.description_ru ?? ''}
                onChange={(e) => setFolder(folder.id, { description_ru: e.target.value })} />
              <MediaField label="Своя обложка категории" value={o.preview} onChange={(v) => setFolder(folder.id, { preview: v })} />
            </>
          )}
          <Translations o={o} set={(p) => setFolder(folder.id, p)} desc={depth === 0} />
        </div>
      )}
      {open && (
        <div className="a-children">
          {kids.map((k) => (
            <FolderNode key={k.id} folder={k} depth={depth + 1} topId={topId || folder.id} siblingIds={kidIds} ctx={ctx} />
          ))}
          {files.map((f) => (
            <FileRow key={f.id} file={f} siblingIds={fileIds} topId={topId || folder.id} ctx={ctx} />
          ))}
          {!kids.length && !files.length && <p className="a-muted">В папке пока нет фото и видео.</p>}
        </div>
      )}
    </div>
  );
}

/* ---------- Тексты и картинки по языкам ---------- */

const UI_KEYS = Object.keys(DEFAULT_I18N.ru).filter((k) => /^(nav|btn|form|pay|donate|contact|all|open|count|empty|brief)|Title$/.test(k));

const LISTS = [
  ['services', 'Услуги (с превью или роликом)', 'Добавить услугу', [['title', 'Название'], ['text', 'Описание', 'area'], ['image', 'Картинка-превью', 'media'], ['video', 'Ролик: YouTube, Drive или .mp4']]],
  ['stats', 'Цифры', 'Добавить цифру', [['value', 'Число'], ['label', 'Подпись']]],
  ['skills', 'Программы', 'Добавить программу', [['name', 'Название'], ['level', 'Уровень от 0 до 100']]],
  ['payments', 'Оплата заказов', 'Добавить способ оплаты', [['title', 'Название'], ['price', 'Цена'], ['text', 'Описание', 'area'], ['url', 'Ссылка на оплату (https://…)'], ['image', 'Картинка', 'media']]],
  ['donate', 'Донат (пожертвования)', 'Добавить ссылку для доната', [['title', 'Название'], ['text', 'Описание', 'area'], ['url', 'Ссылка на донат (https://…)'], ['image', 'Картинка', 'media']]],
  ['reviews', 'Отзывы клиентов', 'Добавить отзыв', [['name', 'Клиент'], ['text', 'Отзыв', 'area'], ['url', 'Ссылка на оригинал отзыва'], ['image', 'Фото', 'media']]],
];

function SiteForm({ s, update }) {
  const [lang, setLang] = useState('en');
  const en = lang === 'en';
  const shown = localize(s, lang);
  const own = en ? s.site : s.i18n[lang];
  const target = (n) => (en ? n.site : n.i18n[lang]);
  const set = (k, v) => update((n) => (target(n)[k] = v));
  const field = (k, label, extra = {}) => (
    <Field key={k} label={label} value={own[k]} placeholder={en ? '' : shown[k]} onChange={(v) => set(k, v)} {...extra} />
  );
  const image = (k, label, hint) => (
    <MediaField label={label} value={own[k]} onChange={(v) => set(k, v)} hint={hint || (en ? '' : 'Пусто = как в английской версии')} />
  );
  const editList = (key, fn) =>
    update((n) => {
      const t = target(n);
      if (!t[key]?.length && !en)
        t[key] = shown[key].map((row) => ({ ...row, ...('image' in row ? { image: '' } : {}), ...('video' in row ? { video: '' } : {}), ...('url' in row ? { url: '' } : {}), ...('value' in row ? { value: '' } : {}) }));
      fn(t[key] || (t[key] = []), n);
    });

  return (
    <section className="a-body a-form">
      <div className="a-tabs">
        {LANGS.map(([code, label]) => (
          <button type="button" key={code} className={`a-btn big${lang === code ? ' on' : ''}`} onClick={() => setLang(code)}>{label}</button>
        ))}
      </div>
      <p className="a-muted">
        {en ? 'Это основная версия. Ссылки, картинки и списки отсюда действуют и для других языков, пока там не заполнено своё.'
          : 'Заполни только то, что должно отличаться на этом языке. Серый текст в пустом поле показывает, что сейчас на сайте.'}
      </p>

      <h2>Главный экран</h2>
      {en && field('brand', 'Логотип (название)')}
      {field('hello', 'Крупный заголовок')}
      {field('headline', 'Заголовок о себе')}
      {field('sub', 'Подзаголовок', { textarea: true })}
      {image('heroImage', 'Картинка вместо 3D-фигуры', 'Лучше PNG без фона, например твой 3D-рендер. Пусто = анимированная 3D-фигура.')}

      <h2>Обо мне</h2>
      {field('name', 'Имя')}
      {field('role', 'Профессия')}
      {field('location', 'Город')}
      {field('about', 'Текст', { textarea: true })}
      {image('aboutImage', 'Фото или аватар')}

      {LISTS.map(([key, title, add, fields]) => (
        <div key={key}>
          <h2>{title}</h2>
          {shown[key].map((row, i) => (
            <div className="a-svc" key={i}>
              {fields.map(([f, label, type]) => {
                const value = en ? row[f] : own[key]?.[i]?.[f];
                const change = (v) => editList(key, (arr) => (arr[i][f] = v));
                return type === 'media' ? (
                  <MediaField key={f} label={label} value={value} onChange={change} />
                ) : (
                  <Field key={f} label={label} textarea={type === 'area'} value={value} placeholder={row[f]} onChange={change} />
                );
              })}
              <button type="button" className="a-btn" onClick={() => editList(key, (arr) => arr.splice(i, 1))}>Удалить</button>
            </div>
          ))}
          <button type="button" className="a-btn"
            onClick={() => editList(key, (arr) => arr.push(Object.fromEntries(fields.map(([f]) => [f, f === 'title' || f === 'name' ? 'New' : '']))))}>
            {add}
          </button>
          {!en && own[key]?.length > 0 && (
            <button type="button" className="a-btn" onClick={() => set(key, [])}>Вернуть как было</button>
          )}
        </div>
      ))}

      <h2>Надписи на кнопках, в меню и разделах</h2>
      {UI_KEYS.filter((k) => k in DEFAULT_SITE).map((k) => field(k, DEFAULT_SITE[k]))}

      {en && (
        <>
          <h2>Контакты и ссылки</h2>
          {field('telegram', 'Telegram', { placeholder: '@username или https://t.me/username' })}
          {field('email', 'Email')}
          {field('fiverr', 'Fiverr')}
          {field('freelancehunt', 'Freelancehunt')}
          {field('instagram', 'Instagram')}
          {field('behance', 'Behance')}

          <h2>3D-модель и анимации при прокрутке</h2>
          <ModelField value={s.site.model} onChange={(v) => set('model', v)} />
          <div className="a-field">
            <span>Где показывать модель</span>
            <div className="a-checks">
              {[['hero', 'В первом экране'], ['float', 'Летит рядом со страницей']].map(([k, label]) => (
                <button type="button" key={k} className={`a-btn${(s.site.modelMode || 'hero') === k ? ' on' : ''}`} onClick={() => set('modelMode', k)}>{label}</button>
              ))}
            </div>
            <em>В режиме «Летит» модель плывёт вниз вместе со страницей (на телефоне скрыта).</em>
          </div>
          <div className="a-field">
            <span>Как двигается модель</span>
            <div className="a-checks">
              {[['cursor', 'Смотрит на курсор'], ['scroll', 'Чуть поворачивается при прокрутке'], ['slow', 'Медленно вращается сама'], ['still', 'Неподвижно']].map(([k, label]) => (
                <button type="button" key={k} className={`a-btn${(s.site.modelMove || 'cursor') === k ? ' on' : ''}`} onClick={() => set('modelMove', k)}>{label}</button>
              ))}
            </div>
            <em>«Смотрит на курсор»: если в модели голова отдельной частью, тело стоит на месте, а голова поворачивается к мышке или пальцу. Если модель цельная, поворачивается вся. На телефоне курсора нет, там она реагирует на прокрутку. Мышкой модель крутить нельзя.</em>
            <button type="button" className={`a-btn${s.site.modelFlip ? ' on' : ''}`} onClick={() => set('modelFlip', s.site.modelFlip ? '' : '1')}>
              Отзеркалить поворот: {s.site.modelFlip ? 'да' : 'нет'}
            </button>
            <em>Если модель отворачивается от курсора, а не смотрит на него, включите эту кнопку.</em>
          </div>
          <label className="a-field">
            <span>Начальный поворот: {s.site.modelAngle || 0}°</span>
            <input type="range" min="0" max="360" step="5" value={Number(s.site.modelAngle) || 0} onChange={(e) => set('modelAngle', e.target.value)} />
            <em>Каким боком модель стоит вначале. Подберите, чтобы она смотрела как нужно.</em>
          </label>
          <div className="a-field">
            <span>Анимация блоков при прокрутке (AOS)</span>
            <div className="a-checks">
              {AOS_STYLES.map(([k, label]) => (
                <button type="button" key={k} className={`a-btn${(s.site.aosStyle || 'fade-up') === k ? ' on' : ''}`} onClick={() => set('aosStyle', k)}>{label}</button>
              ))}
            </div>
          </div>

          <div className="a-field">
            <span>Системная настройка «отключить анимации»</span>
            <button type="button" className={`a-btn${s.site.respectMotion ? ' on' : ''}`} onClick={() => set('respectMotion', s.site.respectMotion ? '' : '1')}>
              Учитывать её: {s.site.respectMotion ? 'да' : 'нет'}
            </button>
            <em>Если «нет», анимации и движение модели работают у всех. Если «да», у людей с включённым «уменьшить анимацию» в системе сайт будет статичным.</em>
          </div>

          <h2>Цвета</h2>
          {['accent', 'accent2'].map((k, i) => (
            <label className="a-field" key={k}>
              <span>{i ? 'Второй цвет' : 'Основной цвет'}</span>
              <input type="color" value={s.site[k] || DEFAULT_SITE[k]} onChange={(e) => set(k, e.target.value)} />
            </label>
          ))}

          <h2>Разделы на главной</h2>
          <div className="a-checks">
            {SECTIONS.map(([id, key]) => {
              const off = s.site.hidden.includes(id);
              return (
                <button type="button" key={id} className={`a-btn${off ? '' : ' on'}`}
                  onClick={() => set('hidden', off ? s.site.hidden.filter((x) => x !== id) : [...s.site.hidden, id])}>
                  {DEFAULT_I18N.ru[key]}: {off ? 'скрыт' : 'виден'}
                </button>
              );
            })}
          </div>
          <p className="a-muted">Оплата, донат и отзывы появляются на сайте, когда в них добавлена хотя бы одна запись.</p>
        </>
      )}
    </section>
  );
}

/* ---------- Панель ---------- */

export function Panel({ tree, initial, error, hasKV }) {
  const [s, setS] = useState(initial);
  const [tab, setTab] = useState('works');
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const update = (fn) => {
    setS((prev) => {
      const n = JSON.parse(JSON.stringify(prev));
      fn(n);
      return n;
    });
    setDirty(true);
    setMsg('');
  };

  const setFolder = (id, patch) => update((n) => (n.folders[id] = { ...(n.folders[id] || {}), ...patch }));
  const setFile = (id, patch) => update((n) => (n.files[id] = { ...(n.files[id] || {}), ...patch }));
  const setCover = (topId, fileId) => update((n) => (n.folders[topId] = { ...(n.folders[topId] || {}), cover: fileId }));

  const move = (kind, ids, id, dir) => {
    const i = ids.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    update((n) => {
      const arr = [...ids];
      [arr[i], arr[j]] = [arr[j], arr[i]];
      const m = kind === 'folder' ? n.folders : n.files;
      arr.forEach((x, k) => {
        m[x] = { ...(m[x] || {}), order: k };
      });
    });
  };

  const ctx = { s, setFolder, setFile, setCover, move };

  async function save() {
    setBusy(true);
    setMsg('');
    try {
      const r = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        setDirty(false);
        setMsg('Сохранено. Сайт обновлён.');
      } else setMsg(j.error || 'Не удалось сохранить');
    } catch {
      setMsg('Нет связи с сервером');
    }
    setBusy(false);
  }

  async function sync() {
    if (dirty && !window.confirm('Есть несохранённые изменения. Они пропадут после обновления. Продолжить?')) return;
    setBusy(true);
    setMsg('Читаю Google Drive…');
    try {
      const r = await fetch('/api/admin/sync', { method: 'POST' });
      const j = await r.json().catch(() => ({}));
      if (r.ok) window.location.reload();
      else {
        setMsg(j.error || 'Не удалось синхронизировать');
        setBusy(false);
      }
    } catch {
      setMsg('Нет связи с сервером');
      setBusy(false);
    }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.reload();
  }

  const tops = sortBy(tree.children, s.folders);
  const topIds = tops.map((t) => t.id);

  return (
    <div className="a-wrap">
      <header className="a-top">
        <strong>DS Motion · админка</strong>
        <nav>
          <button className={tab === 'works' ? 'on' : ''} onClick={() => setTab('works')}>
            Категории и работы
          </button>
          <button className={tab === 'site' ? 'on' : ''} onClick={() => setTab('site')}>
            Сайт: тексты, картинки, оплата
          </button>
        </nav>
        <span className="a-spacer" />
        <a href="/" target="_blank" rel="noopener noreferrer" className="a-link">
          Открыть сайт
        </a>
        <button className="a-link" onClick={logout}>
          Выйти
        </button>
      </header>

      {!hasKV && (
        <p className="a-warn">
          Хранилище Upstash Redis не подключено: на Vercel настройки не сохранятся. Как подключить, написано в README.
        </p>
      )}
      {error && (
        <p className="a-warn">
          Не удалось прочитать Google Drive: {error}. Проверь GOOGLE_API_KEY и что папка открыта по ссылке.
        </p>
      )}

      {tab === 'works' && (
        <section className="a-body">
          <div className="a-intro">
            <p>
              Каждая папка в Google Drive становится категорией на сайте, вложенные папки подкатегориями. Чтобы добавить
              категорию или работу, создай папку или загрузи файл в Drive и нажми «Синхронизировать».
            </p>
            <button className="a-btn big" onClick={sync} disabled={busy}>
              Синхронизировать с Drive
            </button>
          </div>
          {tops.length === 0 && !error && <p className="a-muted">В папке Drive пока нет подпапок и файлов.</p>}
          {tops.map((t) => (
            <FolderNode key={t.id} folder={t} depth={0} topId="" siblingIds={topIds} ctx={ctx} />
          ))}
        </section>
      )}

      {tab === 'site' && <SiteForm s={s} update={update} />}

      <div className="a-bar">
        <span className={dirty ? 'a-dirty' : 'a-ok'}>{msg || (dirty ? 'Есть несохранённые изменения' : 'Всё сохранено')}</span>
        <button className="a-save" onClick={save} disabled={busy || !dirty}>
          {busy ? 'Сохраняю…' : 'Сохранить'}
        </button>
      </div>
    </div>
  );
}
