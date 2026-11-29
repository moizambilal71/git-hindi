import React from 'react';
import {interpolate, random, spring} from 'remotion';
import {continueRender, delayRender, staticFile} from 'remotion';
import {FONTS} from './fontlist';

export const nastaliq = "'Noto Nastaliq Urdu'";
export const naskh = "'Noto Naskh Arabic'";
(() => {
  if (typeof document === 'undefined') return;
  const h = delayRender('fonts');
  Promise.all(
    FONTS.map((f: any) => {
      const ff = new FontFace(f.family, `url(${staticFile('fonts/' + f.file)})`, {weight: f.weight, unicodeRange: f.range});
      return ff.load().then((x) => (document.fonts as any).add(x));
    })
  ).then(() => continueRender(h)).catch((e) => { console.error(e); continueRender(h); });
})();

export const C = {
  gold: '#E8A860',
  glow: '#FFD98A',
  cream: '#F3ECDD',
  red: '#D13B3B',
  green: '#3DBE7A',
  ink: '#0d0f12',
};
export const FPS = 30;

export const BG: Record<string, [string, string]> = {
  calm: ['#1c3b44', '#0c1a21'],
  hope: ['#17304a', '#0a1422'],
  tension: ['#4d2c1d', '#1c110d'],
  warning: ['#51201d', '#190d0d'],
  sorrow: ['#2f2326', '#110c0e'],
  justice: ['#1d3a3a', '#0d1a1b'],
};

export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const pop = (f: number, start: number, damping = 12) =>
  f < start ? 0 : spring({frame: f - start, fps: FPS, config: {damping, stiffness: 180, mass: 0.6}});
export const fin = (f: number, start: number, dur = 10) => ease(f, start, start + dur);
export const sec = (s: number) => Math.round(s * FPS);

export type SceneProps = {lf: number; cues: number[]; p: any; dur: number; vert?: boolean};

