import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import scenesJson from '../data/scenes.json';
import timings from '../data/timings.json';
import config from '../data/config.json';
import {BG, C, FPS, Particles, ease, fin, naskh, nastaliq, sec} from './lib';
import {TEMPLATES} from './scenes';

type Sc = {id: string; from?: number; to?: number; at?: number[]; sec: [number, number | string]; head: string; sub: string; emo: string; tpl: string; p?: any};
type Built = Sc & {start: number; end: number; idx: number; cues: number[]};

const TOTAL = config.durationSec;
const urduDigits = (n: number, pad = 2) => String(n).padStart(pad, '0').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]);

const buildScenes = (): Built[] => {
  const out: Built[] = [];
  let prevEnd = 0;
  (scenesJson as Sc[]).forEach((s, idx) => {
    let start: number;
    if (s.at) start = s.at[0];
    else start = idx === 0 ? 0 : Math.max(prevEnd, timings[s.from!].start - 0.45);
    out.push({...s, start, end: 0, idx, cues: []});
    prevEnd = start;
  });
  out.forEach((s, i) => {
    s.end = i + 1 < out.length ? out[i + 1].start : TOTAL;
    if (s.from !== undefined) {
      for (let k = s.from; k <= s.to!; k++) s.cues.push(sec(timings[k].start - s.start));
    }
  });
  return out;
};
const SCENES = buildScenes();

/* vertical (9:16) framing per template: s = zoom, cx = stage x-centre */
const VIEW: Record<string, {s: number; cx: number}> = {
  Hook: {s: 1.15, cx: 960}, MatFades: {s: 0.95, cx: 1030}, Rise: {s: 1.4, cx: 860}, Janaza: {s: 1.0, cx: 960}, OrbQ: {s: 1.4, cx: 960},
  Blessings: {s: 1.15, cx: 970}, FiveCalls: {s: 0.85, cx: 960}, Azan: {s: 0.92, cx: 880}, Phone: {s: 1.3, cx: 960}, Tangled: {s: 1.3, cx: 960},
  SayLater: {s: 1.0, cx: 1040}, ClockRun: {s: 1.6, cx: 960}, Hourglass: {s: 1.7, cx: 960}, BowPeople: {s: 0.95, cx: 1000}, BowAllah: {s: 1.6, cx: 900},
  SujoodNear: {s: 1.25, cx: 940}, SujoodTears: {s: 0.8, cx: 1150}, TellPeople: {s: 1.05, cx: 1000}, DuaScene: {s: 1.15, cx: 1000},
  ScalePrayer: {s: 1.0, cx: 960}, Strikeout: {s: 1.0, cx: 960}, CallBack: {s: 1.45, cx: 1000}, Friends: {s: 1.35, cx: 960}, Graves: {s: 1.0, cx: 960},
  Calendar: {s: 1.8, cx: 960}, Door: {s: 1.3, cx: 940}, OneStep: {s: 0.88, cx: 1100}, Wudu: {s: 1.0, cx: 990}, Outro: {s: 1.0, cx: 960}, CTA: {s: 0.98, cx: 960},
};

/* ---------------- headline ---------------- */
const Headline: React.FC<{sc: Built; lf: number; v: boolean}> = ({sc, lf, v}) => {
  const words = sc.head.split(' ');
  const long = sc.head.length > 24;
  return (
    <div style={v ? {position: 'absolute', right: 70, top: 150, width: 940, direction: 'rtl', textAlign: 'right'} : {position: 'absolute', right: 110, top: 96, width: 1500, direction: 'rtl', textAlign: 'right'}}>
      <div style={{fontFamily: nastaliq, fontWeight: 700, fontSize: v ? (long ? 68 : 86) : long ? 78 : 96, lineHeight: v ? 1.8 : 1.85, color: C.cream, display: 'flex', flexWrap: 'wrap', gap: '0 26px', textShadow: '0 4px 24px rgba(0,0,0,.45)'}}>
        {words.map((w, i) => {
          const k = ease(lf, 4 + i * 4, 4 + i * 4 + 12);
          return (
            <span key={i} style={{opacity: 0.12 + 0.88 * k, transform: `translateY(${(1 - k) * 14}px)`, display: 'inline-block'}}>{w}</span>
          );
        })}
      </div>
      {sc.sub && (
        <div style={{fontFamily: naskh, fontWeight: 600, fontSize: v ? 38 : 36, color: C.cream, opacity: 0.7 * ease(lf, 16, 30), marginTop: -4}}>{sc.sub}</div>
      )}
    </div>
  );
};

