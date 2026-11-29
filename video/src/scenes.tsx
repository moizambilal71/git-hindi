import React from 'react';
import {random} from 'remotion';
import {Badge, C, Char, Glow, Ground, Icons, Particles, SceneProps, Tag, Text, ease, fin, naskh, nastaliq, pop, sec} from './lib';

const cue = (cues: number[], i: number) => cues[Math.min(Math.max(i, 0), cues.length - 1)] ?? 0;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* generic bits */
const Cross: React.FC<{x: number; y: number; s: number; f: number; start: number; color?: string}> = ({x, y, s, f, start, color = C.red}) => {
  const k1 = ease(f, start, start + 8);
  const k2 = ease(f, start + 6, start + 14);
  return (
    <g stroke={color} strokeWidth={s * 0.16} strokeLinecap="round" opacity={0.95}>
      <line x1={x - s / 2} y1={y - s / 2} x2={lerp(x - s / 2, x + s / 2, k1)} y2={lerp(y - s / 2, y + s / 2, k1)} />
      <line x1={x + s / 2} y1={y - s / 2} x2={lerp(x + s / 2, x - s / 2, k2)} y2={lerp(y - s / 2, y + s / 2, k2)} />
    </g>
  );
};

const Mat: React.FC<{x: number; y: number; w?: number; glow?: boolean; op?: number}> = ({x, y, w = 360, glow = true, op = 1}) => (
  <g opacity={op}>
    {glow && <Glow id={`mg${x}`} x={x} y={y - 20} r={w * 0.8} op={0.55} />}
    <path d={`M ${x - w / 2 + 30} ${y - 40} H ${x + w / 2 - 30} L ${x + w / 2} ${y + 20} H ${x - w / 2} Z`} fill="#1f4a46" stroke={C.gold} strokeWidth={4} />
    <path d={`M ${x - w / 4} ${y + 10} V ${y - 18} Q ${x} ${y - 36} ${x + w / 4} ${y - 18} V ${y + 10}`} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.8} />
  </g>
);

const Rays: React.FC<{x: number; y: number; f: number; op?: number; h?: number}> = ({x, y, f, op = 1, h = 700}) => (
  <g opacity={op}>
    <defs>
      <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={C.glow} stopOpacity={0.55} />
        <stop offset="100%" stopColor={C.glow} stopOpacity={0} />
      </linearGradient>
    </defs>
    {[-1, 0, 1].map((i) => (
      <polygon key={i} points={`${x - 20 + i * 12},${y - h} ${x + 20 + i * 12},${y - h} ${x + 150 + i * 70},${y} ${x - 150 + i * 70},${y}`} fill="url(#ray)" opacity={0.5 + 0.2 * Math.sin(f / 20 + i)} />
    ))}
  </g>
);

/* ---------------- Section 1 ---------------- */
export const Hook: React.FC<SceneProps> = ({lf, cues}) => {
  const bub = pop(lf, 20);
  return (
    <g>
      <Ground />
      <Char x={760} y={860} s={1.5} />
      <g transform={`translate(1120 560) scale(${bub})`} opacity={bub}>
        <circle cx={-190} cy={190} r={14} fill="#e9e4d6" />
        <circle cx={-150} cy={140} r={24} fill="#e9e4d6" />
        <ellipse cx={0} cy={0} rx={210} ry={120} fill="#e9e4d6" />
        <g transform="translate(0 0) scale(2.1)" color="#1f4a46">{Icons.mat}</g>
        <Cross x={0} y={0} s={150} f={lf} start={110} />
      </g>
      <Particles f={lf} n={14} />
    </g>
  );
};

export const MatFades: React.FC<SceneProps> = ({lf, cues}) => {
  const c1 = cue(cues, 1), c3 = cue(cues, 3);
  const smoke = ease(lf, c1, c1 + 25);
  const matOp = 1 - ease(lf, c3 + 4, c3 + 28, 0, 0.92);
  const lk = pop(lf, c3 + 20);
  return (
    <g>
      <Ground />
      <Mat x={1330} y={820} op={matOp} />
      <g transform={`translate(1330 760) scale(${lk * 2.4})`} color={C.red} opacity={lk}>{Icons.lock}</g>
      <Char x={700} y={860} s={1.5} />
      <g opacity={smoke * 0.9}>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={620 + i * 55 + Math.sin(lf / 18 + i) * 12} cy={440 - (i % 2) * 40 + Math.cos(lf / 22 + i) * 10} r={46 + (i % 3) * 14} fill="#3a0f12" opacity={0.75} />
        ))}
      </g>
      <Particles f={lf} n={10} color="#d9a05a" />
    </g>
  );
};

