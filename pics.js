// 自己畫的小圖（SVG）：給沒有好 emoji 可以表達的字，例如代名詞、大小比較、星期月份
// 慣例：要學的那個東西用彩色，其他用灰色

const GREY = '#b8c4cf';
const SKIN = '#ffd2a8';

// 一個小人：x 中心、c 衣服顏色、girl 穿裙子、s 大小
function fig(x, c, { girl = false, s = 1, y = 0 } = {}) {
  const b = 84 + y;
  const body = girl
    ? `<path d="M${x} ${b - 36 * s} L${x + 15 * s} ${b - 6 * s} H${x - 15 * s} Z" fill="${c}"/>`
    : `<rect x="${x - 10 * s}" y="${b - 36 * s}" width="${20 * s}" height="${30 * s}" rx="${6 * s}" fill="${c}"/>`;
  const hair = c === GREY ? GREY : girl ? '#8a4b2a' : '#4a3426';
  return `<rect x="${x - 7 * s}" y="${b - 8 * s}" width="${5 * s}" height="${10 * s}" rx="2" fill="${c === GREY ? GREY : '#4a637a'}"/>
    <rect x="${x + 2 * s}" y="${b - 8 * s}" width="${5 * s}" height="${10 * s}" rx="2" fill="${c === GREY ? GREY : '#4a637a'}"/>
    ${body}
    <circle cx="${x}" cy="${b - 46 * s}" r="${11 * s}" fill="${c === GREY ? '#dfe6ec' : SKIN}"/>
    <path d="M${x - 11 * s} ${b - 48 * s} Q${x} ${b - 64 * s} ${x + 11 * s} ${b - 48 * s}" fill="${hair}"/>
    ${girl && c !== GREY ? `<circle cx="${x - 12 * s}" cy="${b - 44 * s}" r="${4 * s}" fill="${hair}"/><circle cx="${x + 12 * s}" cy="${b - 44 * s}" r="${4 * s}" fill="${hair}"/>` : ''}`;
}
const arrow = (x1, y1, x2, y2, c = '#ffb627') => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (d) => `${x2 - 9 * Math.cos(a + d)} ${y2 - 9 * Math.sin(a + d)}`;
  return `<path d="M${x1} ${y1} L${x2} ${y2} M${h(0.5)} L${x2} ${y2} L${h(-0.5)}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const ball = (x, y, c = '#d9434a', r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><path d="M${x - r} ${y} Q${x} ${y - r * 0.6} ${x + r} ${y}" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
const pin = (x, y, c = '#d9434a') => `<path d="M${x} ${y} C${x - 12} ${y - 14} ${x - 10} ${y - 30} ${x} ${y - 30} C${x + 10} ${y - 30} ${x + 12} ${y - 14} ${x} ${y} Z" fill="${c}"/><circle cx="${x}" cy="${y - 20}" r="4" fill="#fff"/>`;
const ground = '<rect x="4" y="88" width="112" height="4" rx="2" fill="#dce5ef"/>';
const ME = '#1f7fc4';
const HER = '#e86aa6';

const SCENES = {
  // 代名詞
  I: () => `${fig(40, ME)}${fig(84, GREY)}${arrow(40, 6, 40, 22)}`,
  you: () => `${fig(30, GREY)}${fig(86, ME)}${arrow(44, 52, 70, 52)}`,
  he: () => `${fig(22, GREY, { s: 0.8 })}${fig(52, GREY, { s: 0.8 })}${fig(92, ME)}${arrow(92, 6, 92, 22)}`,
  she: () => `${fig(22, GREY, { s: 0.8 })}${fig(52, GREY, { s: 0.8 })}${fig(92, HER, { girl: true })}${arrow(92, 6, 92, 22)}`,
  we: () => `<rect x="14" y="16" width="64" height="74" rx="14" fill="#ffb627" opacity=".22"/>${fig(32, ME)}${fig(62, HER, { girl: true })}${fig(100, GREY, { s: 0.8 })}`,
  they: () => `${fig(20, GREY, { s: 0.8 })}<rect x="44" y="16" width="72" height="74" rx="14" fill="#ffb627" opacity=".22"/>${fig(62, ME)}${fig(96, HER, { girl: true })}`,
  it: () => `${fig(30, GREY)}${ball(88, 76, '#d9434a', 12)}${arrow(88, 40, 88, 58)}`,
  this: () => `${fig(40, ME)}${ball(62, 60, '#d9434a', 9)}${ground}<text x="60" y="16" font-size="12" text-anchor="middle" fill="#4a637a">近</text>`,
  that: () => `${fig(24, ME)}${arrow(38, 52, 86, 70)}${ball(100, 79, '#d9434a', 9)}${ground}<text x="96" y="20" font-size="12" text-anchor="middle" fill="#4a637a">遠</text>`,
  here: () => `${fig(44, ME)}${pin(70, 88)}${ground}`,
  there: () => `${fig(24, ME)}<path d="M40 80 H86" stroke="#4a637a" stroke-width="3" stroke-dasharray="5 5"/>${pin(100, 88)}${ground}`,
  // 比較：彩色的是答案
  big: () => `<circle cx="44" cy="54" r="32" fill="#1f7fc4"/><circle cx="96" cy="74" r="12" fill="${GREY}"/>`,
  small: () => `<circle cx="44" cy="54" r="32" fill="${GREY}"/><circle cx="96" cy="74" r="12" fill="#1f7fc4"/>`,
  long: () => `<rect x="8" y="30" width="104" height="16" rx="8" fill="#2f9e6b"/><rect x="8" y="62" width="40" height="16" rx="8" fill="${GREY}"/>`,
  short: () => `<rect x="8" y="30" width="104" height="16" rx="8" fill="${GREY}"/><rect x="8" y="62" width="40" height="16" rx="8" fill="#2f9e6b"/>`,
  fat: () => `<ellipse cx="38" cy="58" rx="28" ry="26" fill="#ffb627"/><circle cx="38" cy="22" r="11" fill="${SKIN}"/><ellipse cx="94" cy="58" rx="8" ry="26" fill="${GREY}"/><circle cx="94" cy="22" r="9" fill="#dfe6ec"/>`,
  thin: () => `<ellipse cx="38" cy="58" rx="28" ry="26" fill="${GREY}"/><circle cx="38" cy="22" r="11" fill="#dfe6ec"/><ellipse cx="94" cy="58" rx="8" ry="26" fill="#ffb627"/><circle cx="94" cy="22" r="9" fill="${SKIN}"/>`,
  // 學校、家裡
  teacher: () => `<rect x="8" y="10" width="70" height="46" rx="4" fill="#2e6b4f" stroke="#8a5a2b" stroke-width="4"/><text x="43" y="40" font-size="16" font-weight="700" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial">ABC</text>${fig(96, '#d9434a')}<path d="M84 50 L66 36" stroke="#8a5a2b" stroke-width="3" stroke-linecap="round"/>`,
  classroom: () => `<rect x="20" y="6" width="80" height="34" rx="4" fill="#2e6b4f" stroke="#8a5a2b" stroke-width="4"/><text x="60" y="29" font-size="12" font-weight="700" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial">1 + 1 = 2</text>${[18, 52, 86].map((x) => `<rect x="${x}" y="58" width="22" height="8" rx="2" fill="#c48a52"/><rect x="${x + 2}" y="66" width="3" height="18" fill="#8a5a2b"/><rect x="${x + 17}" y="66" width="3" height="18" fill="#8a5a2b"/>`).join('')}`,
  desk: () => `<rect x="14" y="44" width="92" height="10" rx="3" fill="#c48a52"/><rect x="20" y="54" width="6" height="34" fill="#8a5a2b"/><rect x="94" y="54" width="6" height="34" fill="#8a5a2b"/><rect x="62" y="56" width="32" height="18" rx="2" fill="#a8743f"/><rect x="30" y="30" width="26" height="14" rx="2" fill="#1f7fc4"/><rect x="34" y="24" width="22" height="7" rx="2" fill="#ffb627"/>`,
  table: () => `<ellipse cx="60" cy="42" rx="50" ry="12" fill="#c48a52"/><rect x="22" y="46" width="6" height="40" fill="#8a5a2b"/><rect x="92" y="46" width="6" height="40" fill="#8a5a2b"/><rect x="57" y="50" width="6" height="38" fill="#8a5a2b"/>`,
  window: () => `<rect x="22" y="10" width="76" height="76" rx="4" fill="#bfe3fb" stroke="#8a5a2b" stroke-width="6"/><path d="M60 10 V86 M22 48 H98" stroke="#8a5a2b" stroke-width="5"/><circle cx="82" cy="28" r="7" fill="#ffd23f"/><path d="M30 76 Q44 62 56 76" fill="#7ccf8a"/>`,
  skirt: () => `<rect x="36" y="16" width="48" height="12" rx="4" fill="#e86aa6"/><path d="M38 28 H82 L102 84 H18 Z" fill="#f48fb1"/><path d="M40 84 L50 30 M60 84 V28 M80 84 L70 30" stroke="#e86aa6" stroke-width="3"/>`,
};

// 日曆：上面紅色、下面寫字（星期幾、幾月）
function calendar(text) {
  const size = text.length > 2 ? 22 : 30;
  return `<rect x="14" y="12" width="92" height="80" rx="10" fill="#fff" stroke="#dce5ef" stroke-width="3"/><rect x="14" y="12" width="92" height="22" rx="10" fill="#d9434a"/><rect x="14" y="26" width="92" height="8" fill="#d9434a"/><rect x="34" y="6" width="6" height="14" rx="3" fill="#4a637a"/><rect x="80" y="6" width="6" height="14" rx="3" fill="#4a637a"/><text x="60" y="${72 + (size > 24 ? 2 : 0)}" font-size="${size}" font-weight="800" text-anchor="middle" fill="#18324a" font-family="Microsoft JhengHei UI, Microsoft JhengHei, sans-serif">${text}</text>`;
}

export function drawPic(name) {
  const body = name.startsWith('cal:') ? calendar(name.slice(4)) : SCENES[name]?.();
  if (!body) return '';
  return `<svg class="scene" viewBox="0 0 120 100" aria-hidden="true">${body}</svg>`;
}
export const hasPic = (name) => name.startsWith('cal:') || !!SCENES[name];
