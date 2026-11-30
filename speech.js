// 發音：用 Windows 內建的英文語音（免費、不用網路）。
// 中文版 Windows 預設聲音常是中文，直接唸英文會有中文口音，所以一定要挑英文的聲音。
// 聲音的性別：看名字本身（去掉「Microsoft」「- English (Canada)」「(Enhanced)」這些說明），整個字相符才算
const FEMALE_RE = /\b(zira|aria|jenny|hazel|susan|eva|linda|heather|catherine|sonia|libby|natasha|clara|emma|michelle|ana|ava|samantha|karen|moira|tessa|serena|nicky|kathy|shelley|sandy|flo|grandma|martha|fiona|victoria|allison|susie|zoe|kate|joanna|salli|kimberly|ivy|amy|olivia|joelle|noelle|isha|matilda|stephanie|ellie|maisie|emily|sara|nancy|jane|veena|sangeeta|alva|karen|female|woman)\b/i;
const MALE_RE = /\b(david|mark|george|james|richard|daniel|aaron|arthur|fred|rishi|gordon|oliver|alex|tom|ralph|albert|junior|eddy|reed|rocko|grandpa|guy|ryan|christopher|eric|roger|steffan|william|liam|lee|evan|nathan|matthew|joey|justin|brian|andrew|davis|jason|tony|thomas|connor|mitchell|neil|prabhat|malcolm|jamie|male|man)\b/i;
// iPhone、Mac 上一些「特效聲音」（機器人、唱歌、說悄悄話），不適合拿來學英文
const NOVELTY = /\b(bad news|good news|bahh|bells|boing|bubbles|cellos|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|fred|junior|kathy|ralph|deranged|hysterical|pipe organ)\b/i;
const short = (n) => String(n).replace(/^Microsoft\s+/i, '').replace(/^Google\s+/i, '').replace(/\s*[-(].*$/, '').trim();
const genderOf = (v) => (FEMALE_RE.test(short(v.name)) ? 'f' : MALE_RE.test(short(v.name)) ? 'm' : '');
let voices = [];
function refresh() {
  try {
    // 特效聲音：名字是英文時看名字；iPhone 設成中文時名字可能是中文（泡泡、超級巨星…），所以也看系統代號：
    // 舊式特效聲音的代號是 com.apple.speech.synthesis.voice.*，Eloquence（Eddy、Flo、Grandpa…）是很舊的機器聲 com.apple.eloquence.*
    const fx = (v) => NOVELTY.test(v.name) || /speech\.synthesis\.voice|eloquence|novelty/i.test(v.voiceURI || '') || /泡泡|鈴|風琴|大提琴|低語|悄悄|超級巨星|壞消息|好消息|小丑|機器人/.test(v.name);
    const all = speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
    voices = all.filter((v) => !fx(v));
    if (!voices.length) voices = all; // 萬一只剩這些，總比沒有聲音好
  } catch {
    voices = [];
  }
  // 好聽的排前面：自然語音（Natural、Neural、Enhanced、Premium、Siri）＞一般；美國＞英國＞其他
  const rank = (v) => (/natural|neural|online|enhanced|premium|siri/i.test(v.name) ? 0 : 1) * 10 + (/en[-_]US/i.test(v.lang) ? 0 : /en[-_]GB/i.test(v.lang) ? 1 : 2) + (genderOf(v) ? 0 : 5);
  voices.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  window.dispatchEvent(new Event('voices-changed'));
}
try {
  refresh();
  speechSynthesis.addEventListener?.('voiceschanged', refresh);
} catch {}

// 聲音設定：voiceF 女生的聲音、voiceM 男生的聲音（空白＝自動挑）；main：單字和句子用哪一個（f／m）
export const settings = { voiceF: '', voiceM: '', main: 'f', rate: 0.85 };

export function voiceList() {
  return voices.map((v) => {
    const g = genderOf(v);
    return { id: v.voiceURI || v.name, name: short(v.name) || v.name, female: g === 'f' ? true : g === 'm' ? false : null, unknown: !g, lang: v.lang };
  });
}
const idOf = (v) => v.voiceURI || v.name;
// 自動挑：先找那個性別裡最好的聲音；手機上沒有那個性別時，挑一個和另一邊不同的聲音，至少聽得出是兩個人
function auto(g) {
  const same = voices.find((v) => genderOf(v) === g);
  if (same) return same;
  const other = voices.find((v) => genderOf(v) === (g === 'f' ? 'm' : 'f'));
  return (g === 'm' ? voices.find((v) => v !== other) : voices[0]) || null;
}
export function voiceFor(g) {
  const id = g === 'm' ? settings.voiceM : settings.voiceF;
  return (id && voices.find((v) => idOf(v) === id)) || auto(g);
}
export const autoName = (g) => {
  const v = auto(g);
  return v ? short(v.name) : '';
};

export function hasEnglishVoice() {
  return voices.length > 0;
}

// 唸一段英文。回傳 Promise，唸完才 resolve（跟讀、連續播放會用到）
export function speak(text, { gender, second = false, rate } = {}) {
  return new Promise((resolve) => {
    try {
      const t = String(text || '').replace(/[　-鿿＀-￯]+/g, ' ').trim();
      if (!t) return resolve();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(t);
      const main = settings.main === 'm' ? 'm' : 'f';
      const g = gender || (second ? (main === 'f' ? 'm' : 'f') : main);
      const v = voiceFor(g);
      if (v) {
        u.voice = v;
        u.lang = v.lang;
      } else u.lang = 'en-US';
      u.rate = Number(rate ?? settings.rate) || 0.85;
      u.onend = u.onerror = () => resolve();
      speechSynthesis.speak(u);
      setTimeout(resolve, 1500 + t.length * 160); // 有些電腦不會觸發 onend，最多等這麼久
    } catch {
      resolve();
    }
  });
}

export function stopSpeaking() {
  try {
    speechSynthesis.cancel();
  } catch {}
}
