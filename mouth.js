// 嘴型教學：每個自然發音規則畫出嘴巴的樣子（正面看），再用一步一步的中文說明怎麼發音
// 圖是自己畫的 SVG，不需要網路

// 嘴型樣板：W 嘴巴開口的寬、H 開口的高；round 嘟嘴；teeth 上排牙、low 下排牙；tongue 舌頭位置
const SHAPES = {
  wide: { W: 58, H: 32, teeth: 1, tongue: 'low', label: '嘴巴張大，嘴角往兩邊拉' },
  mid: { W: 52, H: 22, teeth: 1, tongue: 'low', label: '嘴巴半開，嘴角微微往旁邊' },
  relaxed: { W: 48, H: 13, teeth: 1, tongue: 'low', label: '嘴巴小小打開，放輕鬆' },
  open: { W: 40, H: 44, teeth: 1, tongue: 'low', label: '嘴巴上下張開，像給醫生看喉嚨' },
  neutral: { W: 44, H: 22, teeth: 1, tongue: 'low', label: '嘴巴自然打開，不用力' },
  smile: { W: 62, H: 8, teeth: 1, low: 1, tongue: 'none', label: '嘴角往兩邊拉，像在微笑' },
  roundSmall: { W: 15, H: 14, round: 1, tongue: 'low', label: '嘴唇嘟成小圓圈' },
  round: { W: 24, H: 26, round: 1, teeth: 1, tongue: 'low', label: '嘴巴圓圓的' },
  roundBig: { W: 30, H: 36, round: 1, teeth: 1, tongue: 'low', label: '嘴巴張成大圓形' },
  roundLoose: { W: 26, H: 18, round: 1, teeth: 1, tongue: 'low', label: '嘴唇稍微圓，放鬆不要嘟太緊' },
  push: { W: 28, H: 10, round: 1, teeth: 1, low: 1, tongue: 'none', label: '嘴唇往前嘟，上下牙齒靠近' },
  tongueOut: { W: 46, H: 12, teeth: 1, tongue: 'out', label: '舌尖輕輕放在上下牙齒中間' },
  tongueUp: { W: 44, H: 22, teeth: 1, tongue: 'up', label: '舌尖頂住上排牙齒後面' },
  back: { W: 44, H: 20, teeth: 1, tongue: 'low', label: '嘴巴微開，舌頭後面往上抬' },
  teethLip: { W: 50, H: 5, teeth: 1, bite: 1, tongue: 'none', label: '上排牙齒輕輕咬住下嘴唇' },
  curl: { W: 28, H: 18, round: 1, teeth: 1, tongue: 'curl', label: '嘴唇有點圓，舌尖往上捲、不要碰到上面' },
  teethClose: { W: 52, H: 5, teeth: 1, low: 1, tongue: 'none', label: '上下牙齒靠近，嘴角往旁邊' },
};