export const Rise: React.FC<SceneProps> = ({lf, cues, dur}) => {
  const c1 = cue(cues, 1), c3 = cue(cues, 3);
  const up = ease(lf, c1, c1 + 20);
  const shadow = ease(lf, c3, c3 + 60);
  return (
    <g>
      <Ground />
      <Rays x={860} y={860} f={lf} op={up} />
      <Char x={860} y={860} s={1.55} pose="kneel" op={1 - up} />
      <Char x={860} y={lerp(900, 860, up)} s={1.55} op={up} />
      <Glow id="rise" x={860} y={600} r={380} op={0.35 + 0.4 * up} />
      <rect x={-4000} y={-4000} width={10000} height={10000} fill="url(#shd)" opacity={shadow} />
      <defs>
        <radialGradient id="shd" gradientUnits="userSpaceOnUse" cx={860} cy={600} r={1150}>
          <stop offset="55%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#5a0d10" stopOpacity={0.9} />
        </radialGradient>
      </defs>
    </g>
  );
};

export const Janaza: React.FC<SceneProps> = ({lf}) => {
  const k = ease(lf, 0, 30);
  return (
    <g opacity={k}>
      <Ground y={880} />
      <Glow id="jz" x={960} y={640} r={420} color="#8a6a40" op={0.25} />
      <line x1={560} y1={640} x2={1360} y2={640} stroke="#5b4630" strokeWidth={10} strokeLinecap="round" />
      <rect x={640} y={590} width={640} height={62} rx={31} fill="#d8d2c2" />
      <path d="M 640 621 Q 960 560 1280 621" stroke="#bfb8a6" strokeWidth={4} fill="none" />
      {[600, 1320].map((x, i) => (
        <g key={i}>
          <Char x={x} y={880} s={1.3} cap={false} color="#0a0c0f" op={0.9} />
          <line x1={x} y1={640} x2={x} y2={600} stroke="#5b4630" strokeWidth={8} />
        </g>
      ))}
    </g>
  );
};

/* ---------------- Section 2 ---------------- */
export const OrbQ: React.FC<SceneProps> = ({lf, p}) => {
  const k = pop(lf, 4);
  const pulse = 1 + 0.04 * Math.sin(lf / 8);
  return (
    <g>
      <Glow id="oq" x={960} y={580} r={420} op={0.55} />
      <g transform={`translate(960 580) scale(${k * pulse})`}>
        <circle r={190} fill="#0b1017" stroke={C.gold} strokeWidth={8} />
        <circle r={170} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.5} />
        <text textAnchor="middle" y={78} fontFamily={naskh} fontWeight={700} fontSize={240} fill={C.gold}>{p?.t ?? '؟'}</text>
      </g>
      <Particles f={lf} n={20} />
    </g>
  );
};

export const Blessings: React.FC<SceneProps> = ({lf, cues}) => {
  const items: [string, string, number][] = [['آنکھیں', 'eye', 1330], ['سانسیں', 'breath', 1090], ['ماں کی محبت', 'heart', 850], ['رزق', 'bread', 610]];
  return (
    <g>
      <Rays x={960} y={880} f={lf} op={0.5} />
      {items.map(([label, ic, x], i) => (
        <Badge key={i} x={x} y={560} f={lf} start={cue(cues, i) - 2} label={label} r={74}>{Icons[ic]}</Badge>
      ))}
      <Particles f={lf} n={26} />
    </g>
  );
};

export const FiveCalls: React.FC<SceneProps> = ({lf, cues}) => {
  const names = ['عشاء', 'مغرب', 'عصر', 'ظہر', 'فجر'];
  return (
    <g>
      <Ground y={880} w={1600} />
      {names.map((n, i) => {
        const x = 440 + i * 260;
        const on = pop(lf, cue(cues, 0) + 10 + i * 22);
        return (
          <g key={i}>
            <Glow id={`fc${i}`} x={x} y={600} r={200} op={on * 0.8} />
            <rect x={x - 22} y={340 + (1 - on) * 260} width={44} height={460 - (1 - on) * 260} fill="url(#fcg)" opacity={on} />
            <ellipse cx={x} cy={800} rx={70} ry={16} fill="none" stroke={C.glow} strokeWidth={4} opacity={on} />
            <Text x={x} y={868} size={44} color={C.gold} op={on}>{n}</Text>
          </g>
        );
      })}
      <defs>
        <linearGradient id="fcg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.glow} stopOpacity={0} />
          <stop offset="100%" stopColor={C.glow} stopOpacity={0.85} />
        </linearGradient>
      </defs>
    </g>
  );
};

