import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Icon, IconName} from '../campaign/Icons';
import {KWord} from '../campaign/Kinetic';
import {EASE, lerp, mixHex, pr, sp, SPRING} from '../campaign/motion';
import {SafeOverlay} from '../campaign/SafeOverlay';
import {FontGate} from '../components/FontGate';
import {Grain} from '../components/Paper';

// ============================================================================
// TNEVE para Empresas — lançamento da página. Paleta e componentes da própria landing
// (artifact "versão 5"): tinta escura + palavra em rosa, ouro #FCC549, ciano, trama orgânica.
// ============================================================================
export const LP_DURATION = 20;
const K = {
  off: '#F9FAFD', tinta: '#10232E', tinta2: '#3C5464', tinta3: '#5E7383', petro: '#043A4B', petro2: '#1C3E52', noite: '#0E2230',
  rosaT: '#E0567F', rosaV: '#F07CA0', rosa: '#E88AA6', ciano: '#4EB2C9', cianoT: '#2499B5', cianoTxt: '#1D7A90', ouro: '#FCC549', ouroSoft: '#FBE3A9',
  nevoa: '#EAF3F6',
};
const T = {
  kicker: 0.15, l1: 0.3, l2: 0.58, l3: 0.86, hookOut: 2.85,
  s2: 3.05, browserIn: 3.0, heroH1: 3.5, heroArt: 3.7, heroChip: 4.25, s2Out: 6.4,
  detach: 6.55, s3: 6.95, spread: 7.05, s3Out: 10.55, collapse: [10.45, 10.9] as const, toPhoto: 10.75,
  s4: 11.05, nomapa: 11.75, s4Out: 14.75, toPetrol: 14.85,
  lockup: 15.3, pill: 15.5, s5: 15.65, cta: 16.25, url: 16.6,
};

type F = {frame: number; fps: number; sec: number};
const useF = (): F => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, sec: frame / fps};
};
type R = {x: number; y: number; w: number; h: number; r: number; rot: number};
const mixR = (t: number, a: R, b: R): R => ({x: lerp(t, a.x, b.x), y: lerp(t, a.y, b.y), w: lerp(t, a.w, b.w), h: lerp(t, a.h, b.h), r: lerp(t, a.r, b.r), rot: lerp(t, a.rot, b.rot)});
const shadow = (z: number, ry = 0) =>
  `${-ry * 1.4}px ${20 + 36 * z}px ${54 + 56 * z}px rgba(16,35,46,${0.1 + 0.14 * z}), 0 ${2 + 3 * z}px ${8 + 6 * z}px rgba(16,35,46,0.05)`;

/** Trama orgânica da landing (máscara colorida). */
const Trama: React.FC<{x: number; y: number; size: number; color: string; o: number; reveal: number; rot: number; k?: number}> = ({x, y, size, color, o, reveal, rot, k = 0}) =>
  reveal > 0.002 && o > 0.002 ? (
    <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o, transform: `rotate(${rot}deg) scale(${1 + 0.04 * k})`,
      background: color, WebkitMaskImage: `url(${staticFile('lp/trama.webp')}), radial-gradient(circle, #000 ${reveal * 60}%, transparent ${reveal * 60 + 14}%)`,
      WebkitMaskComposite: 'source-in', maskImage: `url(${staticFile('lp/trama.webp')}), radial-gradient(circle, #000 ${reveal * 60}%, transparent ${reveal * 60 + 14}%)`,
      maskComposite: 'intersect', WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}} />
  ) : null;