let uid = 0;
export function mouthSvg(key) {
  const s = SHAPES[key] || SHAPES.neutral;
  const id = 'm' + uid++;
  const cx = 100;
  const cy = 72;
  const { W, H } = s;
  const lip = s.round ? 13 : 9;
  const ry = Math.max(H, 4);
  const lipsPath = s.round
    ? `<ellipse cx="${cx}" cy="${cy}" rx="${W + lip}" ry="${ry + lip}" fill="#e07a7a"/>`
    : `<path d="M ${cx - W - lip - 6} ${cy} Q ${cx - W / 2} ${cy - ry - lip - 4} ${cx} ${cy - ry - lip + 3} Q ${cx + W / 2} ${cy - ry - lip - 4} ${cx + W + lip + 6} ${cy} Q ${cx} ${cy + ry + lip + 8} ${cx - W - lip - 6} ${cy} Z" fill="#e07a7a"/>`;
  const open = `<ellipse cx="${cx}" cy="${cy}" rx="${W}" ry="${ry}"/>`;
  let inner = `<rect x="0" y="0" width="200" height="150" fill="#5b1a26"/>`;
  if (s.tongue === 'low') inner += `<ellipse cx="${cx}" cy="${cy + ry * 0.95}" rx="${W * 0.75}" ry="${Math.max(6, ry * 0.55)}" fill="#f19aa6"/>`;
  if (s.tongue === 'up') inner += `<ellipse cx="${cx}" cy="${cy - ry * 0.35}" rx="${W * 0.5}" ry="${ry * 0.75}" fill="#f19aa6"/>`;
  if (s.tongue === 'curl') inner += `<path d="M ${cx - W * 0.6} ${cy + ry} Q ${cx} ${cy - ry * 0.2} ${cx + W * 0.25} ${cy - ry * 0.45} Q ${cx + W * 0.1} ${cy + ry * 0.3} ${cx + W * 0.6} ${cy + ry}" fill="#f19aa6"/>`;
  if (s.teeth) inner += `<rect x="${cx - W}" y="${cy - ry - 2}" width="${W * 2}" height="${Math.min(11, ry * 0.9 + 2)}" fill="#fff"/>`;
  if (s.low) inner += `<rect x="${cx - W}" y="${cy + ry - Math.min(9, ry * 0.8)}" width="${W * 2}" height="12" fill="#f4f4f4"/>`;
  let over = '';
  if (s.tongue === 'out') over += `<ellipse cx="${cx}" cy="${cy + 3}" rx="22" ry="8" fill="#f19aa6" stroke="#d9707e" stroke-width="1.5"/><rect x="${cx - 26}" y="${cy - ry - 1}" width="52" height="6" rx="2" fill="#fff"/>`;
  if (s.bite) over += `<rect x="${cx - 30}" y="${cy - 3}" width="60" height="9" rx="3" fill="#fff" stroke="#ddd"/>`;
  if (s.round) over += `<path d="M ${cx - W - lip - 16} ${cy - 10} l -10 -6 M ${cx - W - lip - 16} ${cy + 10} l -10 6 M ${cx + W + lip + 16} ${cy - 10} l 10 -6 M ${cx + W + lip + 16} ${cy + 10} l 10 6" stroke="#1f7fc4" stroke-width="3" stroke-linecap="round" opacity=".55"/>`;
  return `<svg viewBox="0 0 200 150" class="mouth-svg" role="img" aria-label="${s.label}">
    <rect x="4" y="4" width="192" height="142" rx="26" fill="#ffe2c6"/>
    <clipPath id="${id}">${open}</clipPath>
    ${lipsPath}
    <g clip-path="url(#${id})">${inner}</g>
    ${over}
  </svg>`;
}
export const shapeLabel = (k) => (SHAPES[k] || SHAPES.neutral).label;

