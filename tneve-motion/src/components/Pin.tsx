import React from 'react';
import {C} from '../theme/tokens';

/** Pin de localização genérico (linguagem "Cartographic Wayfinding" da marca). Não reproduz os ícones do logo. */
export const Pin: React.FC<{size?: number; color?: string; dot?: string; style?: React.CSSProperties}> = ({size = 56, color = C.petrol, dot = C.white, style}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52" style={{overflow: 'visible', ...style}}>
    <defs>
      <linearGradient id={`pg-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} stopOpacity={0.92} />
        <stop offset="1" stopColor={color} />
      </linearGradient>
    </defs>
    <path d="M20 51 C20 51 3 31.5 3 20 A17 17 0 0 1 37 20 C37 31.5 20 51 20 51 Z" fill={`url(#pg-${color.slice(1)})`} />
    <circle cx="20" cy="20" r="6.8" fill={dot} />
  </svg>
);
