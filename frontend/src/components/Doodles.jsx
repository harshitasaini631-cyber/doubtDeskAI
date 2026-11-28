// Small friendly SVG doodles used as decoration (no images needed)
const INK = '#26140D';

export function Sun({ size = 120, className, style }) {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return <circle key={i} cx={60 + 46 * Math.cos(a)} cy={60 + 46 * Math.sin(a)} r="13" fill="#FFC83D" />;
  });
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} style={style} aria-hidden="true">
      {rays}
      <circle cx="60" cy="60" r="42" fill="#FFC83D" />
      <ellipse cx="46" cy="56" rx="3.5" ry="5" fill={INK} />
      <ellipse cx="74" cy="56" rx="3.5" ry="5" fill={INK} />
      <path d="M47 70 Q60 82 73 70" stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="37" cy="68" r="5" fill="#F6A9B9" opacity=".85" />
      <circle cx="83" cy="68" r="5" fill="#F6A9B9" opacity=".85" />
    </svg>
  );
}

export function Flower({ size = 120, petal = '#F6A9B9', center = '#FFC83D', className, style }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} style={style} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx="60" cy="26" rx="14" ry="23" fill={petal} transform={`rotate(${i * 45} 60 60)`} />
      ))}
      <circle cx="60" cy="60" r="24" fill={center} />
      <circle cx="52" cy="57" r="2.8" fill={INK} />
      <circle cx="68" cy="57" r="2.8" fill={INK} />
      <path d="M52 66 Q60 73 68 66" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Burst({ size = 120, color = '#3F6FEA', className, style }) {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r = i % 2 ? 38 : 57;
    return `${60 + r * Math.cos(a)},${60 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} style={style} aria-hidden="true">
      <polygon points={pts} fill={color} strokeLinejoin="round" />
      <circle cx="48" cy="56" r="4" fill="#fff" />
      <circle cx="72" cy="56" r="4" fill="#fff" />
      <circle cx="48" cy="56" r="1.8" fill={INK} />
      <circle cx="72" cy="56" r="1.8" fill={INK} />
      <path d="M48 70 Q60 80 72 70" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Sparkle({ size = 24, color = INK, className, style }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} style={style} aria-hidden="true">
      <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill={color} />
    </svg>
  );
}

export function Squiggle({ width = 110, color = INK, className, style }) {
  return (
    <svg viewBox="0 0 120 20" width={width} className={className} style={style} aria-hidden="true">
      <path d="M2 10 Q12 0 22 10 T42 10 T62 10 T82 10 T102 10 T118 10" stroke={color} strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}
