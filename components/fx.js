'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LANGS, calm } from '../lib/shared';
import 'aos/dist/aos.css';
import { Thumb } from './ui';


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
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
    };
  }, [color1, color2]);
  return fail ? <div className="blob-fallback" /> : <canvas ref={ref} className="blob" aria-hidden="true" />;
}

/* Счётчик цифр при появлении */
function animate(el) {
  const node = el.firstChild;
  if (calm() || el.dataset.done || !el.hasAttribute('data-count') || !/^\d+$/.test(node?.nodeValue || '')) return;
  el.dataset.done = '1';
  const num = Number(node.nodeValue);
  const from = num > 1900 ? num - 40 : 0;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / 1100);
    node.nodeValue = String(Math.round(from + (num - from) * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* Появление блоков при прокрутке и наклон карточек за мышью */
/* Библиотека AOS: появление блоков при прокрутке */
function useAos() {
  useEffect(() => {
    let off = false;
    const showAll = () => document.querySelectorAll('[data-aos]').forEach((el) => el.classList.add('aos-animate'));
    if (calm()) return showAll();
    import('aos')
      .then(({ default: AOS }) => {
        if (off) return;
        AOS.init({ duration: 800, easing: 'ease-out-cubic', once: true, offset: 70 });
        AOS.refreshHard();
      })
      .catch(showAll);
    return () => {
      off = true;
    };
  }, []);
}

/* 3D-модель GLB. В режиме «Смотрит на курсор» тело стоит на месте, а поворачивается только голова:
   самая верхняя часть модели вращается вокруг своей точки (шеи). Если модель цельная, поворачивается камера. */
const symbolOf = (o, name) => Object.getOwnPropertySymbols(o).find((s) => s.description === name);

function findHead(el) {
  try {
    const key = symbolOf(el, 'scene');
    const scene = key && el[key];
    if (!scene?.traverse) return null;
    scene.updateMatrixWorld?.(true);
    const parts = [];
    scene.traverse((o) => {
      if (o.isMesh && o.geometry?.attributes?.position?.count > 5000) parts.push(o);
    });
    if (parts.length < 2) return null;
    let top = -Infinity;
    let mesh = null;
    for (const m of parts) {
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const c = m.position.clone();
      m.geometry.boundingBox.getCenter(c);
      c.applyMatrix4(m.matrixWorld);
      if (c.y > top) {
        top = c.y;
        mesh = m;
      }
    }
    return mesh && { scene, mesh, base: mesh.quaternion.clone(), v: mesh.position.clone(), camSet: false };
  } catch {
    return null;
  }
}

function aimHead(h, yaw, pitch) {
  const qy = h.base.clone().setFromAxisAngle(h.v.set(0, 1, 0), yaw);
  const qx = h.base.clone().setFromAxisAngle(h.v.set(1, 0, 0), pitch);
  h.mesh.quaternion.copy(qy).multiply(qx).multiply(h.base);
  h.scene.queueRender?.();
}

export function Model3D({ src, mode = 'hero', move = 'cursor', angle = 0, flip = false, fallback = null }) {
  const ref = useRef(null);
  const head = useRef(null);
  const kickRef = useRef(null);
  const [status, setStatus] = useState('loading');
  useEffect(() => {
    setStatus('loading');
    head.current = null;
    const el = ref.current;
    if (!el) return undefined;
    const done = () => {
      setStatus('ready');
      head.current = move === 'cursor' ? findHead(el) : null;
      kickRef.current?.();
    };
    const fail = (e) => {
      console.error('3D model failed to load:', src, e?.detail || e);
      setStatus('error');
    };
    el.addEventListener('load', done);
    el.addEventListener('error', fail);
    return () => {
      el.removeEventListener('load', done);
      el.removeEventListener('error', fail);
    };
  }, [src, move]);
  useEffect(() => {
    let off = false;
    import('@google/model-viewer').catch((e) => {
      if (off) return;
      console.error('model-viewer failed to load', e);
      setStatus('error');
    });
    const el = ref.current;
    const dist = mode === 'float' ? 130 : 105;
    const base = Number(angle) || 0;
    const set = (theta, phi) => el?.setAttribute('camera-orbit', `${theta.toFixed(2)}deg ${phi.toFixed(2)}deg ${dist}%`);
    set(base, 75);
    if ((move !== 'scroll' && move !== 'cursor') || calm()) return () => { off = true; };
    const look = move === 'cursor';
    const dir = flip ? 1 : -1;
    const t = { sc: 0, x: 0, y: 0 };
    const c = { sc: 0, x: 0, y: 0 };
    let raf = 0;
    const frame = () => {
      let busy = false;
      for (const k of ['sc', 'x', 'y']) {
        c[k] += (t[k] - c[k]) * 0.1;
        if (Math.abs(t[k] - c[k]) > 0.001) busy = true;
      }
      const h = head.current;
      if (look && h) {
        if (!h.camSet) {
          set(base, 75);
          h.camSet = true;
        }
        aimHead(h, -dir * c.x * 0.85, c.y * 0.35);
      } else {
        set(look ? base + dir * c.x * 38 + c.sc * 14 : base + c.sc * 50, look ? 75 - c.y * 9 - c.sc * 3 : 75 - c.sc * 8);
      }
      raf = busy ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    kickRef.current = kick;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      t.sc = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (!(look && head.current)) kick();
    };
    const aim = (x, y) => {
      const r = el.getBoundingClientRect();
      t.x = Math.max(-1, Math.min(1, (x - (r.left + r.width / 2)) / (window.innerWidth * 0.4)));
      t.y = Math.max(-1, Math.min(1, (y - (r.top + r.height / 2)) / (window.innerHeight * 0.4)));
      kick();
    };
    const onMove = (e) => {
      if (e.pointerType === 'mouse') aim(e.clientX, e.clientY);
    };
    const onTouch = (e) => aim(e.touches[0].clientX, e.touches[0].clientY);
    const onLeave = () => {
      t.x = 0;
      t.y = 0;
      kick();
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    if (look) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('touchstart', onTouch, { passive: true });
      window.addEventListener('touchmove', onTouch, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    return () => {
      off = true;
      kickRef.current = null;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [mode, move, angle, flip]);
  if (status === 'error') return fallback;
  return (
    <div className={mode === 'float' ? 'model model-float' : 'model model-hero'} data-aos={mode === 'float' ? 'fade-left' : 'zoom-in'}>
      {status === 'loading' && <span className="model-load" aria-hidden="true"><i /></span>}
      <model-viewer
        ref={ref}
        src={src}
        alt="3D"
        loading="eager"
        reveal="auto"
        interaction-prompt="none"
        disable-zoom=""
        disable-pan=""
        shadow-intensity="0"
        exposure="1.1"
        camera-orbit={`${Number(angle) || 0}deg 75deg ${mode === 'float' ? 130 : 105}%`}
        {...(move === 'slow' && !calm() ? { 'auto-rotate': '', 'auto-rotate-delay': '0', 'rotation-per-second': '7deg' } : {})}
        style={{ width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none', '--poster-color': 'transparent' }}
      />
    </div>
  );
}

export function Effects() {
  useAos();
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
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        const bar = document.querySelector('.progress');
        const up = document.querySelector('.up');
        const fl = document.querySelector('.model-float');
        if (bar) bar.style.transform = `scaleX(${p})`;
        if (up) up.style.opacity = Math.min(1, p * 12);
        if (fl) fl.style.setProperty('--progress', p);
      });
    };
    let mv = null;
    let mraf = 0;
    const onMove = (e) => {
      mv = e;
      if (mraf) return;
      mraf = requestAnimationFrame(() => {
        mraf = 0;
        const ev = mv;
        const spot = ev.target.closest?.('.card');
        if (spot) {
          const r = spot.getBoundingClientRect();
          spot.style.setProperty('--sx', `${ev.clientX - r.left}px`);
          spot.style.setProperty('--sy', `${ev.clientY - r.top}px`);
        }
        const el = ev.target.closest?.('[data-tilt]');
        if (!el || calm() || ev.pointerType !== 'mouse') return;
        const bb = el.getBoundingClientRect();
        el.style.setProperty('--rx', `${(0.5 - (ev.clientY - bb.top) / bb.height) * 4}deg`);
        el.style.setProperty('--ry', `${((ev.clientX - bb.left) / bb.width - 0.5) * 5}deg`);
      });
    };
    const onOut = (e) => {
      const el = e.target.closest?.('[data-tilt]');
      if (el && !el.contains(e.relatedTarget)) {
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerout', onOut);
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerout', onOut);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(mraf);
    };
  }, []);
  return (
    <>
      <i className="progress" aria-hidden="true" />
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
