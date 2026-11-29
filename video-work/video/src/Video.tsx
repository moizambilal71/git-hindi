import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, spring, interpolate, delayRender, continueRender, Easing} from 'remotion';
import scenes from '../public/scenes.json';
import T from '../public/transcript.json';

const FPS = 30;
const BRAND = 'BRAND NAME';
const SERIES = 'SERIES';
const GOLD = '#E8A860', GLOW = '#FFD98A', RED = '#D13B3B', GREEN = '#3DBE7A', CREAM = '#F3ECDD';
const BG: any = {
  calm: ['#17323A', '#0E1C24'], justice: ['#17323A', '#0E1C24'],
  tension: ['#4A2A1C', '#1E1210'], sorrow: ['#4A2A1C', '#1E1210'],
  warning: ['#4A1E1C', '#1A0E0E'], hope: ['#12202E', '#0A121C'], action: ['#12202E', '#0A121C'],
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const x = hex(a), y = hex(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};
const fr = (s: number) => Math.round(s * FPS);
const W: any[] = (T as any).words;
const wordT = (unit: number, idx: number) => {
  const ws = W.filter((w) => w.unit === unit);
  return ws[Math.min(idx, ws.length - 1)].start;
};
const unitT = (unit: number) => wordT(unit, 0);
const rnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

// ---------- captions: 3-6 words, break at phrase ends and pauses ----------
const chunks: any[][] = [];
{
  let cur: any[] = [];
  W.forEach((w, i) => {
    cur.push(w);
    const nx = W[i + 1];
    const brk = !nx || nx.unit !== w.unit || nx.start - w.end > 0.35 || cur.length >= 5;
    if (brk) { chunks.push(cur); cur = []; }
  });
}

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all([
      new FontFace('Barlow', `url(${staticFile('fonts/barlow.woff2')})`, {weight: '700'}).load(),
      new FontFace('Nastaliq', `url(${staticFile('fonts/nastaliq.woff2')})`, {weight: '600'}).load(),
    ]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); })
      .catch(() => continueRender(h));
  }, []);
};

// ---------- shared bits ----------
const P = (f: number, delay = 0, cfg: any = {damping: 12, stiffness: 180, mass: 0.6}) =>
  spring({frame: f - delay, fps: FPS, config: cfg});

const Character: React.FC<{x?: number; y?: number; s?: number; alpha?: number}> = ({x = 0, y = 0, s = 1, alpha = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={alpha}>
    <path d="M-70 200 L-40 -10 Q0 -40 40 -10 L70 200 Z" fill="#0b0d10" stroke={GOLD} strokeOpacity=".35" strokeWidth="3" />
    <circle cx="0" cy="-45" r="34" fill="#15181d" stroke={GOLD} strokeOpacity=".35" strokeWidth="3" />
    <path d="M-34 -58 Q0 -105 34 -58 Q0 -48 -34 -58Z" fill="#f4f1ea" />
  </g>
);
const Coin: React.FC<{x: number; y: number; r?: number; c?: string}> = ({x, y, r = 22, c = GOLD}) => (
  <g><circle cx={x} cy={y} r={r} fill={c} stroke={GLOW} strokeWidth="3" /><circle cx={x} cy={y} r={r * 0.6} fill="none" stroke="#a8742f" strokeWidth="2" /></g>
);
const Cross: React.FC<{x: number; y: number; s: number; p: number}> = ({x, y, s, p}) => {
  const L = s * 2.2;
  return (
    <g stroke={RED} strokeWidth="18" strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} strokeDasharray={L} strokeDashoffset={L * (1 - Math.min(1, p * 2))} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} strokeDasharray={L} strokeDashoffset={L * (1 - Math.max(0, Math.min(1, p * 2 - 1)))} />
    </g>
  );
};
const Lbl: React.FC<any> = ({x, y, t, size = 40, fill = CREAM, anchor = 'middle', op = 1}) => (
  <text x={x} y={y} fontFamily="Barlow" fontWeight="700" fontSize={size} fill={fill} textAnchor={anchor} opacity={op} letterSpacing="3">{t}</text>
);