/** Título com palavra de destaque em rosa (composição da landing). */
const Title: React.FC<{lines: {t: string; c?: string}[][]; at: number; out?: number; x: number; y: number; size: number; align?: 'left' | 'center'; color?: string}> = ({
  lines, at, out, x, y, size, align = 'left', color = K.tinta,
}) => (
  <div style={{position: 'absolute', left: align === 'left' ? x : 0, width: align === 'center' ? 1080 : undefined, top: y, textAlign: align,
    fontFamily: 'Poppins', fontWeight: 700, fontSize: size, lineHeight: 1.04, letterSpacing: '-0.045em', color}}>
    {lines.map((ln, li) => (
      <div key={li} style={{whiteSpace: 'nowrap'}}>
        {ln.map((w, wi) => (
          <React.Fragment key={wi}>
            <KWord text={w.t} at={at + li * 0.16 + wi * 0.07 * (1 - 0.12 * wi)} out={out} style={{color: w.c}} tilt={4} />
            {wi < ln.length - 1 ? <span style={{display: 'inline-block', width: '0.24em'}} /> : null}
          </React.Fragment>
        ))}
      </div>
    ))}
  </div>
);

// ---------------------------------------------------------------------------
// Hero da landing (coordenadas de design 1280 px de largura)
// ---------------------------------------------------------------------------
const HERO_CHIP = {x: 700, y: 560, w: 300, h: 84};
const EvChip: React.FC<{label: string; title: string; icon: IconName; scale?: number; iconRot?: number}> = ({label, title, icon, scale = 1, iconRot = -40}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14 * scale, padding: `${10 * scale}px ${26 * scale}px ${10 * scale}px ${10 * scale}px`, borderRadius: 999,
    background: 'rgba(255,255,255,0.97)', whiteSpace: 'nowrap', boxShadow: `0 1px 2px rgba(16,35,46,.05), 0 ${24 * scale}px ${44 * scale}px -${22 * scale}px rgba(16,35,46,.45)`}}>
    <div style={{width: 64 * scale, height: 64 * scale, borderRadius: '50%', background: K.ouroSoft, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Icon name={icon} size={30 * scale} color={K.petro} stroke={2} style={{transform: `rotate(${iconRot}deg)`}} />
    </div>
    <div style={{width: 1.5 * scale, height: 40 * scale, background: 'rgba(16,35,46,0.12)'}} />
    <div>
      <div style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 15 * scale, letterSpacing: '0.2em', color: K.petro, textTransform: 'uppercase'}}>{label}</div>
      <div style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 29 * scale, color: K.tinta, letterSpacing: '-0.01em'}}>{title}</div>
    </div>
  </div>
);