/* ---------------- scene wrapper ---------------- */
const SceneWrap: React.FC<{sc: Built; realDur: number; v: boolean}> = ({sc, realDur, v}) => {
  const lf = useCurrentFrame();
  const Comp = TEMPLATES[sc.tpl];
  const [c0, c1] = BG[sc.emo] ?? BG.calm;
  const out = 1 - ease(lf, realDur, realDur + 12);
  const o = fin(lf, 0, 12) * out;
  const prog = Math.min(1, lf / realDur);
  const scale = 1 + 0.045 * prog;
  const tx = -14 * prog;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, ${c0} 0%, ${c1} 85%)`, opacity: sc.idx === 0 ? fin(lf, 0, 20) : fin(lf, 0, 14)}} />
      <AbsoluteFill style={{opacity: o}}>
        {v ? (() => {
          const vw = sc.tpl === 'DuaScene' && sc.p?.v === 'filled' ? {s: 1.0, cx: 1040} : VIEW[sc.tpl] ?? {s: 1.1, cx: 960};
          const wide = sc.tpl === 'SayLater' && sc.p?.t?.includes('کل') ? {s: 0.95, cx: 1100} : vw;
          return (
            <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
              <g transform={`translate(540 1010) scale(${wide.s * scale}) translate(${-wide.cx + tx} -560)`}>
                <Comp lf={lf} cues={sc.cues} p={sc.p} dur={realDur} vert />
              </g>
            </svg>
          );
        })() : (
          <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute'}}>
            <g transform={`translate(${960 + tx} 600) scale(${scale}) translate(-960 -600)`}>
              <Comp lf={lf} cues={sc.cues} p={sc.p} dur={realDur} />
            </g>
          </svg>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- captions ---------------- */
type Page = {start: number; end: number; words: {w: string; start: number; end: number}[]};
const makePages = (maxW: number): Page[] => {
  const pages: Page[] = [];
  (timings as any[]).forEach((ph) => {
    const ws = ph.words as {w: string; start: number; end: number}[];
    const per = ws.length > maxW + 2 ? Math.ceil(ws.length / Math.ceil(ws.length / maxW)) : ws.length;
    for (let i = 0; i < ws.length; i += per) {
      const part = ws.slice(i, i + per);
      pages.push({start: part[0].start, end: part[part.length - 1].end, words: part});
    }
  });
  return pages;
};
const PAGES_H = makePages(5);
const PAGES_V = makePages(4);

const Captions: React.FC<{v: boolean}> = ({v}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const PAGES = v ? PAGES_V : PAGES_H;
  const page = PAGES.find((p, i) => t >= p.start - 0.1 && t < Math.min(p.end + 0.35, (PAGES[i + 1]?.start ?? 1e9) - 0.05));
  if (!page) return null;
  const out = 1 - ease(t, page.end + 0.15, page.end + 0.35);
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: v ? 760 : 380, background: 'linear-gradient(to top, rgba(0,0,0,.42), rgba(0,0,0,0))', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: v ? 50 : 120, right: v ? 50 : 120, bottom: v ? 300 : 60, display: 'flex', justifyContent: 'center', opacity: out}}>
        <div style={{direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: v ? '0 22px' : '0 26px', fontFamily: nastaliq, fontWeight: 700, fontSize: v ? 84 : 80, lineHeight: 1.9, color: C.cream, textShadow: '0 4px 22px rgba(0,0,0,.65), 0 1px 3px rgba(0,0,0,.6)'}}>
          {page.words.map((w, i) => {
            const k = ease(t, w.start - 0.04, w.start + 0.16);
            const cur = t >= w.start && (i === page.words.length - 1 || t < page.words[i + 1].start);
            return (
              <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 18}px) scale(${0.94 + 0.06 * k})`, color: cur ? C.glow : C.cream}}>{w.w}</span>
            );
          })}
        </div>
      </div>
    </>
  );
};

