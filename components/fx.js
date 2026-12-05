'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LANGS } from '../lib/shared';
import { Thumb } from './ui';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Объёмные жидкие шары: настоящий 3D на WebGL без сторонних библиотек */
const FRAG = `
precision mediump float;
uniform vec2 r, m; uniform float t; uniform vec3 c1, c2;
float sm(float a, float b, float k){ float h=clamp(.5+.5*(b-a)/k,0.,1.); return mix(b,a,h)-k*h*(1.-h); }
float map(vec3 p){
  float d = length(p) - .85 - .07*sin(4.*p.x+t)*sin(4.*p.y+t*1.3)*sin(4.*p.z);
  for(int i=0;i<4;i++){ float f=float(i);
    vec3 o=vec3(sin(t*.6+f*1.7)*1.35, cos(t*.5+f*2.3)*.95, sin(t*.4+f)*.55);
    d=sm(d, length(p-o)-(.22+.05*f), .45); }
  return sm(d, length(p-vec3(m*1.7,.5))-.24, .5);
}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);
  vec3 ro=vec3(0,0,4), rd=normalize(vec3(uv,-2.2)); float s=0., d=1.;
  for(int i=0;i<56;i++){ d=map(ro+rd*s); if(d<.002||s>7.) break; s+=d*.8; }
  if(s>7.){ gl_FragColor=vec4(0); return; }
  vec3 p=ro+rd*s; vec2 e=vec2(.003,0);
  vec3 n=normalize(vec3(map(p+e.xyy)-map(p-e.xyy), map(p+e.yxy)-map(p-e.yxy), map(p+e.yyx)-map(p-e.yyx)));
  float fr=pow(1.-max(dot(n,-rd),0.),2.5);
  float l=max(dot(n,normalize(vec3(.6,.8,.7))),0.);
  float sp=pow(max(dot(reflect(rd,n),normalize(vec3(-.5,.7,.5))),0.),40.);
  vec3 col=mix(c1,c2,.5+.5*sin(n.y*2.4+n.x*1.6+t*.5))*(.18+.75*l)+fr*c2*1.1+sp;
  gl_FragColor=vec4(col,1);
}`;

const rgb = (hex) => {
  const n = parseInt(/^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : '9b3dff', 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function Blob3D({ color1, color2 }) {
  const ref = useRef(null);
  const [fail, setFail] = useState(false);
  useEffect(() => {
    const cv = ref.current;
    const gl = cv.getContext('webgl', { premultipliedAlpha: false });
    if (!gl) return setFail(true);
    const prog = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'],
      [gl.FRAGMENT_SHADER, FRAG],
    ]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, code);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFail(true);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(prog, n);
    gl.uniform3fv(u('c1'), rgb(color1));
    gl.uniform3fv(u('c2'), rgb(color2));
    const target = [0.6, 0.2];
    const cur = [0.6, 0.2];
    const onMove = (e) => {
      const b = cv.getBoundingClientRect();
      target[0] = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1));
      target[1] = Math.max(-1, Math.min(1, 1 - ((e.clientY - b.top) / b.height) * 2));
    };
    window.addEventListener('pointermove', onMove);
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    let raf;
    let frame = 0;
    const still = calm();
    const draw = (time) => {
      if (visible) {
        const k = Math.min(window.devicePixelRatio || 1, 1.25) * 0.8;
        const w = Math.round(cv.clientWidth * k);
        const h = Math.round(cv.clientHeight * k);
        if (cv.width !== w || cv.height !== h) {
          cv.width = w;
          cv.height = h;
          gl.viewport(0, 0, w, h);
        }
        cur[0] += (target[0] - cur[0]) * 0.05;
        cur[1] += (target[1] - cur[1]) * 0.05;
        gl.uniform2f(u('r'), w, h);
        gl.uniform2f(u('m'), cur[0], cur[1]);
        gl.uniform1f(u('t'), time / 1000 + 2);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        frame++;
      }
      if (!still || !frame) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [color1, color2]);
  return fail ? <div className="blob-fallback" /> : <canvas ref={ref} className="blob" aria-hidden="true" />;
}