const Hero: React.FC<{hideChip: boolean}> = ({hideChip}) => {
  const {frame, fps, sec} = useF();
  const art = sp(frame, fps, T.heroArt, SPRING.soft);
  const chip = sp(frame, fps, T.heroChip, SPRING.settle);
  const fl = Math.sin(sec * 1.4) * 6;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1280, height: 1400, background: K.off, overflow: 'hidden'}}>
      {/* nav */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1280, height: 96, borderBottom: '1px solid rgba(16,35,46,.08)', background: '#FFF'}}>
        <Img src={staticFile('lp/symbol.webp')} style={{position: 'absolute', left: 64, top: 28, height: 40}} />
        <div style={{position: 'absolute', left: 118, top: 24, fontFamily: 'Poppins', fontWeight: 700, fontSize: 34, color: K.petro, letterSpacing: '-0.02em'}}>tneve</div>
        <div style={{position: 'absolute', left: 330, top: 36, display: 'flex', gap: 30, fontFamily: 'Inter', fontWeight: 500, fontSize: 19, color: K.tinta2}}>
          {['Início', 'Como funciona', 'Postagens', 'Depoimentos', 'Para Empresas'].map((t) => <span key={t}>{t}</span>)}
        </div>
        <div style={{position: 'absolute', right: 64, top: 20, height: 56, padding: '0 28px', borderRadius: 28, background: K.ciano, color: '#FFF', fontFamily: 'Inter', fontWeight: 700, fontSize: 19,
          display: 'flex', alignItems: 'center'}}>Baixar app</div>
      </div>
      {/* coluna de texto */}
      <div style={{position: 'absolute', left: 80, top: 178, height: 50, padding: '0 22px 0 16px', borderRadius: 25, background: '#E4F2F6', display: 'flex', alignItems: 'center', gap: 10}}>
        <Icon name="pin" size={22} color={K.ciano} stroke={2.2} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 19, color: K.cianoTxt}}>TNEVE para empresas</span>
      </div>
      <div style={{position: 'absolute', left: 78, top: 258, fontFamily: 'Poppins', fontWeight: 700, fontSize: 78, lineHeight: 1, letterSpacing: '-0.048em', color: K.tinta}}>
        {[['Coloque', 'seu'], ['negócio', 'no', 'mapa'], ['dos', 'eventos.']].map((ln, li) => (
          <div key={li} style={{whiteSpace: 'nowrap'}}>
            {ln.map((w, wi) => (
              <React.Fragment key={w}>
                <KWord text={w} at={T.heroH1 + li * 0.12 + wi * 0.05} style={{color: w === 'eventos.' ? K.rosaT : undefined}} />
                {wi < ln.length - 1 ? <span style={{display: 'inline-block', width: '0.24em'}} /> : null}
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 80, top: 520, width: 520, fontFamily: 'Inter', fontSize: 23, lineHeight: 1.55, color: K.tinta2, opacity: pr(frame, fps, 3.85, 4.3, EASE.out)}}>
        As pessoas usam o TNEVE para descobrir lugares e eventos perto delas. Faça seu negócio parte dessas descobertas.
      </div>
      <div style={{position: 'absolute', left: 80, top: 668, display: 'flex', gap: 16, opacity: pr(frame, fps, 4.0, 4.4, EASE.out), transform: `translateY(${(1 - pr(frame, fps, 4.0, 4.5, EASE.out)) * 14}px)`}}>
        <div style={{height: 66, padding: '0 8px 0 30px', borderRadius: 33, background: K.petro, display: 'flex', alignItems: 'center', gap: 18, fontFamily: 'Poppins', fontWeight: 600, fontSize: 21, color: '#FFF'}}>
          Cadastrar meu negócio
          <div style={{width: 50, height: 50, borderRadius: 25, background: K.ouro, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon name="arrowRight" size={24} color={K.tinta} stroke={2.4} /></div>
        </div>
        <div style={{height: 66, padding: '0 30px', borderRadius: 33, boxShadow: 'inset 0 0 0 2px rgba(16,35,46,.14)', display: 'flex', alignItems: 'center', fontFamily: 'Poppins', fontWeight: 600, fontSize: 21, color: K.tinta}}>Tirar dúvidas</div>
      </div>
      {/* arte: trama rosa + placa + celular + chip */}
      <Trama x={960} y={520} size={600} color={K.rosaV} o={0.5} reveal={pr(frame, fps, T.heroArt - 0.2, T.heroArt + 0.9, EASE.out)} rot={sec * 3} />
      <div style={{position: 'absolute', left: 900, top: 300, width: 300, height: 470, borderRadius: 56, background: K.rosaV, opacity: 0.92,
        transform: `rotate(${lerp(art, -4, -16)}deg) translateY(${(1 - art) * 80}px)`, transformOrigin: '50% 60%'}} />
      <div style={{position: 'absolute', left: 820, top: 230 + (1 - art) * 260 + fl * 0.4, width: 300, height: 620, perspective: 1600, opacity: Math.min(1, art * 2)}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 50, background: '#0C1014', boxShadow: '0 50px 80px -30px rgba(16,35,46,.55), inset 0 0 0 2px #39414A',
          transform: `rotateY(${lerp(art, -30, -14)}deg) rotateX(${lerp(art, 14, 6)}deg) rotateZ(${lerp(art, 8, 4)}deg)`}}>
          <div style={{position: 'absolute', inset: 9, borderRadius: 42, overflow: 'hidden', background: '#FFF'}}>
            <Img src={staticFile('lp/overview.webp')} style={{width: '100%', display: 'block'}} />
            <div style={{position: 'absolute', top: 10, left: '50%', width: 92, height: 26, marginLeft: -46, borderRadius: 13, background: '#050607'}} />
          </div>
        </div>
      </div>
      {!hideChip ? (
        <div style={{position: 'absolute', left: HERO_CHIP.x, top: HERO_CHIP.y - fl, transform: `scale(${lerp(chip, 0.8, 1)})`, opacity: Math.min(1, chip * 2), transformOrigin: '20% 50%'}}>
          <EvChip label="Evento" title="Hoje à noite" icon="ticket" />
        </div>
      ) : null}
      {/* próxima seção: a cidade */}
      <div style={{position: 'absolute', left: 80, top: 900, width: 1120, height: 480, borderRadius: 40, overflow: 'hidden'}}>
        <Img src={staticFile('lp/city.webp')} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.05 + 0.02 * Math.sin(sec * 0.4)})`}} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
const BROWSER = {w: 1000, h: 1060, top: 64};
const KB = BROWSER.w / 1280;
const CARDS: {t: string; icon: IconName; tile: string; ink: string; x: number; y: number}[] = [
  {t: 'Mais visibilidade', icon: 'eye', tile: '#E1F2F7', ink: K.cianoT, x: 500, y: 800},
  {t: 'Seus eventos', icon: 'ticket', tile: K.ouroSoft, ink: K.petro, x: 580, y: 968},
  {t: 'Suas ofertas', icon: 'tag', tile: '#FCE6EE', ink: K.rosaT, x: 500, y: 1136},
  {t: 'Conexão com o público', icon: 'users', tile: '#DCEBF0', ink: K.petro, x: 580, y: 1304},
];
const CW = 720;
const CH = 150;
const PHOTO: R = {x: 540, y: 1075, w: 640, h: 820, r: 56, rot: 7};
const FULL: R = {x: 540, y: 960, w: 1080, h: 1920, r: 0, rot: 0};

export const LaunchLP: React.FC<{guides: boolean}> = ({guides}) => {
  const f = useF();
  const {frame, fps, sec} = f;

  // ---------- 01 · abertura
  const hookTrama = pr(frame, fps, 0.5, 1.8, EASE.out) * (1 - pr(frame, fps, T.hookOut, T.hookOut + 0.5, EASE.out));
  const land = pr(frame, fps, 1.1, 1.2, EASE.out) * (1 - pr(frame, fps, 1.2, 1.9, EASE.out));
  const kick = sp(frame, fps, T.kicker, SPRING.ui);

  // ---------- 02 · navegador
  const bIn = sp(frame, fps, T.browserIn, SPRING.soft);
  const drift = pr(frame, fps, T.browserIn + 0.6, T.detach, EASE.inOut);
  const bOut = pr(frame, fps, T.detach - 0.05, T.detach + 0.75, EASE.inOut);
  const bScale = lerp(bIn, 0.86, 1) * lerp(drift, 1, 1.04) * (1 - 0.16 * bOut);
  const bx = 540;
  const by = 1130 + (1 - bIn) * 900 + 140 * bOut;
  const brx = lerp(bIn, 26, 7) - 4 * drift + 10 * bOut;
  const bry = lerp(bIn, -10, -5) + 4 * drift;

  // chip do hero → card "Seus eventos"
  const chipStart: R = {
    x: bx - (BROWSER.w / 2) * bScale + (HERO_CHIP.x + HERO_CHIP.w / 2) * KB * bScale,
    y: by - (BROWSER.h / 2) * bScale + (BROWSER.top + (HERO_CHIP.y + HERO_CHIP.h / 2) * KB) * bScale,
    w: HERO_CHIP.w * KB * bScale, h: HERO_CHIP.h * KB * bScale, r: 42, rot: 0,
  };
  const chipT = sp(frame, fps, T.detach, SPRING.soft);
  const coll = pr(frame, fps, T.collapse[0], T.collapse[1], EASE.inOut);

  // ---------- 04 · foto
  const toPhoto = sp(frame, fps, T.toPhoto, SPRING.soft);
  const toPetrol = sp(frame, fps, T.toPetrol, {damping: 26, stiffness: 90, mass: 1});
  const petrolFill = pr(frame, fps, T.toPetrol + 0.05, T.toPetrol + 0.5, EASE.inOut);
  const cam4 = pr(frame, fps, 11.0, 14.85, EASE.linear);

  const card2Base: R = {x: CARDS[1].x, y: CARDS[1].y, w: CW, h: CH, r: 40, rot: 0};
  let c2 = sec < T.toPhoto ? mixR(chipT, chipStart, card2Base) : mixR(toPhoto, card2Base, {...PHOTO, rot: PHOTO.rot - 1.5 * cam4});
  if (sec >= T.toPetrol) c2 = mixR(toPetrol, {...PHOTO, rot: PHOTO.rot - 1.5 * cam4}, FULL);
  const photoO = pr(frame, fps, T.toPhoto + 0.18, T.toPhoto + 0.6, EASE.out);

  // ---------- 05 · encerramento
  const petrol = sec >= T.toPetrol + 0.9;
  const lock = sp(frame, fps, T.lockup, SPRING.soft);
  const pill = sp(frame, fps, T.pill, SPRING.ui);
  const cta = sp(frame, fps, T.cta, SPRING.settle);
  const url = pr(frame, fps, T.url, T.url + 0.5, EASE.out);
  const nudge = sec > 17.2 ? Math.max(0, Math.sin(((sec - 17.2) / 1.3) * Math.PI * 2)) * 12 : 0;

  return (
    <FontGate>
      <AbsoluteFill style={{background: K.off}}>
        {/* luz suave do papel */}
        <AbsoluteFill style={{background: 'radial-gradient(60% 40% at 20% 15%, rgba(247,227,181,0.35), rgba(247,227,181,0) 70%), radial-gradient(55% 40% at 85% 88%, rgba(139,169,196,0.22), rgba(139,169,196,0) 72%)'}} />

        {/* ===== 01 · abertura ===== */}
        <Trama x={800} y={1250} size={900} color={K.rosaV} o={0.42} reveal={hookTrama} rot={sec * 2.5} k={land} />
        {sec < T.hookOut + 0.4 ? (
          <>
            <div style={{position: 'absolute', left: 80, top: 560, height: 66, padding: '0 28px 0 20px', borderRadius: 33, background: '#E4F2F6', display: 'flex', alignItems: 'center', gap: 12,
              opacity: Math.min(1, kick * 2) * (1 - pr(frame, fps, T.hookOut, T.hookOut + 0.25, EASE.out)), transform: `translateY(${(1 - kick) * 20}px)`}}>
              <Icon name="pin" size={30} color={K.ciano} stroke={2.2} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 28, color: K.cianoTxt}}>TNEVE para empresas</span>
            </div>
            <Title at={T.l1} out={T.hookOut} x={80} y={668} size={128} lines={[[{t: 'Seu'}, {t: 'negócio'}], [{t: 'merece'}, {t: 'ser'}], [{t: 'descoberto.', c: K.rosaT}]]} />
          </>
        ) : null}

        {/* ===== 02 · a página no navegador ===== */}
        {sec >= T.browserIn && sec < T.detach + 0.85 ? (
          <div style={{position: 'absolute', left: bx - BROWSER.w / 2, top: by - BROWSER.h / 2, width: BROWSER.w, height: BROWSER.h, borderRadius: 34, background: '#FFF', overflow: 'hidden',
            opacity: Math.min(1, bIn * 2) * (1 - bOut), filter: bOut > 0.01 ? `blur(${8 * bOut}px)` : undefined,
            transform: `perspective(2600px) rotateX(${brx}deg) rotateY(${bry}deg) scale(${bScale})`, boxShadow: shadow(0.9, bry)}}>
            <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: BROWSER.top, background: '#F3F6F8', borderBottom: '1px solid rgba(16,35,46,.07)'}}>
              {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 26 + i * 22, top: 26, width: 13, height: 13, borderRadius: 7, background: ['#F07CA0', '#FCC549', '#4EB2C9'][i], opacity: 0.85}} />)}
              <div style={{position: 'absolute', left: 230, top: 13, width: 540, height: 38, borderRadius: 19, background: '#FFF', boxShadow: 'inset 0 0 0 1px rgba(16,35,46,.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: 'Inter', fontWeight: 500, fontSize: 21, color: K.tinta3}}>
                <Icon name="lock" size={17} color={K.tinta3} stroke={2.2} />tneve.com.br/<span style={{color: K.tinta, fontWeight: 600}}>para-empresas</span>
              </div>
            </div>
            <div style={{position: 'absolute', left: 0, top: BROWSER.top, width: 1280, height: 1400, transform: `scale(${KB})`, transformOrigin: '0 0'}}>
              <Hero hideChip={sec >= T.detach} />
            </div>
          </div>
        ) : null}
        <Title at={T.s2} out={T.s2Out} x={80} y={300} size={80} lines={[[{t: 'Agora,'}, {t: 'um'}, {t: 'espaço'}], [{t: 'pensado'}, {t: 'para'}, {t: 'sua'}], [{t: 'empresa.', c: K.rosaT}]]} />

        {/* ===== 03 · possibilidades ===== */}
        <Title at={T.s3} out={T.s3Out} x={80} y={330} size={84} lines={[[{t: 'Novas'}, {t: 'possibilidades'}], [{t: 'para'}, {t: 'o'}, {t: 'seu'}, {t: 'negócio.', c: K.rosaT}]]} />
        {sec >= T.spread && sec < T.collapse[1] ? CARDS.map((c, i) => {
          if (i === 1) return null;
          const order = i === 0 ? 0 : i === 2 ? 1 : 2;
          const t = sp(frame, fps, T.spread + order * 0.11, SPRING.soft);
          const back = coll;
          const fl = Math.sin(sec * 1.1 + i * 1.7) * 5;
          const x = lerp(t, CARDS[1].x, c.x) * (1 - back) + CARDS[1].x * back;
          const y = lerp(t, CARDS[1].y, c.y) * (1 - back) + CARDS[1].y * back + fl;
          return (
            <div key={c.t} style={{position: 'absolute', left: x - CW / 2, top: y - CH / 2, width: CW, height: CH, borderRadius: 40, background: '#FFF', opacity: Math.min(1, t * 2) * (1 - back),
              transform: `perspective(2000px) rotateX(${(1 - t) * 18}deg) rotateZ(${(i % 2 ? 1 : -1) * 1.2 * t}deg) scale(${lerp(t, 0.9, 1) * (1 - 0.1 * back)})`, boxShadow: shadow(0.45),
              display: 'flex', alignItems: 'center', gap: 30, padding: '0 34px', boxSizing: 'border-box'}}>
              <div style={{width: 96, height: 96, borderRadius: 30, background: c.tile, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <Icon name={c.icon} size={46} color={c.ink} stroke={2} />
              </div>
              <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 44, color: K.tinta, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>{c.t}</div>
            </div>
          );
        }) : null}

        {/* ===== 04 · a foto do restaurante + chip "No mapa" ===== */}
        <Trama x={540} y={1075} size={1050} color={K.ciano} o={0.38} reveal={pr(frame, fps, T.toPhoto + 0.3, T.toPhoto + 1.4, EASE.out) * (1 - pr(frame, fps, T.toPetrol - 0.1, T.toPetrol + 0.3, EASE.out))}
          rot={-sec * 2.5} k={pr(frame, fps, T.nomapa, T.nomapa + 0.1, EASE.out) * (1 - pr(frame, fps, T.nomapa + 0.1, T.nomapa + 0.8, EASE.out))} />

        {/* card "Seus eventos" ⇄ chip do hero ⇄ moldura da foto ⇄ fundo petróleo (o mesmo container) */}
        {sec >= T.detach && (!petrol || sec < T.toPetrol + 1.2) ? (
          <div style={{position: 'absolute', left: c2.x - c2.w / 2, top: c2.y - c2.h / 2, width: c2.w, height: c2.h, borderRadius: c2.r, overflow: 'hidden',
            background: mixHex('#FFFFFF', K.petro, petrolFill), transform: `perspective(2200px) rotate(${c2.rot}deg) rotateX(${sec < T.toPhoto ? (1 - chipT) * 10 : 0}deg)`,
            boxShadow: sec < T.toPetrol ? shadow(sec < T.toPhoto ? 0.5 : 0.95) : 'none'}}>
            {/* conteúdo: chip → card */}
            {sec < T.toPhoto + 0.2 ? (
              <>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', opacity: 1 - pr(frame, fps, T.detach + 0.05, T.detach + 0.25, EASE.out)}}>
                  <div style={{transform: `scale(${c2.h / 84})`, transformOrigin: '0 50%'}}><EvChip label="Evento" title="Hoje à noite" icon="ticket" /></div>
                </div>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 30, padding: '0 34px', boxSizing: 'border-box',
                  opacity: pr(frame, fps, T.detach + 0.2, T.detach + 0.45, EASE.out) * (1 - pr(frame, fps, T.toPhoto, T.toPhoto + 0.15, EASE.out))}}>
                  <div style={{width: 96, height: 96, borderRadius: 30, background: CARDS[1].tile, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                    <Icon name="ticket" size={46} color={K.petro} stroke={2} style={{transform: 'rotate(-40deg)'}} />
                  </div>
                  <div style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 44, color: K.tinta, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>Seus eventos</div>
                </div>
              </>
            ) : null}
            {/* foto original da seção "Comece pelo aplicativo" */}
            {sec >= T.toPhoto ? (
              <div style={{position: 'absolute', inset: 0, opacity: photoO * (1 - petrolFill)}}>
                <Img src={staticFile('ep01/samba-casa-mare.jpg')} style={{position: 'absolute', left: '50%', top: '50%', width: Math.max(c2.w, c2.h * 0.75) * 1.22, height: Math.max(c2.h, c2.w / 0.75) * 1.22,
                  objectFit: 'cover', objectPosition: '45% 50%', transform: `translate(-50%, -50%) rotate(${-c2.rot}deg) scale(${1.04 + 0.06 * cam4}) translate(${-14 * cam4}px, ${10 * cam4}px)`}} />
              </div>
            ) : null}
          </div>
        ) : null}
        {petrol ? <AbsoluteFill style={{background: K.petro, opacity: pr(frame, fps, T.toPetrol + 0.9, T.toPetrol + 1.1, EASE.linear)}} /> : null}

        <Title at={T.s4} out={T.s4Out} x={80} y={300} size={84} lines={[[{t: 'Faça'}, {t: 'parte'}, {t: 'das'}], [{t: 'próximas'}], [{t: 'descobertas.', c: K.rosaT}]]} />
        {sec >= T.nomapa && sec < T.toPetrol + 0.2 ? (() => {
          const t = sp(frame, fps, T.nomapa, SPRING.settle);
          const o = 1 - pr(frame, fps, T.s4Out - 0.05, T.toPetrol + 0.1, EASE.out);
          return (
            <div style={{position: 'absolute', left: 560 + 12 * cam4, top: 1330 - Math.sin(sec * 1.3) * 8 - 10 * cam4, opacity: Math.min(1, t * 2) * o,
              transform: `translateY(${(1 - t) * 40}px) scale(${lerp(t, 0.82, 1)}) rotate(${(1 - t) * -6}deg)`, transformOrigin: '30% 50%'}}>
              <EvChip label="No mapa" title="Perto de você" icon="pin" scale={1.12} iconRot={0} />
            </div>
          );
        })() : null}

        {/* ===== 05 · encerramento em petróleo ===== */}
        <Trama x={860} y={1500} size={900} color={K.ciano} o={0.16} reveal={pr(frame, fps, 15.8, 17.2, EASE.out)} rot={sec * 2} />
        {sec >= T.lockup - 0.05 ? (
          <>
            <div style={{position: 'absolute', left: 540 - 95, top: 372, width: 190, height: 190, borderRadius: '23.5%', overflow: 'hidden',
              boxShadow: '0 24px 50px rgba(0,0,0,0.35), inset 0 0 0 2px rgba(255,255,255,0.14)',
              opacity: Math.min(1, lock * 2), transform: `translateY(${(1 - lock) * 40}px) scale(${lerp(lock, 0.86, 1)}) rotate(${(1 - lock) * -4}deg)`}}>
              <Img src={staticFile('brand/tneve-app-icon-azul.png')} style={{display: 'block', width: '100%', height: '100%'}} />
            </div>
            <div style={{position: 'absolute', left: 0, width: 1080, top: 590, display: 'flex', justifyContent: 'center'}}>
              <div style={{height: 64, padding: '0 30px 0 22px', borderRadius: 32, background: 'rgba(78,178,201,0.16)', display: 'flex', alignItems: 'center', gap: 12,
                opacity: Math.min(1, pill * 2), transform: `translateY(${(1 - pill) * 16}px)`}}>
                <Icon name="pin" size={28} color={K.ciano} stroke={2.2} /><span style={{fontFamily: 'Inter', fontWeight: 700, fontSize: 28, color: '#8FD6E6'}}>TNEVE para Empresas</span>
              </div>
            </div>
            <Title at={T.s5} align="center" x={0} y={712} size={86} color="#FFFFFF" lines={[[{t: 'Nossa'}, {t: 'nova'}, {t: 'página'}], [{t: 'está'}, {t: 'no'}, {t: 'ar.', c: K.rosaV}]]} />
            <div style={{position: 'absolute', left: 0, width: 1080, top: 960, display: 'flex', justifyContent: 'center', opacity: Math.min(1, cta * 2)}}>
              <div style={{height: 126, padding: '0 12px 0 52px', borderRadius: 63, background: K.ouro, display: 'flex', alignItems: 'center', gap: 30,
                boxShadow: `0 26px 50px -20px rgba(204,150,20,${0.75 * cta}), 0 0 0 ${10 * pr(frame, fps, 17.0, 17.25, EASE.out) * (1 - pr(frame, fps, 17.25, 17.8, EASE.out))}px rgba(252,197,73,0.25)`,
                transform: `scale(${lerp(cta, 0.86, 1)}) translateY(${(1 - cta) * 30}px)`}}>
                <span style={{fontFamily: 'Poppins', fontWeight: 600, fontSize: 46, color: K.tinta, letterSpacing: '-0.02em'}}>Conheça agora</span>
                <div style={{width: 102, height: 102, borderRadius: 51, background: K.petro, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
                  <div style={{transform: `translateX(${nudge}px)`}}><Icon name="arrowRight" size={48} color="#FFFFFF" stroke={2.4} /></div>
                </div>
              </div>
            </div>
            <div style={{position: 'absolute', left: 0, width: 1080, top: 1150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: url,
              transform: `translateY(${(1 - url) * 18}px)`}}>
              <Icon name="link" size={38} color={K.ciano} stroke={2.2} />
              <span style={{fontFamily: 'Inter', fontWeight: 600, fontSize: 46, color: '#FFFFFF', letterSpacing: '-0.01em'}}>tneve.com.br/<span style={{color: '#8FD6E6'}}>para-empresas</span></span>
            </div>
            <div style={{position: 'absolute', left: 540 - 300, top: 1222, width: 600 * pr(frame, fps, T.url + 0.3, T.url + 1.0, EASE.inOut), height: 4, borderRadius: 2, background: K.ciano, opacity: 0.7}} />
          </>
        ) : null}

        <Grain opacity={0.04} />
        {guides ? <SafeOverlay label="LP" /> : null}
      </AbsoluteFill>
    </FontGate>
  );
};