/* ---------------- chrome ---------------- */
const Title: React.FC<{v: boolean}> = ({v}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: v ? 150 : 90, display: 'flex', justifyContent: 'center', direction: 'rtl'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '0 36px', fontFamily: nastaliq, fontWeight: 700, fontSize: v ? 92 : 84, lineHeight: 1.9, color: C.cream, textShadow: '0 4px 24px rgba(0,0,0,.55)', borderBottom: `3px solid ${C.gold}`}}>
      <span>اللہ کا پیغام</span>
      <svg width={v ? 70 : 62} height={v ? 70 : 62} viewBox="-50 -45 100 90"><path d="M 0 36 C -58 -6 -34 -44 -4 -20 C 4 -30 20 -42 36 -32 C 58 -16 40 12 0 36 Z" fill="#e0453f" /></svg>
    </div>
  </div>
);

const Chrome: React.FC<{v: boolean}> = ({v}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const sc = [...SCENES].reverse().find((s) => t >= s.start) ?? SCENES[0];
  const pct = Math.min(1, t / TOTAL);
  const label = {fontFamily: naskh, fontWeight: 600, fontSize: v ? 24 : 22, letterSpacing: 1, color: C.cream, opacity: 0.55} as const;
  return (
    <>
      <div style={{position: 'absolute', top: v ? 64 : 26, left: v ? 50 : 56, right: v ? 50 : 56, display: 'flex', justifyContent: 'space-between', direction: 'ltr'}}>
        <div style={label}>{config.brand || config.series}</div>
        <div style={{...label, direction: 'rtl'}}>{urduDigits(sc.sec[0] as number)} / {sc.sec[1]}</div>
        <div style={{...label, direction: 'rtl'}}>{config.series} · {urduDigits(sc.idx + 1, 3)}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, background: 'rgba(255,255,255,.08)'}}>
        <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: `${pct * 100}%`, background: C.gold}} />
      </div>
    </>
  );
};

const Layout: React.FC<{v: boolean}> = ({v}) => {
  const f = useCurrentFrame();
  const endFade = 1 - ease(f, Math.ceil(TOTAL * FPS) - 24, Math.ceil(TOTAL * FPS) - 2);
  const W = v ? 1080 : 1920, H = v ? 1920 : 1080;
  return (
    <AbsoluteFill style={{background: '#06080b'}}>
      <Audio src={staticFile('voice.mp3')} />
      <AbsoluteFill style={{opacity: endFade}}>
        {SCENES.map((s, i) => {
          const from = sec(s.start);
          const realDur = sec(s.end) - from;
          return (
            <Sequence key={s.id} from={from} durationInFrames={realDur + (i + 1 < SCENES.length ? 18 : 0)} layout="none">
              <SceneWrap sc={s} realDur={realDur} v={v} />
            </Sequence>
          );
        })}
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', pointerEvents: 'none'}}>
          <Particles f={f} n={v ? 22 : 16} seed="dust" sz={2} w={W} h={H} />
        </svg>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)', pointerEvents: 'none'}} />
        <Title v={v} />
        <Captions v={v} />
        <Chrome v={v} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const Main: React.FC = () => <Layout v={false} />;
export const MainV: React.FC = () => <Layout v />;