// 每個規則：嘴型（兩個以上代表「從這個滑到那個」）＋步驟＋小撇步
export const MOUTH = {
  'short-a': { shapes: ['wide'], steps: ['嘴巴張大，嘴角往兩邊拉開，像有點嫌棄的「欸」。', '舌頭平平放低，舌尖碰著下排牙齒。', '短短地發聲，不要拖長。'], tip: '介於「ㄝ」和「ㄚ」中間，比中文的「ㄝ」嘴巴張更大。' },
  'short-e': { shapes: ['mid'], steps: ['嘴巴半開，比 a 小一點。', '舌頭放低、放平。', '短短發出「ㄝ」。'], tip: '和 a 比一比：a 嘴巴大、e 嘴巴小。' },
  'short-i': { shapes: ['relaxed'], steps: ['嘴巴只開一點點，嘴唇放鬆。', '舌頭比「一」低一點、不要用力。', '短短發出很輕的「一」。'], tip: '不是長長的「一～」，是又短又放鬆的「ㄧ」，有點像「ㄝ」。' },
  'short-o': { shapes: ['open'], steps: ['嘴巴上下張大，下巴往下掉。', '舌頭壓低在嘴巴底部。', '發出「ㄚ」。'], tip: '像給醫生看喉嚨時說「啊」。' },
  'short-u': { shapes: ['neutral'], steps: ['嘴巴自然打開，嘴唇不用力。', '舌頭放在中間，不高不低。', '短短發出「ㄜ」和「ㄚ」中間的音。'], tip: '像肚子被輕輕按一下發出的「ㄜ」。' },
  sh: { shapes: ['push'], steps: ['嘴唇往前嘟起來。', '上下牙齒靠近，舌頭往上抬但不碰到上面。', '只吹氣、喉嚨不出聲：「噓──」。'], tip: '就是叫人安靜的「噓」。' },
  ch: { shapes: ['push'], steps: ['嘴唇往前嘟。', '舌頭先貼住上面，再很快放開。', '氣一下子衝出來：「ㄑㄩ」。'], tip: '像打噴嚏的「哈啾」的「啾」，嘴唇要嘟。' },
  th: { shapes: ['tongueOut'], steps: ['舌尖輕輕伸到上下牙齒中間（露出一點點）。', '牙齒輕輕碰著舌頭，不要咬。', '從舌頭和牙齒的縫吹氣。'], tip: '中文沒有這個音！舌頭一定要伸出來一點，才不會變成「ㄙ」。' },
  wh: { shapes: ['roundSmall', 'neutral'], steps: ['嘴唇先嘟成小圓圈。', '馬上把嘴巴打開，接後面的母音。', '像「ㄨ」很快滑過去。'], tip: 'what 唸起來像「ㄨㄚ特」，開頭嘴巴要圓。' },
  ck: { shapes: ['back'], steps: ['嘴巴微微打開。', '舌頭後面抬高，頂住上面再放開。', '只出氣、不出聲：「ㄎ」。'], tip: '在字尾時輕輕的，不要唸成「ㄎㄜ」。' },
  ng: { shapes: ['back'], steps: ['嘴巴微開。', '舌頭後面抬高頂住上面，不要放開。', '讓聲音從鼻子出來：「ㄥ──」。'], tip: '捏住鼻子就發不出來，代表你做對了。' },
  a_e: { shapes: ['mid', 'smile'], steps: ['先像「ㄝ」一樣嘴巴半開。', '再把嘴角往兩邊拉成微笑。', '連起來就是字母 A 的名字「ㄝ一」。'], tip: '字尾的 e 不發音，但它讓前面的 a 唸自己的名字。' },
  i_e: { shapes: ['open', 'smile'], steps: ['先把嘴巴張大，像「ㄚ」。', '再慢慢把嘴角拉開成「一」。', '連起來就是字母 I 的名字「ㄞ」。'], tip: '和中文的「愛」很像。' },
  o_e: { shapes: ['round', 'roundSmall'], steps: ['嘴巴先張成圓形「ㄛ」。', '再慢慢收小，嘟成小圓圈「ㄨ」。', '連起來就是字母 O 的名字「ㄡ」。'], tip: '嘴巴要從大圓變小圓，不要停在「ㄛ」。' },
  u_e: { shapes: ['smile', 'roundSmall'], steps: ['先嘴角拉開唸「一」。', '再嘟成小圓圈唸「ㄨ」。', '連起來就是字母 U 的名字「一ㄨ」。'], tip: '和中文的「優」很像。' },
  ee: { shapes: ['smile'], steps: ['嘴角往兩邊拉開，像在笑。', '舌頭往前、往上抬高。', '發出長長的「一──」。'], tip: '照相時說 cheese 的嘴型！' },
  ai: { shapes: ['mid', 'smile'], steps: ['嘴巴半開唸「ㄝ」。', '嘴角拉開滑到「一」。', '連起來：「ㄝ一」。'], tip: 'ai、ay 都唸字母 A 的名字。' },
  oa: { shapes: ['round', 'roundSmall'], steps: ['嘴巴圓圓的唸「ㄛ」。', '收小嘟起來滑到「ㄨ」。', '連起來：「ㄡ」。'], tip: 'oa、ow 都唸字母 O 的名字。' },
  oo: { shapes: ['roundSmall'], steps: ['嘴唇嘟成小圓圈、往前推。', '舌頭後面抬高。', '發出長長的「ㄨ──」。'], tip: '像看到可愛的東西說「嗚～」。' },
  oo2: { shapes: ['roundLoose'], steps: ['嘴唇稍微圓，但比長的 oo 鬆。', '舌頭放鬆。', '短短發出「ㄨ」，有點像「ㄜ」。'], tip: 'book 不是「布克」，是短短的「ㄅㄨ克」。' },
  ow: { shapes: ['open', 'roundSmall'], steps: ['先張大嘴巴唸「ㄚ」。', '再嘟成小圓圈唸「ㄨ」。', '連起來：「ㄠ」。'], tip: '像跌倒時喊「ㄠ！好痛」。' },
  ar: { shapes: ['open', 'curl'], steps: ['嘴巴張大唸「ㄚ」。', '舌尖往上捲起來，不要碰到上面。', '連起來：「ㄚㄦ」。'], tip: '舌頭一定要捲，才有美式的 r 音。' },
  or: { shapes: ['roundBig', 'curl'], steps: ['嘴巴張成圓形唸「ㄛ」。', '舌尖往上捲。', '連起來：「ㄛㄦ」。'], tip: '和中文的「歐兒」很像，舌頭要捲。' },
  er: { shapes: ['curl'], steps: ['嘴唇有點圓。', '舌尖往上捲起來、懸在半空中。', '發出捲舌的「ㄦ」。'], tip: 'er、ir、ur 三種寫法都唸一樣。' },
  ph: { shapes: ['teethLip'], steps: ['上排牙齒輕輕咬住下嘴唇。', '從牙齒和嘴唇中間吹氣。', '喉嚨不出聲：「ㄈ」。'], tip: 'ph 就是 f 的音。' },
  kn: { shapes: ['tongueUp', 'curl'], steps: ['kn：k 不唸，舌尖頂上排牙齒後面，聲音從鼻子出來「ㄋ」。', 'wr：w 不唸，嘴唇稍圓、舌尖捲起來「ㄖ」。', '看到 kn、wr，先把不唸的字母蓋起來再唸。'], tip: 'knee 唸起來就像 nee，write 就像 rite。' },
  igh: { shapes: ['open', 'smile'], steps: ['先張大嘴巴「ㄚ」。', '再拉開嘴角「一」。', '連起來：「ㄞ」，gh 不發音。'], tip: 'light、night 的 igh 都唸字母 I 的名字。' },
  y: { shapes: ['smile', 'open'], steps: ['長一點的字（happy、baby）：嘴角拉開唸「一」。', '短的字（my、fly、cry）：從張大嘴的「ㄚ」滑到「一」，唸「ㄞ」。', '先看看這個字有幾個音節，再決定怎麼唸。'], tip: '圖一是「一」的嘴型，圖二是「ㄞ」開頭的嘴型。' },
  soft: { shapes: ['teethClose', 'push'], steps: ['軟音 c：上下牙齒靠近、嘴角拉開，吹氣「ㄙ」。', '軟音 g：嘴唇往前嘟，舌頭貼上面再放開，發出「ㄐ」。', 'c、g 後面看到 e、i、y 才這樣唸。'], tip: 'city 是「ㄙ」開頭，giraffe 是「ㄐ」開頭。' },
  aw: { shapes: ['roundBig'], steps: ['嘴巴張成大圓形。', '舌頭壓低。', '發出「ㄛ」，比中文的「ㄛ」嘴巴更大。'], tip: '像驚訝時說的「哦──」。' },
  tion: { shapes: ['push', 'neutral', 'tongueUp'], steps: ['嘴唇嘟起來唸「ㄒ」（像 sh）。', '嘴巴放鬆輕輕帶過「ㄜ」。', '舌尖頂住上排牙齒後面收尾「ㄣ」。'], tip: '整個連起來像「遜」，而且唸得很輕。' },
  le: { shapes: ['neutral', 'tongueUp'], steps: ['嘴巴放鬆輕輕帶過「ㄜ」。', '舌尖頂住上排牙齒後面。', '尾巴發出像「ㄛ」的輕音，apple 唸起來像「ㄝ剖」。'], tip: 'apple 的 le 不是「樂」，舌尖要頂上去。' },
};