/* ---------------- Section 3 ---------------- */
export const Azan: React.FC<SceneProps> = ({lf, cues, p, dur}) => {
  const v = p?.v ?? 0;
  const night = v === 3;
  const ringsColor = night ? '#d7716b' : C.glow;
  const walk = ease(lf, 0, dur);
  return (
    <g>
      <Ground y={880} w={1700} />
      {night && <Particles f={lf} n={40} color="#fff" up={false} seed="star" sz={2} h={600} />}
      <Glow id="azg" x={1080} y={430} r={500} color={night ? '#a04040' : C.glow} op={0.28} />
      {/* mosque */}
      <g transform="translate(1080 880)">
        <rect x={-210} y={-190} width={420} height={190} fill="#0e141b" stroke={C.gold} strokeOpacity={0.5} strokeWidth={3} />
        <path d="M -150 -190 Q -150 -330 0 -340 Q 150 -330 150 -190 Z" fill="#0e141b" stroke={C.gold} strokeOpacity={0.6} strokeWidth={3} />
        <path d="M 0 -340 V -380" stroke={C.gold} strokeWidth={5} />
        <circle cx={0} cy={-392} r={9} fill={C.gold} />
        {[-260, 260].map((x, i) => (
          <g key={i}>
            <rect x={x - 28} y={-420} width={56} height={420} fill="#0e141b" stroke={C.gold} strokeOpacity={0.6} strokeWidth={3} />
            <path d={`M ${x - 36} -420 H ${x + 36} L ${x} -480 Z`} fill="#0e141b" stroke={C.gold} strokeOpacity={0.7} strokeWidth={3} />
            <rect x={x - 12} y={-380} width={24} height={44} rx={12} fill={C.glow} opacity={0.75} />
          </g>
        ))}
        {[-90, 0, 90].map((x, i) => (
          <rect key={i} x={x - 22} y={-120} width={44} height={90} rx={22} fill={C.glow} opacity={0.55} />
        ))}
        {/* sound rings from minaret */}
        {[0, 1, 2].map((i) => {
          const t = ((lf + i * 28) % 84) / 84;
          return <circle key={i} cx={-260} cy={-360} r={30 + t * 330} fill="none" stroke={ringsColor} strokeWidth={5 * (1 - t)} opacity={(1 - t) * 0.8} />;
        })}
      </g>
      <g transform="translate(290 190) scale(1.3)" color={night ? '#c7bfae' : C.glow} opacity={0.9}>{Icons.moon}</g>
      {(v === 1 || v === 2) && <Char x={lerp(380, 700, walk)} y={880 - Math.abs(Math.sin(lf / 5)) * 6} s={1.2} />}
      {v === 3 && <Tag x={620} y={600} label="آخری اذان؟" color={C.red} f={lf} start={cue(cues, 2)} size={42} />}
    </g>
  );
};

/* ---------------- Section 4 ---------------- */
export const Phone: React.FC<SceneProps> = ({lf, cues}) => (
  <g>
    <Ground />
    <Glow id="ph" x={830} y={640} r={300} color="#7fc4ff" op={0.35 + 0.1 * Math.sin(lf / 6)} />
    <Char x={760} y={860} s={1.6} pose="phone" />
    {[0, 1, 2, 3, 4].map((i) => {
      const st = 10 + i * 14;
      const k = pop(lf, st);
      const y = 560 - ((lf - st) * 1.4) % 260;
      return (
        <g key={i} transform={`translate(${1000 + (i % 3) * 120} ${y}) scale(${k})`} opacity={0.85 * Math.min(1, k)}>
          <rect x={-60} y={-24} width={120} height={48} rx={14} fill="#cfe9ff" opacity={0.9} />
          <circle cx={-36} cy={0} r={10} fill="#3a7bd5" />
          <rect x={-18} y={-8} width={64} height={7} rx={3} fill="#3a7bd5" opacity={0.7} />
          <rect x={-18} y={4} width={40} height={7} rx={3} fill="#3a7bd5" opacity={0.5} />
        </g>
      );
    })}
  </g>
);

export const Tangled: React.FC<SceneProps> = ({lf}) => {
  const ics = ['briefcase', 'coins', 'car', 'bank'];
  return (
    <g>
      <Ground />
      <Char x={960} y={860} s={1.5} />
      {ics.map((ic, i) => {
        const a = lf / 36 + (i * Math.PI) / 2;
        const x = 960 + Math.cos(a) * 380, y = 560 + Math.sin(a) * 120;
        const k = pop(lf, 6 + i * 8);
        return (
          <g key={i} opacity={k}>
            <path d={`M 960 640 Q ${(960 + x) / 2} ${(640 + y) / 2 + 30 * Math.sin(lf / 9 + i)} ${x} ${y}`} stroke={C.gold} strokeOpacity={0.5} strokeWidth={3} fill="none" strokeDasharray="8 8" />
            <g transform={`translate(${x} ${y}) scale(${k * 1.3})`} color={C.gold}>
              <circle r={52} fill="#0b1017" stroke={C.gold} strokeWidth={4} />
              {Icons[ic]}
            </g>
          </g>
        );
      })}
    </g>
  );
};

export const SayLater: React.FC<SceneProps> = ({lf, cues, p}) => {
  const txt: string = p?.t ?? '';
  const many = txt.includes('کل');
  const n = Math.floor(ease(lf, 12, 12 + txt.length * 2.4) * txt.length);
  const bub = pop(lf, 8);
  return (
    <g>
      <Ground />
      {many ? (
        [640, 840, 1040].map((x, i) => <Char key={i} x={x} y={880} s={1.2} op={0.95 - ease(lf, 40 + i * 30, 100 + i * 30) * 0.7} />)
      ) : (
        <Char x={700} y={860} s={1.5} />
      )}
      <g transform={`translate(${many ? 1260 : 1200} 520) scale(${bub})`} opacity={bub}>
        <circle cx={-170} cy={150} r={12} fill="#e9e4d6" />
        <circle cx={-140} cy={118} r={20} fill="#e9e4d6" />
        <rect x={-300} y={-80} width={600} height={160} rx={80} fill="#e9e4d6" />
        <text x={0} y={22} textAnchor="middle" fontFamily={naskh} fontWeight={700} fontSize={50} fill="#1d2430" style={{direction: 'rtl'}}>{txt.slice(0, n)}</text>
      </g>
    </g>
  );
};