/* Неоновые искры, поднимающиеся вверх */
export function Sparks({ color }) {
  const ref = useRef(null);
  useEffect(() => {
    if (calm()) return undefined;
    const cv = ref.current;
    const c = cv.getContext('2d');
    const dots = Array.from({ length: 55 }, () => ({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random() * 2, v: 0.0004 + Math.random() * 0.0012 }));
    let raf;
    const draw = () => {
      if (cv.width !== cv.clientWidth || cv.height !== cv.clientHeight) {
        cv.width = cv.clientWidth;
        cv.height = cv.clientHeight;
      }
      c.clearRect(0, 0, cv.width, cv.height);
      c.fillStyle = color;
      for (const d of dots) {
        d.y = d.y < 0 ? 1 : d.y - d.v;
        c.globalAlpha = Math.min(1, d.y * 1.4);
        c.fillRect(d.x * cv.width, d.y * cv.height, d.s, d.s * 3);
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [color]);
  return <canvas ref={ref} className="sparks" aria-hidden="true" />;
}

/* Расшифровка заголовка и счётчик цифр при появлении */
const GLYPHS = '#/<>_=+*01';
function animate(el) {
  if (calm() || el.dataset.done) return;
  const node = el.firstChild;
  if (!node || node.nodeType !== 3) return;
  const text = node.nodeValue;
  const num = el.hasAttribute('data-count') && /^\d+$/.test(text) ? Number(text) : null;
  if (num === null && !el.classList.contains('title')) return;
  el.dataset.done = '1';
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / 900);
    if (num !== null) {
      const from = num > 1900 ? num - 40 : 0;
      node.nodeValue = String(Math.round(from + (num - from) * (1 - (1 - p) ** 3)));
    } else {
      node.nodeValue = [...text].map((ch, i) => (ch === ' ' || i < p * text.length ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join('');
    }
    if (p < 1) requestAnimationFrame(step);
    else node.nodeValue = text;
  };
  requestAnimationFrame(step);
}

/* Появление блоков при прокрутке и наклон карточек за мышью */
export function Effects() {
  useEffect(() => {
    const els = document.querySelectorAll('[data-reveal], [data-count]');
    const io = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('seen');
            animate(e.target);
            e.target.querySelectorAll('[data-count]').forEach(animate);
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.08 }
    );
    document.documentElement.classList.add('fx');
    els.forEach((el) => io.observe(el));
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        document.documentElement.style.setProperty('--progress', max > 0 ? window.scrollY / max : 0);
        if (!calm()) document.documentElement.style.setProperty('--scroll', `${window.scrollY}px`);
      });
    };
    const onMove = (e) => {
      if (e.pointerType === 'mouse') {
        document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
        document.documentElement.style.setProperty('--my', `${e.clientY}px`);
        const btn = e.target.closest?.('.btn');
        if (btn && !calm()) {
          const r = btn.getBoundingClientRect();
          btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.12}px ${(e.clientY - r.top - r.height / 2) * 0.22}px`;
        }
      }
      const el = e.target.closest?.('[data-tilt]');
      if (!el || calm() || e.pointerType !== 'mouse') return;
      const b = el.getBoundingClientRect();
      el.style.setProperty('--rx', `${(0.5 - (e.clientY - b.top) / b.height) * 9}deg`);
      el.style.setProperty('--ry', `${((e.clientX - b.left) / b.width - 0.5) * 11}deg`);
    };
    const onOut = (e) => {
      const btn = e.target.closest?.('.btn');
      if (btn && !btn.contains(e.relatedTarget)) btn.style.translate = '';
      const el = e.target.closest?.('[data-tilt]');
      if (el && !el.contains(e.relatedTarget)) {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerout', onOut);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onOut);
    };
  });
  return (
    <>
      <i className="progress" aria-hidden="true" />
      <i className="glow" aria-hidden="true" />
      <a className="up" href="#" aria-label="Up" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>↑</a>
    </>
  );
}

/* Боковая навигация по разделам */
export function SideNav({ links }) {
  const [on, setOn] = useState('home');
  useEffect(() => {
    const io = new IntersectionObserver(
      (list) => list.forEach((e) => e.isIntersecting && setOn(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    links.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [links]);
  return (
    <nav className="side" aria-label="Sections">
      {links.map(([id, label]) => (
        <a key={id} href={`#${id}`} className={on === id ? 'on' : ''}>
          <span>{label}</span>
          <i />
        </a>
      ))}
    </nav>
  );
}

