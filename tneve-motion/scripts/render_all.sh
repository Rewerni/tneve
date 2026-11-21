#!/usr/bin/env bash
# Renderiza todos os entregáveis. Uso: bash scripts/render_all.sh
# Em máquinas sem Chrome Headless Shell baixável, defina REMOTION_BROWSER com o caminho do binário.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=out
mkdir -p "$OUT/sections"
BR=()
if [[ -n "${REMOTION_BROWSER:-}" ]]; then BR=(--browser-executable="$REMOTION_BROWSER"); fi
R() { npx remotion render "$@" "${BR[@]}" --log=error; }

# 1) Master com locução (revisão) e 2) mesma timeline sem áudio (CapCut)
R MASTER-PREVIEW  "$OUT/TNEVE_MASTER_PREVIEW_1080x1920_30fps.mp4"
R MOTION-NO-AUDIO "$OUT/TNEVE_MOTION_NO_AUDIO_1080x1920_30fps.mp4" --muted
# 3) End card isolado + versão com respiro (proposta)
R END-CARD        "$OUT/TNEVE_END_CARD.mp4" --muted
R END-CARD-HOLD   "$OUT/TNEVE_END_CARD_HOLD_+2s_PROPOSTA.mp4" --muted
# 4) Seções (offsets absolutos em docs/EXPORTS.md)
for S in SECTION-01-HOOK SECTION-02-DESCOBERTA SECTION-03-EVENTOS SECTION-04-LUGARES SECTION-05-EXPERIENCIAS SECTION-06-APP SECTION-07-CTA SECTION-08-END-CARD; do
  R "$S" "$OUT/sections/TNEVE_${S//-/_}.mp4" --muted
done
# 5) Overlay com alpha (ProRes 4444) — validar importação no CapCut antes de usar
R ALPHA-OVERLAY-C03-C05 "$OUT/TNEVE_ALPHA_OVERLAY_C03_C05_prores4444.mov" --muted \
  --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png
# Revisão de safe areas (meia resolução)
R GUIDES-PREVIEW "$OUT/TNEVE_GUIDES_PREVIEW_safe_areas_540x960.mp4" --scale=0.5