export const ClockRun: React.FC<SceneProps> = ({lf, cues}) => {
  const c2 = cue(cues, 2);
  const crack = ease(lf, c2 + 6, c2 + 26);
  const spin = lf * 9 * (1 - ease(lf, c2, c2 + 24));
  return (
    <g>
      <Glow id="cl" x={960} y={590} r={420} color="#ff7a5a" op={0.3} />
      <g transform="translate(960 590)">
        <circle r={200} fill="#0b1017" stroke={C.gold} strokeWidth={10} />
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={0} y1={-176} x2={0} y2={-150} stroke={C.gold} strokeWidth={6} transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={0} y2={-140} stroke={C.cream} strokeWidth={9} strokeLinecap="round" transform={`rotate(${spin})`} />
        <line x1={0} y1={0} x2={0} y2={-90} stroke={C.gold} strokeWidth={13} strokeLinecap="round" transform={`rotate(${spin / 12})`} />
        <circle r={12} fill={C.gold} />
        <path d="M -30 -200 L 10 -140 L -20 -100 L 30 -40 L 0 20 L 60 90" stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - crack)} />
      </g>
      <Tag x={960} y={850} label="تھوڑی دیر" color={C.gold} f={lf} start={cue(cues, 2) - 6} size={44} />
    </g>
  );
};

export const Hourglass: React.FC<SceneProps> = ({lf, dur}) => {
  const k = ease(lf, 0, dur - 10);
  return (
    <g>
      <Glow id="hg" x={960} y={580} r={380} color="#c04a3a" op={0.25} />
      <g transform="translate(960 600)">
        <path d="M -120 -220 H 120 L 120 -190 Q 120 -90 14 0 Q 120 90 120 190 L 120 220 H -120 L -120 190 Q -120 90 -14 0 Q -120 -90 -120 -190 Z" fill="#0b1017" stroke={C.gold} strokeWidth={8} />
        <clipPath id="hgc"><path d="M -110 -210 H 110 L 110 -190 Q 110 -90 8 0 Q 110 90 110 190 L 110 210 H -110 L -110 190 Q -110 90 -8 0 Q -110 -90 -110 -190 Z" /></clipPath>
        <g clipPath="url(#hgc)">
          <rect x={-120} y={-220 + k * 200} width={240} height={200 - k * 200} fill={C.gold} opacity={0.9} />
          <rect x={-120} y={220 - 20 - k * 190} width={240} height={20 + k * 190} fill={C.gold} opacity={0.9} />
          <rect x={-3} y={-20} width={6} height={240} fill={C.gold} opacity={k < 0.97 ? 0.9 : 0} />
        </g>
      </g>
    </g>
  );
};

/* ---------------- Section 5 ---------------- */
export const BowPeople: React.FC<SceneProps> = ({lf, cues}) => {
  const c2 = cue(cues, 2);
  const turn = ease(lf, c2, c2 + 14);
  const away = ease(lf, c2 + 6, c2 + 80);
  return (
    <g>
      <Ground />
      <Char x={560} y={880} s={1.4} rot={ease(lf, cue(cues, 1), cue(cues, 1) + 25, 0, 34)} />
      {[1000, 1200, 1400].map((x, i) => (
        <g key={i}>
          <Char x={x + away * (140 + i * 40)} y={880} s={1.25} cap={false} color="#262b31" flip={turn > 0.5} op={1 - away * 0.85} tint="#999" />
          <Cross x={x} y={520} s={60} f={lf} start={c2 + 12 + i * 6} />
        </g>
      ))}
    </g>
  );
};

export const BowAllah: React.FC<SceneProps> = ({lf, cues}) => {
  const c1 = cue(cues, 1);
  const rise = ease(lf, c1, c1 + 22);
  const light = ease(lf, 6, 40);
  return (
    <g>
      <Ground />
      <Rays x={920} y={870} f={lf} op={light} h={760} />
      <Glow id="ba" x={920} y={760} r={380} op={0.3 + 0.4 * light} />
      <Char x={820} y={870} s={1.6} pose="sujood" op={1 - rise} />
      <Char x={920} y={lerp(900, 870, rise)} s={1.6} op={rise} />
      <Particles f={lf} n={24} />
    </g>
  );
};

export const SujoodNear: React.FC<SceneProps> = ({lf, cues}) => {
  const c1 = cue(cues, 1);
  const near = ease(lf, 0, c1 + 40);
  const orbY = lerp(300, 470, near);
  return (
    <g>
      <Ground />
      <Glow id="sn" x={1180} y={orbY} r={260 + near * 160} op={0.55} />
      <circle cx={1180} cy={orbY} r={46} fill={C.glow} />
      <line x1={960} y1={800} x2={1180} y2={orbY + 40} stroke={C.glow} strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" opacity={0.7} />
      <Mat x={780} y={880} w={420} glow={false} />
      <Char x={700} y={860} s={1.6} pose="sujood" />
      <Tag x={1180} y={700} label="سب سے قریب" f={lf} start={c1} size={44} />
    </g>
  );
};