export function Menu({ links }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="menu">
      <button type="button" className="burger" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
        {open ? '×' : '≡'}
      </button>
      {open && (
        <nav className="menu-list">
          {links.map(([id, label]) => (
            <Link key={id} href={`/#${id}`} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

export function LangSwitch({ lang }) {
  const pick = (l) => {
    document.cookie = `ds_lang=${l};path=/;max-age=31536000;samesite=lax`;
    window.location.reload();
  };
  return (
    <div className="lang">
      {LANGS.map(([code, label]) => (
        <button type="button" key={code} className={code === lang ? 'on' : ''} onClick={() => pick(code)}>
          {label}
        </button>
      ))}
    </div>
  );
}

/* Карусель работ дугой */
export function Arc({ items }) {
  const n = items.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(0);
  useEffect(() => {
    if (paused || n < 2 || calm()) return undefined;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 3600);
    return () => clearTimeout(t);
  }, [i, paused, n]);
  if (!n) return null;
  const k = i % n;
  const half = Math.floor(n / 2);
  const rel = (x) => {
    const d = (((x - k) % n) + n) % n;
    return d > half ? d - n : d;
  };
  const go = (d) => setI((v) => (v + d + n) % n);
  const cur = items[k];
  return (
    <div
      className="arc"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const d = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(d) > 40) go(d < 0 ? 1 : -1);
      }}
    >
      <div className="arc-stage">
        {items.map((it, x) => {
          const d = rel(x);
          const a = Math.abs(d);
          const style = {
            transform: `translate(calc(-50% + ${d} * var(--step)), ${a * a * 15}px) rotate(${d * 9}deg) scale(${d ? 0.9 - a * 0.03 : 1.08})`,
            zIndex: 20 - a,
            opacity: a > 3 ? 0 : 1 - a * 0.15,
            pointerEvents: a > 3 ? 'none' : 'auto',
          };
          const img = <Thumb item={it} w={600} />;
          return d === 0 ? (
            <Link key={it.id} href={`/c/${it.catId}`} className="arc-card on" style={style}>{img}</Link>
          ) : (
            <button type="button" key={it.id} className="arc-card" style={style} onClick={() => setI(x)} aria-label={it.title}>{img}</button>
          );
        })}
      </div>
      <div className="arc-bar">
        <button type="button" onClick={() => go(-1)} aria-label="Previous">‹</button>
        <p>
          <strong>{cur.catTitle}</strong>
          <span>{cur.title}</span>
        </p>
        <button type="button" onClick={() => go(1)} aria-label="Next">›</button>
      </div>
    </div>
  );
}

export function ContactForm({ S }) {
  const [state, setState] = useState('');
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setState('busy');
    try {
      const r = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!r.ok) throw new Error();
      form.reset();
      setState('ok');
    } catch {
      setState('err');
    }
  }
  return (
    <form className="form" onSubmit={send}>
      <input name="name" required maxLength={100} placeholder={S.formName} aria-label={S.formName} />
      <input name="contact" required maxLength={150} placeholder={S.formContact} aria-label={S.formContact} />
      <textarea name="message" required maxLength={1500} rows={4} placeholder={S.formMessage} aria-label={S.formMessage} />
      <input name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
      <button className="btn btn-primary" disabled={state === 'busy'}>{S.formSend}</button>
      <p role="status">{state === 'ok' ? S.formOk : state === 'err' ? S.formErr : ''}</p>
    </form>
  );
}
