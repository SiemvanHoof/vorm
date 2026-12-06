/**
 * Eigen productillustraties (geen foto's van merken). Elk product = een vorm + kleuren + kort label.
 * viewBox 0 0 64 64, getekend op een zachte tegel.
 */
import { ART, type Art } from '../data/productArt'

function Shape({ a }: { a: Art }) {
  const c = a.color, d = a.accent ?? '#ffffff', L = a.label
  const label = (y: number, size = 6.5, fill = '#1a1a1a') => L
    ? <text x="32" y={y} textAnchor="middle" fontSize={size} fontWeight="800" fontFamily="Montserrat Variable, system-ui" fill={fill} letterSpacing=".3">{L}</text>
    : null
  switch (a.kind) {
    case 'carton':
      return <g><path d="M20 18 L26 10 H38 L44 18 V56 H20 Z" fill={c} /><path d="M20 18 H44" stroke="#0002" /><rect x="20" y="30" width="24" height="14" fill={d} />{label(39.5, 5.5)}<path d="M26 10 L32 4 L38 10" fill={c} stroke="#0002" /></g>
    case 'cup':
      return <g><path d="M14 22 H50 L46 54 H18 Z" fill={c} /><rect x="12" y="18" width="40" height="6" rx="2" fill={d} /><rect x="17" y="32" width="30" height="12" rx="2" fill="#fff" opacity=".9" />{label(40.5, 6)}</g>
    case 'jar':
      return <g><rect x="18" y="12" width="28" height="8" rx="2" fill={d} /><rect x="16" y="19" width="32" height="37" rx="7" fill={c} /><rect x="19" y="30" width="26" height="13" rx="2" fill="#fff" opacity=".9" />{label(39, 5.5)}</g>
    case 'spice':
      return <g><rect x="22" y="10" width="20" height="9" rx="2" fill="#e8e2dc" /><rect x="21" y="18" width="22" height="38" rx="4" fill="#ffffff" opacity=".18" stroke="#ffffff55" /><rect x="22" y="30" width="20" height="25" rx="3" fill={c} /><rect x="22" y="21" width="20" height="8" fill="#fff" opacity=".9" />{label(27, 4.2)}</g>
    case 'bag':
      return <g><path d="M16 14 H48 L50 56 H14 Z" fill={c} /><path d="M16 14 L20 8 H44 L48 14" fill={d} opacity=".8" /><rect x="19" y="26" width="26" height="14" rx="2" fill="#fff" opacity=".9" />{label(35.5, 5.5)}<circle cx="32" cy="48" r="4" fill={d} opacity=".7" /></g>
    case 'can':
      return <g><rect x="17" y="12" width="30" height="44" rx="4" fill={d} /><ellipse cx="32" cy="12.5" rx="15" ry="3.5" fill="#cfcfcf" /><rect x="17" y="20" width="30" height="26" fill={c} />{label(36, 6, '#fff')}</g>
    case 'bottle':
      return <g><rect x="28" y="6" width="8" height="8" rx="1.5" fill={d} /><path d="M27 14 H37 V20 Q44 24 44 32 V56 H20 V32 Q20 24 27 20 Z" fill={c} /><rect x="22" y="36" width="20" height="11" rx="2" fill="#fff" opacity=".9" />{label(43.5, 5)}</g>
    case 'tray':
      return <g><rect x="8" y="24" width="48" height="26" rx="5" fill="#2b2b2e" /><rect x="11" y="27" width="42" height="20" rx="4" fill="#ffffff" opacity=".12" /><path d={a.meat === 'fish' ? 'M14 38 Q30 26 46 36 L52 31 V45 L46 40 Q30 50 14 38 Z' : 'M15 40 Q14 30 26 30 Q40 28 48 34 Q52 42 40 44 Q26 47 15 40 Z'} fill={c} />{a.meat !== 'fish' && <path d="M22 35 Q32 32 42 36" stroke={d} strokeWidth="1.5" fill="none" opacity=".6" />}</g>
    case 'bread':
      return <g><path d="M10 34 Q10 18 32 18 Q54 18 54 34 V50 H10 Z" fill={c} /><path d="M18 26 L24 22 M28 25 L34 21 M38 26 L44 22" stroke={d} strokeWidth="2" strokeLinecap="round" /></g>
    case 'slice':
      return <g><path d="M14 22 Q14 10 32 10 Q50 10 50 22 Q50 26 46 28 V54 H18 V28 Q14 26 14 22 Z" fill={d} /><path d="M18 24 Q18 15 32 15 Q46 15 46 24 Q46 27 43 28 V50 H21 V28 Q18 27 18 24 Z" fill={c} /></g>
    case 'flat':
      return <g><ellipse cx="32" cy="38" rx="24" ry="12" fill={d} /><ellipse cx="32" cy="34" rx="24" ry="12" fill={c} /><path d="M16 32 Q24 28 30 33 M34 30 Q42 27 48 32" stroke={d} strokeWidth="1.2" fill="none" opacity=".6" /></g>
    case 'bun':
      return <g><ellipse cx="32" cy="38" rx="22" ry="15" fill={c} /><ellipse cx="32" cy="34" rx="18" ry="9" fill={d} opacity=".35" />{a.hole && <ellipse cx="32" cy="38" rx="6" ry="4" fill="#00000055" />}</g>
    case 'egg':
      return <g><ellipse cx="25" cy="36" rx="11" ry="14" fill={c} /><ellipse cx="40" cy="38" rx="10" ry="13" fill={d} /></g>
    case 'cheese':
      return <g><path d="M8 40 L48 20 L56 30 V48 H8 Z" fill={c} /><path d="M8 40 L48 20 L56 30 L16 48 Z" fill={d} opacity=".5" /><circle cx="22" cy="44" r="2.5" fill="#0002" /><circle cx="40" cy="38" r="3" fill="#0002" /></g>
    case 'block':
      return <g><path d="M12 28 L32 20 L52 28 V46 L32 54 L12 46 Z" fill={c} /><path d="M12 28 L32 36 L52 28 L32 20 Z" fill={d} opacity=".6" /><path d="M32 36 V54" stroke="#0002" /></g>
    case 'round':
      return <g><circle cx="32" cy="36" r="18" fill={c} /><ellipse cx="25" cy="29" rx="5" ry="3.5" fill="#fff" opacity=".35" />{a.leaf && <path d="M32 18 Q34 10 42 10 Q40 18 32 18" fill="#4caf50" />}{a.leaf && <path d="M32 19 V14" stroke="#6b3e1e" strokeWidth="2" />}</g>
    case 'pear':
      return <g><path d="M32 14 Q38 14 38 24 Q50 32 46 46 Q42 56 32 56 Q22 56 18 46 Q14 32 26 24 Q26 14 32 14 Z" fill={c} /><path d="M32 14 V8" stroke="#6b3e1e" strokeWidth="2" /></g>
    case 'banana':
      return <g><path d="M12 22 Q16 50 46 50 Q54 50 54 46 Q30 46 22 18 Z" fill={c} /><path d="M12 22 L10 18" stroke="#6b4e1e" strokeWidth="3" strokeLinecap="round" /></g>
    case 'tree':
      return <g><path d="M28 36 H36 L38 56 H26 Z" fill={d} /><circle cx="22" cy="28" r="10" fill={c} /><circle cx="42" cy="28" r="10" fill={c} /><circle cx="32" cy="20" r="11" fill={c} /><circle cx="32" cy="32" r="9" fill={c} /></g>
    case 'leafy':
      return <g><path d="M32 56 Q14 48 14 30 Q14 14 32 10 Q50 14 50 30 Q50 48 32 56 Z" fill={c} /><path d="M32 56 V16 M32 30 L22 22 M32 38 L42 28 M32 46 L22 40" stroke={d} strokeWidth="1.8" fill="none" /></g>
    case 'herb':
      return <g><path d="M32 58 V30 M32 40 L22 28 M32 36 L42 24 M32 48 L24 40 M32 46 L42 38" stroke="#3d7a3a" strokeWidth="2" /><circle cx="22" cy="26" r="6" fill={c} /><circle cx="42" cy="22" r="6" fill={c} /><circle cx="32" cy="24" r="7" fill={c} /><circle cx="24" cy="38" r="5" fill={c} /><circle cx="42" cy="36" r="5" fill={c} /><rect x="28" y="48" width="8" height="5" rx="1" fill={d} /></g>
    case 'long':
      return <g><path d="M14 48 Q12 44 16 40 L44 14 Q50 10 52 14 Q54 18 48 22 L22 50 Q18 52 14 48 Z" fill={c} />{a.leaf && <path d="M48 16 L56 6 M50 18 L58 12 M46 14 L50 4" stroke="#4caf50" strokeWidth="2.5" strokeLinecap="round" />}</g>
    case 'pepper':
      return <g><path d="M20 26 Q32 20 44 26 Q50 40 42 52 Q32 58 22 52 Q14 40 20 26 Z" fill={c} /><path d="M32 22 V14 Q36 12 38 14" stroke="#3d7a3a" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
    case 'onion':
      return <g><path d="M32 12 Q34 20 44 28 Q54 40 44 52 Q32 60 20 52 Q10 40 20 28 Q30 20 32 12 Z" fill={c} /><path d="M32 22 Q26 36 32 54 M32 22 Q38 36 32 54" stroke={d} strokeWidth="1.2" fill="none" opacity=".6" /></g>
    case 'mushroom':
      return <g><path d="M10 32 Q10 14 32 14 Q54 14 54 32 Z" fill={c} /><rect x="25" y="32" width="14" height="20" rx="5" fill={d} /></g>
    case 'potato':
      return <g><path d="M12 36 Q10 22 26 20 Q40 16 50 26 Q58 38 46 48 Q32 56 18 48 Q12 44 12 36 Z" fill={c} /><circle cx="24" cy="32" r="1.5" fill={d} /><circle cx="38" cy="28" r="1.5" fill={d} /><circle cx="42" cy="42" r="1.5" fill={d} /></g>
    case 'berries':
      return <g><path d="M10 34 H54 Q52 54 32 54 Q12 54 10 34 Z" fill="#e9e4df" />{[[20, 32], [28, 28], [36, 30], [44, 32], [24, 36], [32, 34], [40, 36]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={i % 2 ? c : d} />)}</g>
    case 'avocado':
      return <g><path d="M32 8 Q48 20 48 40 Q48 56 32 56 Q16 56 16 40 Q16 20 32 8 Z" fill={c} /><path d="M32 14 Q44 24 44 40 Q44 52 32 52 Q20 52 20 40 Q20 24 32 14 Z" fill={d} /><circle cx="32" cy="40" r="7" fill="#8a5a2b" /></g>
    case 'nuts':
      return <g>{[[22, 30], [38, 28], [30, 40], [44, 42], [18, 44]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="8" ry="6" fill={i % 2 ? c : d} transform={`rotate(${i * 30} ${x} ${y})`} />)}</g>
    case 'shrimp':
      return <g><path d="M46 20 Q20 14 16 34 Q14 48 30 50 Q40 50 42 42 Q34 44 30 40 Q26 30 46 28 Z" fill={c} /><path d="M24 30 L30 34 M22 38 L30 40" stroke={d} strokeWidth="1.5" /></g>
    case 'cube':
      return <g><rect x="16" y="20" width="32" height="30" rx="4" fill={c} /><rect x="16" y="20" width="32" height="9" rx="3" fill={d} />{label(42, 5, '#fff')}</g>
    case 'stack':
      return <g>{[0, 1, 2].map((i) => <rect key={i} x="12" y={22 + i * 9} width="40" height="10" rx="5" fill={i === 1 ? d : c} />)}</g>
    case 'garlic':
      return <g><path d="M32 12 Q36 22 46 30 Q54 42 44 52 Q32 58 20 52 Q10 42 18 30 Q28 22 32 12 Z" fill={c} /><path d="M32 18 Q28 34 32 54 M26 28 Q20 40 24 52 M38 28 Q44 40 40 52" stroke={d} strokeWidth="1.3" fill="none" /></g>
    case 'lemon':
      return <g><ellipse cx="32" cy="36" rx="20" ry="15" fill={c} /><circle cx="14" cy="36" r="3" fill={c} /><circle cx="50" cy="36" r="3" fill={c} /><ellipse cx="26" cy="30" rx="6" ry="3" fill="#fff" opacity=".35" /></g>
    case 'pumpkin':
      return <g><ellipse cx="32" cy="38" rx="22" ry="16" fill={c} /><path d="M32 22 Q24 38 32 54 M32 22 Q40 38 32 54 M20 26 Q14 38 20 50 M44 26 Q50 38 44 50" stroke={d} strokeWidth="1.5" fill="none" /><path d="M32 22 V14" stroke="#3d7a3a" strokeWidth="3" /></g>
    case 'bar':
      return <g><path d="M8 26 L12 24 L52 24 L56 26 L56 42 L52 44 L12 44 L8 42 Z" fill={c} /><path d="M8 26 L12 24 V44 L8 42 Z M56 26 L52 24 V44 L56 42 Z" fill={d} opacity=".7" /><rect x="18" y="29" width="28" height="10" rx="2" fill={d} />{label(36.5, 5.5, c)}</g>
    default:
      return <circle cx="32" cy="34" r="18" fill={c} />
  }
}

export function ProductArt({ food, size = 48, rounded = 0.3, fluid = false }: { food: string; size?: number; rounded?: number; fluid?: boolean }) {
  const a = ART[food]
  return (
    <div aria-hidden style={{ width: fluid ? '100%' : size, height: fluid ? '100%' : size, borderRadius: fluid ? 'inherit' : size * rounded, flexShrink: 0, overflow: 'hidden',
      background: `radial-gradient(circle at 30% 25%, ${a?.tile ?? '#3a2a2b'}, #1b1415 90%)`, border: '1px solid rgba(255,255,255,.08)' }}>
      <svg viewBox="0 0 64 64" width={fluid ? '100%' : size} height={fluid ? '100%' : size}>{a ? <Shape a={a} /> : <circle cx="32" cy="32" r="14" fill="#666" />}</svg>
    </div>
  )
}