export const SujoodTears: React.FC<SceneProps> = ({lf, cues}) => {
  const c4 = cue(cues, 4);
  const beam = ease(lf, c4, c4 + 30);
  return (
    <g>
      <Ground />
      <Rays x={780} y={820} f={lf} op={beam} h={800} />
      <Mat x={780} y={880} w={420} glow={false} />
      <Glow id="st" x={905} y={850} r={120 + 20 * Math.sin(lf / 8)} op={ease(lf, cue(cues, 0), cue(cues, 0) + 20) * 0.8} />
      <Char x={700} y={860} s={1.6} pose="sujood" />
      <Badge x={1230} y={540} f={lf} start={cue(cues, 1)} label="دکھ" r={66} color="#d98080">{Icons.heartO}</Badge>
      <Badge x={1430} y={540} f={lf} start={cue(cues, 2)} label="آنسو" r={66} color="#7fc4ff">{Icons.drop}</Badge>
      <Badge x={1630} y={540} f={lf} start={cue(cues, 3)} label="امیدیں" r={66}>{Icons.star}</Badge>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={1430} cy={650 + (((lf - cue(cues, 2)) * 3 + i * 40) % 120)} r={7} fill="#7fc4ff" opacity={lf > cue(cues, 2) ? 0.8 : 0} />
      ))}
      <Tag x={1230} y={860} label="اللہ سنتا ہے" f={lf} start={c4} size={46} />
    </g>
  );
};

export const TellPeople: React.FC<SceneProps> = ({lf}) => (
  <g>
    <Ground />
    <Char x={600} y={880} s={1.4} />
    {[1000, 1200, 1400].map((x, i) => (
      <Char key={i} x={x} y={880} s={1.2} cap={false} color="#262b31" flip tint="#999" />
    ))}
    {[0, 1, 2, 3].map((i) => {
      const t = ((lf + i * 22) % 88) / 88;
      return <circle key={i} cx={720 + t * 480} cy={560 - Math.sin(t * Math.PI) * 60} r={10 + 6 * (1 - t)} fill={C.cream} opacity={(1 - t) * 0.8} />;
    })}
    <Tag x={1200} y={560} label="…" color="#999" f={lf} start={70} size={50} />
  </g>
);

export const DuaScene: React.FC<SceneProps> = ({lf, cues, p}) => {
  const v = p?.v ?? 'ask';
  const f1 = ease(lf, 8, 60);
  return (
    <g>
      <Ground />
      <Mat x={960} y={888} w={460} glow={false} />
      <Glow id="du" x={960} y={640} r={300 + 100 * f1} op={0.25 + 0.4 * f1} />
      <Char x={960} y={870} s={1.7} pose="dua" />
      {v === 'filled' && (
        <g>
          <circle cx={960} cy={560} r={26 + 34 * ease(lf, cue(cues, 1) - 10, cue(cues, 1) + 40)} fill={C.glow} opacity={0.9} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const t = ((lf * 2 + i * 30) % 200) / 200;
            return <path key={i} transform={`translate(${900 + i * 24} ${300 + t * 250}) scale(0.4)`} color={C.glow} opacity={1 - t} d="M 0 -34 L 9 -10 L 34 -10 L 14 6 L 22 32 L 0 16 L -22 32 L -14 6 L -34 -10 L -9 -10 Z" fill={C.glow} />;
          })}
          <Tag x={1400} y={520} label="خالی ہاتھ نہیں" f={lf} start={cue(cues, 1)} size={46} />
        </g>
      )}
      {v === 'tears' &&
        [0, 1, 2].map((i) => {
          const t = ((lf + i * 18) % 54) / 54;
          return <ellipse key={i} cx={940 + i * 20} cy={560 + t * 280} rx={7} ry={11} fill="#7fc4ff" opacity={(1 - t) * 0.9} />;
        })}
      <Particles f={lf} n={22} />
    </g>
  );
};