/* ---------- light ---------- */
export const Glow: React.FC<{id: string; x: number; y: number; r: number; color?: string; op?: number}> = ({id, x, y, r, color = C.glow, op = 1}) => (
  <g opacity={op}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor={color} stopOpacity={0.9} />
        <stop offset="45%" stopColor={color} stopOpacity={0.28} />
        <stop offset="100%" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

export const Ground: React.FC<{y?: number; w?: number}> = ({y = 860, w = 1400}) => (
  <g>
    <defs>
      <radialGradient id="gnd">
        <stop offset="0%" stopColor="#000" stopOpacity={0.55} />
        <stop offset="100%" stopColor="#000" stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={960} cy={y} rx={w / 2} ry={46} fill="url(#gnd)" />
  </g>
);

/* ---------- character ---------- */
export const Char: React.FC<{
  x: number; y: number; s?: number; pose?: string; op?: number; color?: string; cap?: boolean; tint?: string; rot?: number; flip?: boolean;
}> = ({x, y, s = 1, pose = 'stand', op = 1, color = '#101318', cap = true, tint = C.gold, rot = 0, flip = false}) => {
  const body = color;
  const rim = tint;
  const Cap = ({cx, cy, r = 25}: {cx: number; cy: number; r?: number}) =>
    cap ? <path d={`M ${cx - r} ${cy - 6} Q ${cx} ${cy - r - 12} ${cx + r} ${cy - 6} Q ${cx} ${cy + 2} ${cx - r} ${cy - 6} Z`} fill="#f2efe6" /> : null;
  let g: React.ReactNode;
  if (pose === 'sujood') {
    g = (
      <g>
        <path d="M -120 0 Q -112 -78 -24 -88 Q 46 -92 92 -48 Q 112 -30 120 -4 L 108 0 Z" fill={body} stroke={rim} strokeOpacity={0.35} strokeWidth={2} />
        <circle cx={128} cy={-22} r={24} fill="#15181d" />
        <Cap cx={128} cy={-30} r={22} />
        <ellipse cx={162} cy={-6} rx={18} ry={8} fill={body} />
      </g>
    );
  } else if (pose === 'kneel' || pose === 'dua') {
    g = (
      <g>
        <path d="M -64 0 Q -66 -72 -32 -124 Q 0 -156 32 -124 Q 66 -72 64 0 Z" fill={body} stroke={rim} strokeOpacity={0.35} strokeWidth={2} />
        <circle cx={0} cy={-176} r={26} fill="#15181d" />
        <Cap cx={0} cy={-184} r={24} />
        {pose === 'dua' && (
          <g stroke={body} strokeWidth={20} strokeLinecap="round" fill="none">
            <path d="M -30 -118 Q -42 -150 -22 -176" />
            <path d="M 30 -118 Q 42 -150 22 -176" />
            <path d="M -24 -182 Q 0 -150 24 -182" stroke="#1d2128" strokeWidth={14} />
          </g>
        )}
      </g>
    );
  } else {
    const tilt = pose === 'phone' ? 20 : pose === 'down' ? 24 : 0;
    g = (
      <g>
        <path d="M -44 0 L 44 0 Q 48 -92 36 -192 Q 30 -232 0 -238 Q -30 -232 -36 -192 Q -48 -92 -44 0 Z" fill={body} stroke={rim} strokeOpacity={0.35} strokeWidth={2} />
        <g transform={`rotate(${tilt} 0 -238)`}>
          <circle cx={0} cy={-266} r={27} fill="#15181d" />
          <Cap cx={0} cy={-274} r={25} />
        </g>
        {pose === 'phone' && (
          <g>
            <path d="M 30 -190 Q 62 -170 52 -140" stroke={body} strokeWidth={18} strokeLinecap="round" fill="none" />
            <rect x={36} y={-168} width={34} height={54} rx={5} fill="#cfe9ff" transform="rotate(-18 50 -150)" />
          </g>
        )}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot})`} opacity={op}>
      {g}
    </g>
  );
};

/* ---------- badge ---------- */
export const Badge: React.FC<{x: number; y: number; f: number; start: number; label?: string; children: React.ReactNode; r?: number; color?: string}> = ({x, y, f, start, label, children, r = 62, color = C.gold}) => {
  const k = pop(f, start);
  const fl = Math.sin((f + x) / 24) * 4;
  return (
    <g transform={`translate(${x} ${y + fl}) scale(${k})`} opacity={Math.min(1, k * 2)}>
      <circle r={r + 10} fill={color} opacity={0.12} />
      <circle r={r} fill="#0b1017" stroke={color} strokeWidth={4} />
      <g transform={`scale(${r / 50})`} color={color}>{children}</g>
      {label && (
        <g transform={`translate(0 ${r + 34})`}>
          <rect x={-label.length * 11 - 24} y={-26} width={label.length * 22 + 48} height={52} fill="#0b1017" stroke={color} strokeWidth={3} rx={4} />
          <text textAnchor="middle" y={11} fontFamily={naskh} fontWeight={700} fontSize={34} fill={C.cream}>{label}</text>
        </g>
      )}
    </g>
  );
};

/* ---------- icons (100x100 box centred) ---------- */
const st = {fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
export const Icons: Record<string, React.ReactNode> = {
  eye: <g {...st}><path d="M -34 0 Q 0 -30 34 0 Q 0 30 -34 0 Z" /><circle r={9} fill="currentColor" /></g>,
  breath: <g {...st}><path d="M -30 -14 H 14 Q 28 -14 28 -26" /><path d="M -30 2 H 22 Q 38 2 38 16" /><path d="M -30 18 H 4" /></g>,
  heart: <path d="M 0 30 C -44 -4 -26 -34 -2 -16 C 4 -24 16 -34 28 -26 C 44 -12 30 10 0 30 Z" fill="currentColor" />,
  bread: <g {...st}><path d="M -34 12 Q -38 -26 0 -26 Q 38 -26 34 12 Z" /><path d="M -14 -16 L -8 -2 M 4 -18 L 10 -4" /></g>,
  moon: <path d="M 14 -30 A 34 34 0 1 0 30 18 A 26 26 0 1 1 14 -30 Z" fill="currentColor" />,
  mosque: <g fill="currentColor"><path d="M -30 28 V -2 Q -30 -30 0 -34 Q 30 -30 30 -2 V 28 Z" /><rect x={-40} y={-30} width={8} height={58} /><rect x={32} y={-30} width={8} height={58} /><path d="M -40 -30 L -36 -42 L -32 -30 Z M 32 -30 L 36 -42 L 40 -30 Z" /></g>,
  lock: <g {...st}><rect x={-22} y={-4} width={44} height={34} rx={5} fill="currentColor" /><path d="M -14 -4 V -16 Q -14 -30 0 -30 Q 14 -30 14 -16 V -4" /></g>,
  bank: <g {...st}><path d="M -34 -8 L 0 -32 L 34 -8 Z" /><path d="M -24 -2 V 22 M 0 -2 V 22 M 24 -2 V 22 M -34 28 H 34" /></g>,
  car: <g {...st}><path d="M -36 10 V -4 L -22 -20 H 18 L 34 -4 V 10 Z" /><circle cx={-20} cy={12} r={8} fill="currentColor" /><circle cx={20} cy={12} r={8} fill="currentColor" /></g>,
  post: <g {...st}><path d="M -30 28 H 30 M 0 28 V -4" /><path d="M -22 -6 H 22 L 14 -30 H -14 Z" /></g>,
  coins: <g {...st}><circle cx={-8} cy={6} r={20} /><circle cx={10} cy={-10} r={20} fill="#0b1017" /></g>,
  briefcase: <g {...st}><rect x={-34} y={-14} width={68} height={42} rx={6} /><path d="M -12 -14 V -24 H 12 V -14 M -34 6 H 34" /></g>,
  q: <text textAnchor="middle" y={22} fontFamily={naskh} fontWeight={700} fontSize={80} fill="currentColor">؟</text>,
  heartO: <path d="M 0 28 C -42 -4 -24 -32 -2 -14 C 4 -22 14 -32 26 -24 C 42 -10 28 10 0 28 Z" {...st} />,
  repost: <g {...st}><path d="M -26 -6 V -14 H 20 L 10 -26 M 20 -14 L 10 -2" /><path d="M 26 8 V 16 H -20 L -10 28 M -20 16 L -10 4" /></g>,
  comment: <g {...st}><path d="M -32 -26 H 32 V 12 H 4 L -14 28 V 12 H -32 Z" /></g>,
  plus: <g {...st}><circle r={30} /><path d="M -14 0 H 14 M 0 -14 V 14" /></g>,
  drop: <path d="M 0 -32 Q 26 4 0 28 Q -26 4 0 -32 Z" fill="currentColor" />,
  star: <path d="M 0 -34 L 9 -10 L 34 -10 L 14 6 L 22 32 L 0 16 L -22 32 L -14 6 L -34 -10 L -9 -10 Z" fill="currentColor" />,
  mat: <g {...st}><rect x={-34} y={-22} width={68} height={44} rx={5} /><path d="M -34 -10 H 34 M -34 10 H 34" opacity={0.6} /></g>,
};

export const Particles: React.FC<{f: number; n?: number; color?: string; up?: boolean; seed?: string; w?: number; h?: number; sz?: number}> = ({f, n = 22, color = C.glow, up = true, seed = 'p', w = 1920, h = 1080, sz = 3}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x0 = random(`${seed}x${i}`) * w;
      const sp = 0.25 + random(`${seed}s${i}`) * 0.6;
      const y = ((random(`${seed}y${i}`) * h + (up ? -1 : 1) * f * sp) % h + h) % h;
      const x = x0 + Math.sin(f / 40 + i) * 14;
      const o = (0.25 + 0.4 * Math.sin(f / 30 + i)) * 0.8;
      return <circle key={i} cx={x} cy={y} r={sz * (0.5 + random(`${seed}r${i}`))} fill={color} opacity={Math.max(0.05, o)} />;
    })}
  </g>
);

export const Text: React.FC<{x: number; y: number; size?: number; color?: string; children: React.ReactNode; font?: string; weight?: number; op?: number; anchor?: 'start' | 'middle' | 'end'}> = ({x, y, size = 40, color = C.cream, children, font = naskh, weight = 700, op = 1, anchor = 'middle'}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={weight} fontSize={size} fill={color} opacity={op} style={{direction: 'rtl'}}>{children}</text>
);

export const Tag: React.FC<{x: number; y: number; label: string; color?: string; f: number; start: number; size?: number}> = ({x, y, label, color = C.gold, f, start, size = 34}) => {
  const k = pop(f, start);
  const w = label.length * size * 0.62 + 50;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 2)}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.6} fill="#0b1017" stroke={color} strokeWidth={3} rx={4} />
      <text textAnchor="middle" y={size * 0.28} fontFamily={naskh} fontWeight={700} fontSize={size} fill={color === C.red ? '#ffb4b4' : C.cream} style={{direction: 'rtl'}}>{label}</text>
    </g>
  );
};