// ---------- templates (800x800 stage) ----------
const QuestionOrb = ({f}: any) => {
  const sc = 1 + 0.05 * Math.sin(f / 14), a = P(f);
  return (<g transform={`translate(400,400) scale(${sc * a})`}>
    <circle r="250" fill="none" stroke={GOLD} strokeWidth="6" opacity=".4" />
    <circle r="210" fill="rgba(232,168,96,.12)" stroke={GOLD} strokeWidth="8" />
    <text y="110" fontFamily="Barlow" fontWeight="700" fontSize="330" fill={GLOW} textAnchor="middle">?</text></g>);
};
const Checklist = ({f, o}: any) => {
  const {items, trig, mode} = o;
  return (<g>{items.map((t: string, i: number) => {
    const d = fr(trig[i]) , p = P(f, d - 3), y = 150 + i * 140;
    const x = interpolate(p, [0, 1], [-500, 0]);
    const done = P(f, d + 12);
    return (<g key={i} transform={`translate(${x},0)`} opacity={Math.min(1, p * 2)}>
      <rect x="60" y={y - 50} width="680" height="100" rx="18" fill="rgba(0,0,0,.35)" stroke={GOLD} strokeOpacity=".5" strokeWidth="3" />
      <circle cx="120" cy={y} r="28" fill="none" stroke={mode === 'check' ? GREEN : RED} strokeWidth="5" />
      {mode === 'check'
        ? <path d={`M104 ${y} L117 ${y + 14} L140 ${y - 14}`} fill="none" stroke={GREEN} strokeWidth="8" strokeLinecap="round" strokeDasharray="60" strokeDashoffset={60 * (1 - Math.min(1, done))} />
        : null}
      <Lbl x={180} y={y + 14} t={t} size={46} anchor="start" />
      {mode === 'cross' ? <Cross x={400} y={y} s={0} p={0} /> : null}
      {mode === 'cross' ? <line x1="170" y1={y} x2="700" y2={y} stroke={RED} strokeWidth="8" strokeDasharray="540" strokeDashoffset={540 * (1 - Math.min(1, done))} /> : null}
    </g>);
  })}</g>);
};
const PathSteps = ({f, dur, o}: any) => {
  const n = 7, prog = interpolate(f, [fr(0.5), dur - fr(0.6)], [0, n - 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pos = (i: number) => ({x: 400 + (i % 2 ? 40 : -40), y: 700 - i * 85, r: 70 - i * 6});
  const cur = Math.floor(prog), k = prog - cur, a = pos(cur), b = pos(Math.min(n - 1, cur + 1));
  const cx = a.x + (b.x - a.x) * k, cy = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * 18;
  return (<g>
    {Array.from({length: n}).map((_, i) => { const p = pos(i); const lit = prog >= i;
      return (<g key={i}><ellipse cx={p.x} cy={p.y + 10} rx={p.r} ry={p.r * 0.32} fill="#000" opacity=".4" />
        <ellipse cx={p.x} cy={p.y} rx={p.r} ry={p.r * 0.32} fill={lit ? GOLD : '#35444f'} stroke={lit ? GLOW : '#4d5f6c'} strokeWidth="4" /></g>); })}
    <Character x={cx} y={cy - 60} s={0.5 - cur * 0.02} alpha={o.fade ? interpolate(prog, [n - 3, n - 1], [1, 0.1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1} />
  </g>);
};
const ScaleBalance = ({f, dur, o}: any) => {
  const ang = interpolate(P(f, fr(0.8), {damping: 8, stiffness: 60, mass: 1}), [0, 1], [0, o.angle]);
  const pan = (side: number, label: string) => {
    const px = 400 + side * 250 * Math.cos(ang * Math.PI / 180), py = 330 + side * 250 * Math.sin(ang * Math.PI / 180);
    return (<g key={side}><line x1={px} y1={py} x2={px - 80} y2={py + 150} stroke={GOLD} strokeWidth="4" /><line x1={px} y1={py} x2={px + 80} y2={py + 150} stroke={GOLD} strokeWidth="4" />
      <path d={`M${px - 100} ${py + 150} H${px + 100} Q${px + 90} ${py + 210} ${px} ${py + 210} Q${px - 90} ${py + 210} ${px - 100} ${py + 150}Z`} fill={GOLD} stroke={GLOW} strokeWidth="3" />
      <Lbl x={px} y={py + 120} t={label} size={38} fill={GLOW} /></g>); };
  return (<g><rect x="390" y="330" width="20" height="360" fill={GOLD} /><rect x="300" y="690" width="200" height="22" rx="8" fill={GOLD} />
    <circle cx="400" cy="330" r="22" fill={GLOW} />
    <line x1={400 - 250 * Math.cos(ang * Math.PI / 180)} y1={330 - 250 * Math.sin(ang * Math.PI / 180)} x2={400 + 250 * Math.cos(ang * Math.PI / 180)} y2={330 + 250 * Math.sin(ang * Math.PI / 180)} stroke={GOLD} strokeWidth="12" strokeLinecap="round" />
    {pan(-1, o.left)}{pan(1, o.right)}</g>);
};
const PileGrow = ({f, dur, o}: any) => {
  const N = 40, shown = Math.floor(interpolate(f, [0, dur * 0.7], [0, N], {extrapolateRight: 'clamp'}));
  const cs = [];
  for (let i = 0; i < shown; i++) {
    const row = Math.floor(Math.sqrt(i * 1.3)), col = i - row * row / 1.3;
    const tx = 400 + (rnd(i) - 0.5) * (120 + row * 70), ty = 680 - row * 38;
    const t0 = (i / N) * dur * 0.7, drop = Math.min(1, (f - t0) / 8);
    cs.push(<Coin key={i} x={tx} y={interpolate(drop, [0, 1], [ty - 500, ty])} c={o.dark ? '#8c6a3e' : GOLD} />);
  }
  const cp = P(f, fr(o.crossAt));
  return (<g>{cs}{o.cross ? <Cross x={400} y={470} s={190} p={Math.min(1, cp)} /> : null}</g>);
};
const HeartBreak = ({f, dur}: any) => {
  const sp = P(f, fr(1.2), {damping: 10, stiffness: 120, mass: 1}), shake = f > fr(1.0) && f < fr(1.4) ? Math.sin(f * 2.4) * 5 : 0;
  const h = 'M0 120 C-150 20 -150 -120 -60 -130 C-20 -135 0 -100 0 -85 C0 -100 20 -135 60 -130 C150 -120 150 20 0 120Z';
  return (<g transform={`translate(${400 + shake},400) scale(2)`}>
    <g transform={`translate(${-12 * sp},0) rotate(${-4 * sp})`}><clipPath id="l"><path d="M-200 -200 H-5 L10 -60 L-12 0 L8 60 L-5 140 H-200Z" /></clipPath><path d={h} fill={RED} clipPath="url(#l)" /></g>
    <g transform={`translate(${12 * sp},0) rotate(${4 * sp})`}><clipPath id="r"><path d="M200 -200 H-5 L10 -60 L-12 0 L8 60 L-5 140 H200Z" /></clipPath><path d={h} fill={RED} clipPath="url(#r)" /></g>
    <path d="M-5 -100 L10 -60 L-12 0 L8 60 L-5 125" fill="none" stroke={CREAM} strokeWidth="5" strokeDasharray="260" strokeDashoffset={260 * (1 - Math.min(1, Math.max(0, (f - fr(0.6)) / 20)))} /></g>);
};
const Pillars = ({f, o}: any) => (<g>{[0, 1, 2, 3, 4].map((i) => {
  const hi = i === 2, p = P(f, i * 6, {damping: 14, stiffness: 90, mass: 1}), H = (hi ? 560 : 380 + (i % 2) * 60) * p;
  return (<g key={i}><defs><linearGradient id={`pl${i}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={o.c || GLOW} stopOpacity={hi ? 0.95 : 0.55} /><stop offset="1" stopColor={o.c || GLOW} stopOpacity="0" /></linearGradient></defs>
    <rect x={120 + i * 140} y={720 - H} width={hi ? 90 : 60} height={H} fill={`url(#pl${i})`} />
    <ellipse cx={150 + i * 140 + (hi ? 15 : 0)} cy="722" rx={hi ? 70 : 48} ry="14" fill={o.c || GLOW} opacity={hi ? 0.9 : 0.5} /></g>); })}</g>);
const Meter = ({f, dur}: any) => {
  const v = interpolate(f, [fr(0.5), dur - fr(0.5)], [1, 0.12], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  return (<g><rect x="300" y="100" width="200" height="560" rx="30" fill="rgba(0,0,0,.4)" stroke={GOLD} strokeWidth="5" />
    <clipPath id="mc"><rect x="306" y="106" width="188" height="548" rx="26" /></clipPath>
    <rect x="306" y={654 - 548 * v} width="188" height={548 * v} fill={v > 0.4 ? GOLD : RED} clipPath="url(#mc)" />
    <Lbl x={400} y={730} t="NEKIYAN" size={56} fill={GLOW} /><Lbl x={400} y={60} t={Math.round(v * 100) + '%'} size={54} /></g>);
};
const Thought = ({f}: any) => {
  const a = P(f, 6), b = P(f, 18), c = P(f, 32);
  return (<g><Character x={400} y={520} s={1.25} />
    <circle cx="470" cy="330" r={14 * a} fill={CREAM} opacity=".85" /><circle cx="520" cy="270" r={24 * b} fill={CREAM} opacity=".85" />
    <g transform={`translate(560,130) scale(${c})`}><ellipse rx="190" ry="115" fill={CREAM} /><text y="75" fontFamily="Barlow" fontWeight="700" fontSize="200" fill="#1b2630" textAnchor="middle">?</text></g></g>);
};
const GlowBurst = ({f, dur, o}: any) => {
  const p = P(f, 4, {damping: 14, stiffness: 60, mass: 1.2}), op = 0.55 + 0.1 * Math.sin(f / 10);
  return (<g><defs><radialGradient id="gb"><stop offset="0" stopColor={GLOW} stopOpacity="0.95" /><stop offset="1" stopColor={GLOW} stopOpacity="0" /></radialGradient></defs>
    <circle cx="400" cy="360" r={380 * p} fill="url(#gb)" opacity={op} />
    {Array.from({length: 28}).map((_, i) => { const ang = rnd(i) * 6.283, d = (60 + rnd(i + 9) * 300) * p, tw = 0.4 + 0.6 * Math.abs(Math.sin(f / 9 + i));
      return <circle key={i} cx={400 + Math.cos(ang) * d} cy={360 + Math.sin(ang) * d} r={2 + rnd(i + 3) * 5} fill={GLOW} opacity={tw} />; })}
    <g transform={`translate(400,360) scale(${P(f, 14)})`}>
      <rect x="-300" y="-110" width="600" height="220" rx="28" fill="rgba(0,0,0,.5)" stroke={GOLD} strokeWidth="5" />
      <Lbl x={0} y={-10} t={o.l1} size={84} fill={GLOW} /><Lbl x={0} y={70} t={o.l2} size={52} /></g></g>);
};
const CommentCards = ({f}: any) => {
  const defs = [{t: 'LIKE', sub: '♥', d: unitT(28) + 0.2, y: 120, c: RED}, {t: 'COMMENT', sub: 'اللہُ اَکبَر', d: unitT(30), y: 330, c: GOLD}, {t: 'FOLLOW', sub: '+', d: unitT(31) + 1.0, y: 540, c: GREEN}];
  return (<g>
    {defs.map((d, i) => { const p = P(f, fr(d.d) - SCENE_START_F.current); const y = interpolate(p, [0, 1], [d.y + 300, d.y]);
      return (<g key={i} opacity={Math.min(1, p * 2)} transform={`translate(0,${y - d.y})`}>
        <rect x="80" y={d.y} width="640" height="170" rx="26" fill={CREAM} />
        <circle cx="170" cy={d.y + 85} r="44" fill={d.c} />
        <text x="170" y={d.y + 104} fontSize="52" fill="#fff" textAnchor="middle" fontFamily="Barlow" fontWeight="700">{i === 0 ? '♥' : i === 1 ? '…' : '+'}</text>
        <Lbl x={250} y={d.y + 78} t={d.t} size={56} fill="#1b2630" anchor="start" />
        <text x="250" y={d.y + 138} fontFamily="Nastaliq" fontSize="34" fill="#4a5864">{i === 1 ? d.sub : i === 0 ? '' : ''}</text></g>); })}</g>);
};
const SCENE_START_F = {current: 0};
const Dome = ({f, dur}: any) => {
  const p = P(f, fr(1.2), {damping: 14, stiffness: 50, mass: 1.4});
  return (<g>{Array.from({length: 24}).map((_, i) => <Coin key={i} x={400 + (rnd(i) - 0.5) * 380} y={620 - Math.floor(i / 6) * 40 - (i % 3) * 6} r={24} />)}
    <defs><radialGradient id="dm" cx=".5" cy=".4"><stop offset="0" stopColor="#bfe9ff" stopOpacity=".05" /><stop offset="1" stopColor="#bfe9ff" stopOpacity=".35" /></radialGradient></defs>
    <path d="M130 690 A270 400 0 0 1 670 690 Z" fill="url(#dm)" stroke={GLOW} strokeWidth="6" opacity={p} transform={`translate(0,${(1 - p) * -120})`} />
    <circle cx="400" cy="480" r={320 * p} fill={GLOW} opacity=".08" /></g>);
};

// ---------- scene props ----------
const SP: any = {
  1: {T: QuestionOrb},
  2: {T: Checklist, o: {items: ['GHAR', 'DAULAT', 'GAADIYAN', 'MOBILE'], trig: [4, 6, 8, 10].map((i) => wordT(1, i) - (scenes as any)[1].start), mode: 'cross'}},
  3: {T: PathSteps, o: {fade: true}},
  4: {T: ScaleBalance, o: {left: 'DUNIYA', right: 'NAMAZ', angle: -14}},
  5: {T: PileGrow, o: {cross: true, crossAt: 3.6}},
  6: {T: HeartBreak},
  7: {T: Pillars, o: {}},
  8: {T: Meter},
  9: {T: PathSteps, o: {}},
  10: {T: Thought},
  11: {T: QuestionOrb},
  12: {T: Checklist, o: {items: ['MAAFI', 'NAMAZ', 'HARAM CHHODNA'], trig: [13, 14, 15].map((u) => unitT(u) - (scenes as any)[11].start), mode: 'check'}},
  13: {T: Pillars, o: {c: '#9fd8ff'}},
  14: {T: GlowBurst, o: {l1: 'TAUBA', l2: 'ABHI MOQA HAI'}},
  15: {T: ScaleBalance, o: {left: 'GUNAH', right: 'TAUBA', angle: 12}},
  16: {T: PathSteps, o: {}},
  17: {T: Dome},
  18: {T: CommentCards},
  19: {T: GlowBurst, o: {l1: 'AMAL', l2: 'TOFEEQ ATA FARMA'}},
};

export const Video: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const si = Math.max(0, (scenes as any[]).findIndex((s) => sec >= s.start && sec < s.end));
  const sc: any = (scenes as any)[si], prev: any = (scenes as any)[Math.max(0, si - 1)];
  const sf = fr(sc.start), f = frame - sf, dur = fr(sc.end) - sf;
  SCENE_START_F.current = sf;
  const secStart = (scenes as any[]).find((s) => s.section_no === sc.section_no);
  const isSecFirst = secStart.id === sc.id;
  const bgT = si === 0 ? 1 : interpolate(f, [0, 20], [0, 1], {extrapolateRight: 'clamp'});
  const [a1, a2] = BG[sc.emotion], [b1, b2] = BG[prev.emotion];
  const bg = `radial-gradient(ellipse at 50% 35%, transparent 55%, rgba(0,0,0,.35) 100%), linear-gradient(180deg, ${mix(b1, a1, bgT)}, ${mix(b2, a2, bgT)})`;
  // scene dissolve
  const vis = Math.min(si === 0 ? 1 : interpolate(f, [0, 10], [0, 1], {extrapolateRight: 'clamp'}), interpolate(f, [dur - 8, dur], [1, si === 18 ? 1 : 0.0], {extrapolateLeft: 'clamp'}));
  const cam = {scale: 1 + 0.04 * (f / dur), x: 15 * (f / dur) - 8, y: -10 * (f / dur)};
  const spec = SP[sc.id], Tm = spec.T;
  // headline
  const hw = sc.headline.split(' ');
  // caption
  const ci = chunks.findIndex((c) => sec >= c[0].start - 0.05 && sec <= c[c.length - 1].end + 0.35);
  const ch = ci >= 0 ? chunks[ci] : null;
  const cur = ch ? ch.findIndex((w, i) => sec >= w.start && (i === ch.length - 1 || sec < ch[i + 1].start)) : -1;
  const endFade = interpolate(frame, [fr(T.duration) - 14, fr(T.duration)], [1, 0], {extrapolateLeft: 'clamp'});
  const secNum = String(sc.section_no).padStart(2, '0') + ' / ' + sc.section_name;
  return (
    <AbsoluteFill style={{background: bg, opacity: endFade, fontFamily: 'Barlow'}}>
      <Audio src={staticFile('audio.mp3')} />
      {/* dust */}
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 22}).map((_, i) => <circle key={i} cx={(rnd(i) * 1080 + frame * (0.2 + rnd(i + 5) * 0.4)) % 1080} cy={(1920 - ((rnd(i + 2) * 1920 + frame * (0.5 + rnd(i + 7))) % 1920))} r={1.5 + rnd(i + 4) * 3} fill={GLOW} opacity={0.12 + rnd(i + 8) * 0.2} />)}
      </svg>
      {/* top bar */}
      <div style={{position: 'absolute', top: 70, left: 56, right: 56, display: 'flex', justifyContent: 'space-between', color: CREAM, fontSize: 24, letterSpacing: 4, opacity: 0.7}}>
        <span>{BRAND}</span><span style={{color: GOLD}}>{secNum}</span><span>{SERIES} · {String(sc.id).padStart(3, '0')}</span>
      </div>
      {/* headline */}
      <div style={{position: 'absolute', top: 150, left: 56, right: 56, opacity: vis * (isSecFirst || true ? 1 : 1), lineHeight: 0.98}}>
        <div style={{fontSize: 132, fontWeight: 700, color: CREAM, textTransform: 'uppercase', display: 'flex', flexWrap: 'wrap', gap: '0 26px'}}>
          {hw.map((w: string, i: number) => {
            const p = interpolate(f, [i * 5, i * 5 + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
            return <span key={i} style={{opacity: 0.35 + 0.65 * p, transform: `translateY(${(1 - p) * -8}px)`, display: 'inline-block', color: i === hw.length - 1 && w.endsWith('.') ? CREAM : CREAM}}>{w}</span>;
          })}
        </div>
        {sc.subtitle ? <div style={{fontSize: 36, color: CREAM, opacity: 0.55, marginTop: 14, letterSpacing: 2}}>{sc.subtitle}</div> : null}
      </div>
      {/* stage */}
      <div style={{position: 'absolute', left: 140, top: 600, width: 800, height: 800, opacity: vis, transform: `translate(${cam.x}px,${cam.y}px) scale(${cam.scale})`}}>
        <svg viewBox="0 0 800 800" width="800" height="800"><Tm f={f} dur={dur} o={spec.o || {}} /></svg>
      </div>
      {/* caption */}
      {ch ? (
        <div style={{position: 'absolute', left: 60, right: 140, bottom: 330, display: 'flex', justifyContent: 'center'}}>
          <div style={{direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 12px', background: 'rgba(0,0,0,.55)', borderRadius: 18, padding: '14px 26px', lineHeight: 2.1}}>
            {ch.map((w: any, i: number) => (
              <span key={i} style={{fontFamily: 'Nastaliq', fontWeight: 600, fontSize: 54, color: i === cur ? '#1b1206' : '#fff', background: i === cur ? GOLD : 'transparent', borderRadius: 12, padding: '0 14px'}}>{w.w}</span>
            ))}
          </div>
        </div>) : null}
      {/* progress */}
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(frame / fr(T.duration)) * 100}%`, background: GOLD}} />
    </AbsoluteFill>
  );
};