/* ---------------- Section 6 ---------------- */
export const ScalePrayer: React.FC<SceneProps> = ({lf, cues}) => {
  const ang = pop(lf, 6, 9) * 11;
  const hl = ease(lf, cue(cues, 1), cue(cues, 1) + 14);
  return (
    <g>
      <Ground y={900} />
      <Glow id="sp" x={960} y={620} r={460} op={0.25} />
      <g transform="translate(960 900)">
        <rect x={-10} y={-480} width={20} height={480} fill="#a8803d" />
        <path d="M -110 0 H 110 L 70 -34 H -70 Z" fill="#a8803d" />
        <circle cx={0} cy={-490} r={22} fill={C.gold} />
        <g transform={`translate(0 -480) rotate(${ang})`}>
          <rect x={-380} y={-8} width={760} height={16} rx={8} fill="#c9a05a" />
          {[-380, 380].map((x, i) => {
            const heavy = i === 1;
            return (
              <g key={i} transform={`translate(${x} 0) rotate(${-ang})`}>
                <line x1={0} y1={0} x2={-90} y2={190} stroke={C.gold} strokeWidth={4} />
                <line x1={0} y1={0} x2={90} y2={190} stroke={C.gold} strokeWidth={4} />
                <path d="M -110 190 H 110 Q 100 240 0 240 Q -100 240 -110 190 Z" fill="#a8803d" />
                {heavy && (
                  <g transform="translate(0 150)">
                    <Glow id="nz" x={0} y={0} r={120} op={hl} />
                    <rect x={-70} y={-44} width={140} height={64} rx={8} fill="#0b1017" stroke={C.gold} strokeWidth={4} />
                    <text textAnchor="middle" y={12} fontFamily={naskh} fontWeight={700} fontSize={46} fill={C.cream}>نماز</text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </g>
    </g>
  );
};

export const Strikeout: React.FC<SceneProps> = ({lf, cues}) => {
  const cards: [string, string, number][] = [['بینک بیلنس', 'bank', 1320], ['گاڑی', 'car', 960], ['عہدہ', 'post', 600]];
  return (
    <g>
      {cards.map(([label, ic, x], i) => {
        const k = pop(lf, cue(cues, i) - 14);
        const dim = ease(lf, cue(cues, i) + 8, cue(cues, i) + 20, 1, 0.5);
        return (
          <g key={i} transform={`translate(${x} 580) scale(${k})`} opacity={Math.min(1, k * 2) * dim}>
            <rect x={-150} y={-190} width={300} height={380} rx={18} fill="#0b1017" stroke={C.gold} strokeWidth={4} />
            <g transform="translate(0 -40) scale(3.3)" color={C.gold}>{Icons[ic]}</g>
            <Text x={0} y={140} size={46}>{label}</Text>
            <Cross x={0} y={-10} s={250} f={lf} start={cue(cues, i) + 4} />
          </g>
        );
      })}
    </g>
  );
};

export const CallBack: React.FC<SceneProps> = ({lf, cues}) => {
  const c2 = cue(cues, 2), c3 = cue(cues, 3);
  const cone = ease(lf, 4, 40);
  return (
    <g>
      <Ground />
      <defs>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={C.glow} stopOpacity={0.6} />
          <stop offset="100%" stopColor={C.glow} stopOpacity={0.05} />
        </linearGradient>
      </defs>
      <polygon points="920,0 1000,0 1180,880 740,880" fill="url(#cone)" opacity={cone * 0.9} />
      {[0, 1, 2].map((i) => {
        const t = ((lf - c2 + i * 26) % 78) / 78;
        return <ellipse key={i} cx={960} cy={160} rx={60 + t * 340} ry={20 + t * 70} fill="none" stroke={C.glow} strokeWidth={4 * (1 - t)} opacity={lf > c2 ? (1 - t) * 0.8 : 0} />;
      })}
      <Char x={960} y={880} s={1.4} op={1 - ease(lf, c3, c3 + 40) * 0.35} />
      <g transform={`translate(1230 520) scale(${pop(lf, c3)})`} color={C.gold}>
        <circle r={86} fill="#0b1017" stroke={C.gold} strokeWidth={6} />
        <g transform="scale(1.5)">{Icons.q}</g>
      </g>
    </g>
  );
};

/* ---------------- Section 7 ---------------- */
export const Friends: React.FC<SceneProps> = ({lf}) => (
  <g>
    <Ground />
    <Glow id="fr" x={960} y={700} r={520} color="#ffb060" op={0.25} />
    {[660, 960, 1260].map((x, i) => (
      <g key={i} transform={`translate(0 ${-Math.abs(Math.sin(lf / 9 + i * 2)) * 10})`}>
        <Char x={x} y={880} s={1.25} cap={i !== 1} color="#161a20" tint="#ffb060" />
      </g>
    ))}
    {[0, 1, 2].map((i) => {
      const k = pop(lf, 14 + i * 16);
      return (
        <g key={i} transform={`translate(${760 + i * 240} ${480 - (i % 2) * 40}) scale(${k})`} opacity={k}>
          <rect x={-70} y={-34} width={140} height={68} rx={34} fill="#e9e4d6" />
          {[-24, 0, 24].map((d, j) => (
            <circle key={j} cx={d} cy={0} r={7} fill="#8a7a5a" opacity={0.5 + 0.5 * Math.sin(lf / 5 + j)} />
          ))}
        </g>
      );
    })}
  </g>
);

export const Graves: React.FC<SceneProps> = ({lf}) => {
  const fade = ease(lf, 0, 70);
  return (
    <g>
      <g transform="translate(300 170) scale(1.1)" color="#d9d2bd" opacity={0.9}>{Icons.moon}</g>
      <Ground y={900} w={1600} />
      {[620, 960, 1300].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={850} rx={170} ry={40} fill="#17120f" />
          <path d={`M ${x - 36} 830 V 760 Q ${x} 724 ${x + 36} 760 V 830 Z`} fill="#3a3732" stroke="#5a554c" strokeWidth={3} />
          <g opacity={(1 - fade) * 0.7} transform={`translate(0 ${-fade * 120})`}>
            <Char x={x} y={820} s={1.0} cap={i !== 1} color="#2c3138" tint="#999" />
          </g>
        </g>
      ))}
      <Particles f={lf} n={18} color="#bba88a" />
    </g>
  );
};

export const Calendar: React.FC<SceneProps> = ({lf, cues}) => {
  const c = cue(cues, 0) + 36;
  const tear = ease(lf, c, c + 26);
  return (
    <g>
      <Glow id="ca" x={960} y={600} r={420} color="#b05a4a" op={0.2} />
      <g transform="translate(960 600)">
        <rect x={-210} y={-250} width={420} height={500} rx={22} fill="#0b1017" stroke={C.gold} strokeWidth={5} />
        <rect x={-210} y={-250} width={420} height={96} rx={22} fill="#7b2a2a" />
        <g transform={`translate(${tear * 90} ${tear * -140}) rotate(${tear * 24})`} opacity={1 - tear}>
          <rect x={-190} y={-140} width={380} height={380} rx={14} fill="#e9e4d6" />
          <text textAnchor="middle" y={70} fontFamily={naskh} fontWeight={700} fontSize={190} fill="#1d2430" style={{direction: 'rtl'}}>کل</text>
        </g>
        <g opacity={tear}>
          <rect x={-190} y={-140} width={380} height={380} rx={14} fill="#1a2028" />
          <text textAnchor="middle" y={60} fontFamily={naskh} fontWeight={700} fontSize={190} fill={C.red} opacity={0.9}>✕</text>
        </g>
      </g>
    </g>
  );
};

/* ---------------- Section 8-9 ---------------- */
export const Door: React.FC<SceneProps> = ({lf, cues}) => {
  const open = pop(lf, cue(cues, 1) - 4, 14);
  const c2 = cue(cues, 2);
  return (
    <g>
      <Ground />
      <g transform="translate(1100 880)">
        <rect x={-190} y={-520} width={380} height={520} rx={10} fill="#0b1017" stroke={C.gold} strokeWidth={6} />
        <rect x={-170} y={-500} width={340} height={500} fill={C.glow} opacity={0.15 + 0.8 * open} />
        <Glow id="dr" x={0} y={-250} r={420} op={open * 0.9} />
        <g transform={`scale(${1 - open * 0.8} 1)`} style={{transformOrigin: '-170px 0'}}>
          <rect x={-170} y={-500} width={340} height={500} fill="#3b2a1c" stroke={C.gold} strokeWidth={3} />
          <circle cx={130} cy={-250} r={12} fill={C.gold} />
        </g>
      </g>
      <Char x={660} y={880} s={1.5} />
      {lf > c2 && <Particles f={lf} n={30} />}
    </g>
  );
};

export const OneStep: React.FC<SceneProps> = ({lf, cues}) => {
  const c1 = cue(cues, 1);
  const step = ease(lf, c1, c1 + 24);
  const smoke = 1 - ease(lf, c1, c1 + 40);
  return (
    <g>
      <Ground w={1700} />
      {[0, 1, 2, 3].map((i) => {
        const on = i === 0 ? step : ease(lf, c1 + 30 + i * 22, c1 + 50 + i * 22);
        return (
          <g key={i}>
            <ellipse cx={1000 + i * 180} cy={870 - i * 6} rx={70} ry={20} fill="#1f2a2e" stroke={C.gold} strokeWidth={3} />
            <ellipse cx={1000 + i * 180} cy={870 - i * 6} rx={70} ry={20} fill={C.glow} opacity={on * 0.7} />
          </g>
        );
      })}
      <Glow id="os" x={1620} y={640} r={380} op={0.35 + 0.4 * ease(lf, c1, c1 + 90)} />
      <Char x={lerp(620, 800, step)} y={870 - Math.sin(step * Math.PI) * 18} s={1.5} />
      <g opacity={smoke * 0.85}>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={560 + i * 58 + Math.sin(lf / 14 + i) * 14} cy={500 - (i % 2) * 36 - (1 - smoke) * 120} r={42 + (i % 3) * 14} fill="#2a0e12" opacity={0.8} />
        ))}
      </g>
    </g>
  );
};

export const Wudu: React.FC<SceneProps> = ({lf, cues}) => {
  const c0 = cue(cues, 0), c1 = cue(cues, 1);
  const mat = pop(lf, c1 - 6);
  return (
    <g>
      <Ground />
      <g opacity={1 - ease(lf, c1 + 20, c1 + 40) * 0.0}>
        <ellipse cx={620} cy={850} rx={140} ry={34} fill="#14313a" stroke="#7fc4ff" strokeWidth={4} />
        {[0, 1, 2].map((i) => {
          const t = ((lf - c0 + i * 14) % 42) / 42;
          return <ellipse key={i} cx={620} cy={500 + t * 340} rx={9} ry={14} fill="#7fc4ff" opacity={lf > c0 - 6 ? 0.85 * (1 - t * 0.2) : 0} />;
        })}
        {[0, 1].map((i) => {
          const t = ((lf + i * 20) % 40) / 40;
          return <ellipse key={i} cx={620} cy={850} rx={20 + t * 90} ry={5 + t * 20} fill="none" stroke="#7fc4ff" strokeWidth={3} opacity={1 - t} />;
        })}
        <path d="M 600 470 H 640 V 500 H 600 Z" fill="#a8803d" />
      </g>
      <g transform={`translate(1160 0) scale(${0.6 + 0.4 * mat})`} opacity={mat} style={{transformOrigin: '1160px 860px'}}>
        <Mat x={0} y={880} w={520} />
      </g>
      <Char x={lerp(900, 1160, ease(lf, c1, c1 + 40))} y={880} s={1.55} pose={lf > c1 + 44 ? 'kneel' : 'stand'} />
    </g>
  );
};

/* ---------------- Tail ---------------- */
export const Outro: React.FC<SceneProps> = ({lf, dur, vert}) => {
  const t = lf / 30;
  const cards = [
    {a: 0, b: 6.5, txt: 'یا اللہ! میں لوٹ آیا ہوں۔'},
    {a: 6.8, b: 15.2, txt: 'وہ رب سچی توبہ کرنے والے کو کبھی رد نہیں کرتا۔'},
    {a: 15.6, b: 99, txt: 'اس سے پہلے کہ لوگ تیری نماز پڑھیں… تُو اپنی نماز پڑھ لے۔'},
  ];
  const dome = pop(lf, 10);
  return (
    <g>
      <Ground y={820} />
      <Glow id="od" x={960} y={560} r={500} op={0.5} />
      <g transform={`translate(960 600) scale(${dome})`}>
        <path d="M -220 160 Q -220 -180 0 -190 Q 220 -180 220 160 Z" fill="#cfe9ff" opacity={0.12} stroke="#cfe9ff" strokeOpacity={0.5} strokeWidth={4} />
        <ellipse cx={0} cy={150} rx={170} ry={36} fill="#3a2a16" />
        {Array.from({length: 18}).map((_, i) => (
          <circle key={i} cx={-130 + (i % 9) * 32 + (i > 8 ? 14 : 0)} cy={120 - Math.floor(i / 9) * 30 - (i % 3) * 8} r={20} fill={C.glow} opacity={0.9} />
        ))}
      </g>
      <Particles f={lf} n={30} />
      {cards.map((c, i) => {
        const o = ease(t, c.a, c.a + 0.8) * (1 - ease(t, c.b - 0.8, c.b));
        const ws = c.txt.split(' ');
        const lines = vert && ws.length > 3 ? [ws.slice(0, Math.ceil(ws.length / 2)).join(' '), ws.slice(Math.ceil(ws.length / 2)).join(' ')] : [c.txt];
        const cw = vert ? 980 : 1320;
        return (
          <g key={i} opacity={o} transform={`translate(0 ${(1 - o) * 14})`}>
            <rect x={960 - cw / 2} y={830} width={cw} height={vert ? 100 + lines.length * 80 : 130} rx={22} fill="#0b1017" opacity={0.7} />
            {lines.map((ln, j) => (
              <text key={j} x={960} y={vert ? 920 + j * 84 : 920} textAnchor="middle" fontFamily={nastaliq} fontWeight={700} fontSize={vert ? 54 : 50} fill={C.cream} style={{direction: 'rtl'}}>{ln}</text>
            ))}
          </g>
        );
      })}
    </g>
  );
};

export const CTA: React.FC<SceneProps> = ({lf}) => {
  const items: [string, string, number][] = [['لائک', 'heartO', 1370], ['ری پوسٹ', 'repost', 1090], ['کمنٹ', 'comment', 810], ['فالو', 'plus', 530]];
  const txt = 'اِن شاء اللہ';
  const n = Math.floor(ease(lf, 130, 170) * txt.length);
  return (
    <g>
      <Glow id="ct" x={960} y={560} r={560} op={0.3} />
      {items.map(([l, ic, x], i) => (
        <Badge key={i} x={x} y={500} f={lf} start={14 + i * 34} label={l} r={80}>{Icons[ic]}</Badge>
      ))}
      <g opacity={pop(lf, 120)} transform="translate(810 760)">
        <rect x={-190} y={-44} width={380} height={88} rx={44} fill="#e9e4d6" />
        <text y={16} textAnchor="middle" fontFamily={naskh} fontWeight={700} fontSize={46} fill="#1d2430" style={{direction: 'rtl'}}>{txt.slice(0, n)}</text>
      </g>
      <Particles f={lf} n={26} />
    </g>
  );
};

export const TEMPLATES: Record<string, React.FC<SceneProps>> = {
  Hook, MatFades, Rise, Janaza, OrbQ, Blessings, FiveCalls, Azan, Phone, Tangled, SayLater, ClockRun, Hourglass,
  BowPeople, BowAllah, SujoodNear, SujoodTears, TellPeople, DuaScene, ScalePrayer, Strikeout, CallBack, Friends,
  Graves, Calendar, Door, OneStep, Wudu, Outro, CTA,
};
