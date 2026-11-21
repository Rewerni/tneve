import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Plate} from '../components/Plate';
import {Reveal} from '../components/Reveal';
import {useSettings} from '../components/Settings';
import {at, end} from '../data/cues';
import {E, lerp, measureText, mix, p} from '../lib/anim';
import {C, FONT, H, MARGIN_X, W} from '../theme/tokens';
import {YOU} from './S01S02Opening';

// Sistema tipográfico do bloco de benefícios:
// linha 1 (kicker) = verbo, discreto · linha 2 (palavra) = substantivo, protagonista.
// As palavras ROLAM no mesmo lugar (eventos → lugares → experiências): continuidade de gesto.
const KICK_Y = 1024;
const WORD_Y = 1118;
const WORD_SIZE = 176;
const KO_MAX = 214; // "experiências" — tamanho máximo do momento expressivo

export const S03S05Highlights: React.FC = () => {
  const f = useCurrentFrame();
  const {overlay} = useSettings();
  const IN = at('no');
  const OUT = at('tudo') + 10;
  if (f < IN || f > OUT) return null;

  // ---------- tempos (todos derivados da voz) ----------
  const tIris = p(f, IN + 2, IN + 28, E.inOut);
  const tPush = p(f, at('explora') - 2, at('explora') + 12, E.inOut); // C03 → C04 (lateral)
  const tRise = p(f, end('lugares') - 2, end('lugares') + 12, E.inOut); // C04 → C05 (vertical)
  // A abertura começa a fechar em "novas" e colapsa sobre a palavra durante "experiências":
  // a palavra fica legível de ~at('experiencias')+6 até a pausa antes de "Tudo".
  const KO_A = at('novas') + 2;
  const tAp = p(f, KO_A, KO_A + 20, E.inOut);
  const tCollapse = p(f, KO_A + 16, KO_A + 30, E.inOut);
  const tExit = p(f, at('tudo') - 9, at('tudo') + 1, E.exit); // saída para o celular (C06)

  // ---------- "experiências": tamanho ajustado à largura útil ----------
  const koText = 'experiências';
  const koMeasure = measureText(koText, `800 100px Poppins`, -100 * 0.03);
  const KO_SIZE = Math.min(KO_MAX, Math.floor(((W - MARGIN_X * 2 + 12) / koMeasure) * 100));
  const koBase = WORD_Y + KO_SIZE * 0.98; // baseline
  const koTop = koBase - KO_SIZE * 0.98;
  const koScale = mix(f, KO_A, at('tudo'), 1.08, 1, E.outSoft);
  const koDrift = mix(f, at('experiencias'), at('tudo'), 0, -12, E.linear) - tExit * 150;

  // abertura: tela cheia → faixa da palavra → colapsa (só a palavra fica como janela)
  const band = {x: MARGIN_X - 30, y: koTop - 26, w: W - MARGIN_X * 2 + 60, h: KO_SIZE * 1.26 + 52};
  const ap = {
    x: lerp(tAp, 0, band.x), y: lerp(tAp, 0, band.y), w: lerp(tAp, W, band.w), h: lerp(tAp, H, band.h), r: lerp(tAp, 0, 30),
  };
  const apH = ap.h * (1 - tCollapse);
  const apY = ap.y + (ap.h - apH) / 2;
  const koOn = f >= KO_A;
  const koTf = `translate(${MARGIN_X} ${koBase + koDrift}) scale(${koScale})`;

  const kickColor = koOn ? `rgb(${lerp(tAp, 255, 43)},${lerp(tAp, 255, 52)},${lerp(tAp, 255, 61)})` : C.white;

  const exitStyle: React.CSSProperties = {transform: `translateY(${-tExit * 160}px)`, opacity: 1 - tExit};

  return (
    <AbsoluteFill>
      {/* ---------------- footage ---------------- */}
      {!overlay ? (
        <AbsoluteFill style={{opacity: 1 - tExit}}>
          {f < at('lugares') + 4 ? (
            <Plate slot="c03" startAt={IN} box={{x: -tPush * 0.32 * W, y: 0, w: W, h: H}} zoom={mix(f, IN, at('explora') + 12, 1.14, 1.04, E.outSoft)}
              shade={0.12 + tPush * 0.35} clipPath={tIris < 1 ? `circle(${tIris * 1320}px at ${YOU.x}px ${YOU.y}px)` : undefined} />
          ) : null}
          {f >= at('explora') - 2 && f < end('lugares') + 14 ? (
            <Plate slot="c04" startAt={at('explora') - 2}
              box={{x: (1 - tPush) * W, y: -tRise * 0.28 * H, w: W, h: H, r: (1 - tPush) * 64}}
              zoom={mix(f, at('explora'), end('lugares') + 12, 1.1, 1.02, E.outSoft)} shade={0.12 + tRise * 0.35} />
          ) : null}
          {f >= end('lugares') - 2 ? (
            <Plate slot="c05" startAt={end('lugares') - 2}
              box={{x: 0, y: (1 - tRise) * H, w: W, h: H, r: (1 - tRise) * 64}}
              zoom={mix(f, end('lugares'), OUT, 1.12, 1.0, E.outSoft)} shade={koOn ? 0.12 + 0.1 * tAp : 0.12}
              clipPath={koOn ? 'url(#koClip)' : undefined} />
          ) : null}
          {/* anel ciano na borda da íris */}
          {tIris > 0 && tIris < 1 ? (
            <div style={{position: 'absolute', left: YOU.x - tIris * 1320, top: YOU.y - tIris * 1320, width: tIris * 2640, height: tIris * 2640,
              borderRadius: '50%', border: `${lerp(tIris, 10, 2)}px solid ${C.cyan}`, opacity: 1 - tIris}} />
          ) : null}
          {/* scrim de leitura (só sobre a footage) */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 700, bottom: 0, opacity: (koOn ? 1 - tAp : 1) * p(f, IN + 10, IN + 30, E.linear),
            background: 'linear-gradient(180deg, rgba(12,24,33,0), rgba(12,24,33,0.42) 45%, rgba(12,24,33,0.5))'}} />
        </AbsoluteFill>
      ) : null}

      {/* -------- "experiências": a imagem é engolida pelo papel até sobrar só a palavra -------- */}
      {koOn ? (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id="koClip" clipPathUnits="userSpaceOnUse">
              <rect x={ap.x} y={apY} width={ap.w} height={apH} rx={ap.r} />
              <text x={0} y={0} transform={koTf} fontFamily="Poppins" fontWeight={800} fontSize={KO_SIZE} letterSpacing={-KO_SIZE * 0.03}>{koText}</text>
            </clipPath>
            <filter id="koShadow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="9" /></filter>
            {overlay ? (
              <mask id="koMask" maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
                <rect width={W} height={H} fill="#fff" />
                <rect x={ap.x} y={apY} width={ap.w} height={apH} rx={ap.r} fill="#000" />
                <text x={0} y={0} transform={koTf} fontFamily="Poppins" fontWeight={800} fontSize={KO_SIZE} letterSpacing={-KO_SIZE * 0.03} fill="#000">{koText}</text>
              </mask>
            ) : null}
          </defs>
          {overlay ? (
            // export com alpha: papel com a palavra VAZADA — a footage real aparece por dentro no CapCut
            <g mask="url(#koMask)" opacity={1}>
              <rect width={W} height={H} fill={C.paper} />
            </g>
          ) : (
            // sombra curta sob a janela: a palavra parece recortada no papel
            <text x={0} y={0} transform={`translate(0 9) ${koTf}`} fontFamily="Poppins" fontWeight={800} fontSize={KO_SIZE}
              letterSpacing={-KO_SIZE * 0.03} fill={C.petrol} filter="url(#koShadow)" opacity={0.14 * tCollapse * (1 - tExit)}>{koText}</text>
          )}
        </svg>
      ) : null}

      {/* ---------------- tipografia ---------------- */}
      <div style={{position: 'absolute', left: MARGIN_X, top: KICK_Y, fontFamily: FONT.text, fontSize: 46, fontWeight: 600, color: kickColor, letterSpacing: '-0.005em', ...exitStyle}}>
        <div style={{position: 'absolute', left: 0, top: -26, height: 5, borderRadius: 3, background: C.cyan, width: mix(f, at('encontra') - 6, at('encontra') + 10, 0, 56)}} />
        <div style={{position: 'absolute', whiteSpace: 'nowrap'}}>
          <Reveal text="você encontra" at={at('encontra') - 5} dur={14} out={at('explora') - 5} outDur={9} />
        </div>
        <div style={{position: 'absolute', whiteSpace: 'nowrap'}}>
          <Reveal text="explora" at={at('explora') + 4} dur={14} out={end('lugares') - 6} outDur={9} />
        </div>
        <div style={{position: 'absolute', whiteSpace: 'nowrap'}}>
          <Reveal text="e descobre " at={at('descobre') - 3} dur={14} />
          <Reveal text="novas" at={at('novas') - 3} dur={14} pieceStyle={() => ({color: koOn ? C.cyan : C.cream})} />
        </div>
      </div>

      <div style={{position: 'absolute', left: MARGIN_X - 8, top: WORD_Y, fontFamily: FONT.display, fontWeight: 800, fontSize: WORD_SIZE, lineHeight: 1, letterSpacing: '-0.035em', color: C.white}}>
        <div style={{position: 'absolute', whiteSpace: 'nowrap', textShadow: '0 12px 40px rgba(10,20,28,0.25)'}}>
          <Reveal text="eventos" at={at('eventos') - 4} dur={18} stagger={1.4} tilt={6} out={at('explora') - 2} outDur={9} />
        </div>
        <div style={{position: 'absolute', whiteSpace: 'nowrap', textShadow: '0 12px 40px rgba(10,20,28,0.25)'}}>
          <Reveal text="lugares" at={at('lugares') - 6} dur={18} stagger={1.4} tilt={6} out={end('lugares') - 4} outDur={9} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
