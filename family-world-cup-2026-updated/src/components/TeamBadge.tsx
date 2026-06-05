import React from 'react';
import { T } from '../data';
import { shade } from '../scoring';

interface Props {
  code: string;
  size?: number;
  style?: React.CSSProperties;
}

export function TeamFlag({ code, size = 20, style }: Props) {
  const t = T[code];
  return (
    <span
      style={{
        width: size, height: size, borderRadius: '50%', flexShrink: 0,
        background: `linear-gradient(135deg,${t.c1},${t.c2})`,
        boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.25)',
        display: 'inline-block',
        ...style,
      }}
    />
  );
}

interface ChipProps {
  code: string;
  eliminated?: boolean;
  small?: boolean;
}

export function TeamChip({ code, eliminated, small }: ChipProps) {
  const t = T[code];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: small ? 5 : 8,
      borderRadius: '999px',
      padding: small ? '3px 9px 3px 4px' : '5px 12px 5px 6px',
      fontWeight: 700, fontSize: small ? 11 : 13,
      background: 'var(--surface2)', border: '1px solid var(--line)',
      whiteSpace: 'nowrap',
      opacity: eliminated ? 0.45 : 1,
      textDecoration: eliminated ? 'line-through' : undefined,
    }}>
      <TeamFlag code={code} size={small ? 16 : 20} />
      <span style={{ fontSize: small ? 12 : 14 }}>{t.flag}</span>
      {t.name}
    </span>
  );
}

interface AvatarProps {
  name: string;
  color: string;
  size?: number;
}

export function Avatar({ name, color, size = 46 }: AvatarProps) {
  const initials = name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '14px', flexShrink: 0,
      display: 'grid', placeItems: 'center',
      fontFamily: "'Anton', sans-serif", fontSize: Math.round(size * 0.43),
      color: '#0a0e1a',
      background: `linear-gradient(135deg,${color},${shade(color)})`,
    }}>
      {initials}
    </div>
  );
}
