// 選單圖示：自己畫的可愛圖（粗粗的深色外框、圓圓的形狀、亮亮的顏色、小臉和腮紅），給國小生看得懂、覺得親切
const O = '#18324a'; // 外框
const W = 3; // 外框粗細
const face = (x, y, s = 1) => `<circle cx="${x - 5 * s}" cy="${y}" r="${1.9 * s}" fill="${O}"/><circle cx="${x + 5 * s}" cy="${y}" r="${1.9 * s}" fill="${O}"/>
  <path d="M${x - 3 * s} ${y + 4 * s} Q${x} ${y + 7 * s} ${x + 3 * s} ${y + 4 * s}" fill="none" stroke="${O}" stroke-width="${2 * s}" stroke-linecap="round"/>
  <circle cx="${x - 9 * s}" cy="${y + 3.5 * s}" r="${2.2 * s}" fill="#ff8fa3" opacity=".8"/><circle cx="${x + 9 * s}" cy="${y + 3.5 * s}" r="${2.2 * s}" fill="#ff8fa3" opacity=".8"/>`;
const svg = (body) => `<svg viewBox="0 0 48 48" aria-hidden="true" class="ico">${body}</svg>`;

export const ICONS = {
  home: svg(`<path d="M7 23 L24 8 L41 23" fill="#ff6b6b" stroke="${O}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="11" y="21" width="26" height="20" rx="5" fill="#ffd166" stroke="${O}" stroke-width="${W}"/>${face(24, 29, 0.9)}`),
  letters: svg(`<rect x="4" y="17" width="14" height="14" rx="4" fill="#ff6b6b" stroke="${O}" stroke-width="2.5"/><text x="11" y="28.5" font-size="11" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial Rounded MT Bold, Arial, sans-serif">A</text>
    <rect x="17" y="8" width="14" height="14" rx="4" fill="#4dabf7" stroke="${O}" stroke-width="2.5"/><text x="24" y="19.5" font-size="11" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial Rounded MT Bold, Arial, sans-serif">B</text>
    <rect x="30" y="17" width="14" height="14" rx="4" fill="#51cf66" stroke="${O}" stroke-width="2.5"/><text x="37" y="28.5" font-size="11" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial Rounded MT Bold, Arial, sans-serif">C</text>
    <rect x="10" y="33" width="28" height="7" rx="3.5" fill="#ffd166" stroke="${O}" stroke-width="2.5"/><circle cx="20" cy="36.5" r="1.1" fill="${O}"/><circle cx="28" cy="36.5" r="1.1" fill="${O}"/>`),
  phonics: svg(`<circle cx="20" cy="25" r="15" fill="#ffd8a8" stroke="${O}" stroke-width="${W}"/>
    <circle cx="14" cy="21" r="1.9" fill="${O}"/><circle cx="24" cy="21" r="1.9" fill="${O}"/>
    <ellipse cx="19" cy="30.5" rx="4.5" ry="3.8" fill="#e8596e" stroke="${O}" stroke-width="2"/>
    <circle cx="10" cy="26" r="2.2" fill="#ff8fa3" opacity=".8"/>
    <path d="M37 18 Q41 25 37 32" fill="none" stroke="#4dabf7" stroke-width="3" stroke-linecap="round"/><path d="M42 14 Q48 25 42 36" fill="none" stroke="#4dabf7" stroke-width="3" stroke-linecap="round"/>`),
  words: svg(`<rect x="9" y="5" width="30" height="38" rx="7" fill="#fff" stroke="${O}" stroke-width="${W}"/>
    <circle cx="24" cy="21" r="8.5" fill="#ff6b6b" stroke="${O}" stroke-width="2.5"/><path d="M24 12.5 Q24 9 27.5 7.5" fill="none" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="28.5" cy="9.5" rx="3" ry="1.8" fill="#51cf66" stroke="${O}" stroke-width="1.8"/>
    <circle cx="21" cy="21" r="1.4" fill="${O}"/><circle cx="27" cy="21" r="1.4" fill="${O}"/><path d="M22.2 24 Q24 25.6 25.8 24" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round"/>
    <rect x="15" y="34" width="18" height="4" rx="2" fill="#4dabf7"/>`),
  talk: svg(`<path d="M5 9 h22 a6 6 0 0 1 6 6 v8 a6 6 0 0 1 -6 6 h-12 l-6 5 v-5 h-4 a6 6 0 0 1 -6 -6 v-8 a6 6 0 0 1 6 -6z" transform="translate(2 0)" fill="#ff8fa3" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M23 21 h16 a5 5 0 0 1 5 5 v7 a5 5 0 0 1 -5 5 h-2 v5 l-6 -5 h-8 a5 5 0 0 1 -5 -5 v-7 a5 5 0 0 1 5 -5z" fill="#74c0fc" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="14" cy="19" r="1.8" fill="${O}"/><circle cx="20" cy="19" r="1.8" fill="${O}"/><circle cx="26" cy="31" r="1.6" fill="${O}"/><circle cx="31" cy="31" r="1.6" fill="${O}"/><circle cx="36" cy="31" r="1.6" fill="${O}"/>`),
  listen: svg(`<path d="M9 28 v-4 a15 15 0 0 1 30 0 v4" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <rect x="5" y="25" width="10" height="15" rx="5" fill="#b197fc" stroke="${O}" stroke-width="2.6"/><rect x="33" y="25" width="10" height="15" rx="5" fill="#b197fc" stroke="${O}" stroke-width="2.6"/>
    <path d="M22 14 v11" stroke="#ff6b6b" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="26" r="3" fill="#ff6b6b"/><path d="M22 14 l5 2" stroke="#ff6b6b" stroke-width="2.6" stroke-linecap="round"/>`),
  quiz: svg(`<rect x="8" y="6" width="26" height="36" rx="6" fill="#fff" stroke="${O}" stroke-width="${W}"/>
    <path d="M13 17 l3 3 l6 -7" fill="none" stroke="#51cf66" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 29 l3 3 l6 -7" fill="none" stroke="#51cf66" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M37 9 l6 6 -15 15 -7 1.5 1.5 -7z" fill="#ffd166" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M37 9 l6 6" stroke="#ff6b6b" stroke-width="4"/>`),
  settings: svg(`<g transform="translate(24 24)"><path d="${Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (r, d) => `${(r * Math.cos(a + d)).toFixed(1)} ${(r * Math.sin(a + d)).toFixed(1)}`;
    return `${i ? 'L' : 'M'}${p(15, -0.17)} L${p(20, -0.13)} L${p(20, 0.13)} L${p(15, 0.17)}`;
  }).join(' ')} Z" fill="#a5d8ff" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/></g>
    <circle cx="24" cy="24" r="10" fill="#fff" stroke="${O}" stroke-width="2.4"/>${face(24, 23, 0.6)}`),
  parent: svg(`<path d="M15 21 v-5 a9 9 0 0 1 18 0 v5" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round"/>
    <rect x="9" y="20" width="30" height="22" rx="7" fill="#ffd166" stroke="${O}" stroke-width="${W}"/>
    <path d="M24 37 l-6 -5.5 a3.6 3.6 0 0 1 6 -4 a3.6 3.6 0 0 1 6 4z" fill="#ff6b6b" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`),
  star: svg(`<path d="M24 5 l5.6 11.4 12.6 1.8 -9.1 8.9 2.1 12.5 -11.2 -5.9 -11.2 5.9 2.1 -12.5 -9.1 -8.9 12.6 -1.8z" fill="#ffd43b" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>${face(24, 24, 0.55)}`),
};

// 把左邊（手機是下面）選單的 emoji 換成上面的圖
export function decorateRail() {
  document.querySelectorAll('#rail [data-page]').forEach((b) => {
    const ic = ICONS[b.dataset.page];
    const ri = b.querySelector('.ri');
    if (ic && ri) ri.innerHTML = ic;
  });
}