// 「聽這個音」：只唸這個音本身（每個音兩次），不唸例字。
// f：真人錄音，檔案在 sounds/ipa/（從維基共享資源下載的語言學家國際音標發音，GFDL／CC BY-SA 授權；下面 IPA 是原始出處網址）
// t：長母音就是字母的名字（A、I、O、U、E），ar、or、er、ow 本身就是英文字，用電腦語音唸最準
export const IPA = {
"ae": "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c9/Near-open_front_unrounded_vowel.ogg/Near-open_front_unrounded_vowel.ogg.mp3",
"eh": "https://upload.wikimedia.org/wikipedia/commons/transcoded/7/71/Open-mid_front_unrounded_vowel.ogg/Open-mid_front_unrounded_vowel.ogg.mp3",
"ih": "https://upload.wikimedia.org/wikipedia/commons/transcoded/4/4c/Near-close_near-front_unrounded_vowel.ogg/Near-close_near-front_unrounded_vowel.ogg.mp3",
"aa": "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e5/Open_back_unrounded_vowel.ogg/Open_back_unrounded_vowel.ogg.mp3",
"uu": "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d5/Near-close_near-back_rounded_vowel.ogg/Near-close_near-back_rounded_vowel.ogg.mp3",
"oo": "https://upload.wikimedia.org/wikipedia/commons/transcoded/5/5d/Close_back_rounded_vowel.ogg/Close_back_rounded_vowel.ogg.mp3",
"aw": "https://upload.wikimedia.org/wikipedia/commons/transcoded/0/02/Open-mid_back_rounded_vowel.ogg/Open-mid_back_rounded_vowel.ogg.mp3",
"ee": "https://upload.wikimedia.org/wikipedia/commons/transcoded/9/91/Close_front_unrounded_vowel.ogg/Close_front_unrounded_vowel.ogg.mp3",
"schwa": "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d9/Mid-central_vowel.ogg/Mid-central_vowel.ogg.mp3",
"sh": "https://upload.wikimedia.org/wikipedia/commons/transcoded/c/cc/Voiceless_palato-alveolar_sibilant.ogg/Voiceless_palato-alveolar_sibilant.ogg.mp3",
"ch": "https://upload.wikimedia.org/wikipedia/commons/transcoded/9/97/Voiceless_palato-alveolar_affricate.ogg/Voiceless_palato-alveolar_affricate.ogg.mp3",
"j": "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e6/Voiced_palato-alveolar_affricate.ogg/Voiced_palato-alveolar_affricate.ogg.mp3",
"th": "https://upload.wikimedia.org/wikipedia/commons/transcoded/8/80/Voiceless_dental_fricative.ogg/Voiceless_dental_fricative.ogg.mp3",
"w": "https://upload.wikimedia.org/wikipedia/commons/transcoded/f/f2/Voiced_labio-velar_approximant.ogg/Voiced_labio-velar_approximant.ogg.mp3",
"k": "https://upload.wikimedia.org/wikipedia/commons/transcoded/e/e3/Voiceless_velar_plosive.ogg/Voiceless_velar_plosive.ogg.mp3",
"ng": "https://upload.wikimedia.org/wikipedia/commons/transcoded/3/39/Velar_nasal.ogg/Velar_nasal.ogg.mp3",
"f": "https://upload.wikimedia.org/wikipedia/commons/transcoded/3/33/Voiceless_labiodental_fricative.ogg/Voiceless_labiodental_fricative.ogg.mp3",
"n": "https://upload.wikimedia.org/wikipedia/commons/transcoded/2/29/Alveolar_nasal.ogg/Alveolar_nasal.ogg.mp3",
"r": "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/1f/Alveolar_approximant.ogg/Alveolar_approximant.ogg.mp3",
"s": "https://upload.wikimedia.org/wikipedia/commons/transcoded/a/ac/Voiceless_alveolar_sibilant.ogg/Voiceless_alveolar_sibilant.ogg.mp3",
"l": "https://upload.wikimedia.org/wikipedia/commons/transcoded/d/d3/Velarized_alveolar_lateral_approximant.ogg/Velarized_alveolar_lateral_approximant.ogg.mp3"
};
// 全部都是真人錄音（tools/ 裡的程式做的，原始錄音來自維基共享資源，GFDL／CC BY-SA）：
// - 母音：從美國人唸的單字（bat、bed、pig、top、but、put、moon、beat、saw、her、day、eye、go、cow）剪出來，
//   量過共振峰和美式英語一致，再用 PSOLA 放慢到聽得清楚（tools/vowels_from_words.py）
// - 子音：sh、s、th 依真人音色做成平順的氣流聲；ch、j、k 只留爆破；n、ng、r、l、w 剪母音前的那段（tools/trim_ipa.py）
// - 長母音 u_e 唸字母 U；ar、or、tion 本身就是英文字（are、or、shun），用電腦語音唸
const F = (k) => ({ url: `sounds/ipa/${k}.${k === 'f' ? 'mp3' : 'wav'}`, f: k });
const T = (t) => ({ t });
export const SOUND = {
  'short-a': [F('ae')], 'short-e': [F('eh')], 'short-i': [F('ih')], 'short-o': [F('aa')], 'short-u': [F('uh')],
  sh: [F('sh')], ch: [F('ch')], th: [F('th')], wh: [F('w')], ck: [F('k')], ng: [F('ng')],
  a_e: [F('ay')], i_e: [F('eye')], o_e: [F('oh')], u_e: [T('U')], ee: [F('ee')], ai: [F('ay')], oa: [F('oh')],
  oo: [F('oo')], oo2: [F('uu')], ow: [F('ow')], ar: [T('are')], or: [T('or')], er: [F('er')],
  ph: [F('f')], kn: [F('n'), F('r')], igh: [F('eye')], y: [F('ee'), F('eye')], soft: [F('s'), F('j')], aw: [F('aw')], tion: [T('shun')], le: [F('l')],
};
// 合成聲音的檔名（連不上網路時用）
export const LOCAL = { ae: 'ae', eh: 'eh', ih: 'ih', aa: 'aa', sh: 'sh', ch: 'ch', th: 'th', w: 'w', k: 'k', ng: 'ng', oo: 'oo', uu: 'uu', f: 'f', n: 'n', r: 'r', s: 's', j: 'j', aw: 'aw', l: 'ul', ee: 'ee', schwa: 'uh' };
