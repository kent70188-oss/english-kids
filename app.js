import { wordsOf, lineWeight, envelope, findPauses, alignLines, applyAnchors, wordTimes } from './align.js';
import { ready } from './bridge.js';
import { MOUTH, SOUND, LOCAL, mouthSvg, shapeLabel } from './mouth.js';
import { drawPic } from './pics.js';
import { decorateRail, ICONS } from './icons.js';
import { EX_ZH } from './ex_zh.js';

// 手機網頁版：沒有電腦程式在背後，「聽故事」、下載、分享這些功能不顯示
const WEB = !!window.KIDS_WEB;
import { LETTERS, PHONICS, CATEGORIES, ALL_WORDS, DIALOGS, DIALOG_GROUPS, genderOf } from './data.js';
import { speak, stopSpeaking, settings as voice, voiceList, hasEnglishVoice, autoName } from './speech.js';

let api;
const state = { page: 'home', settings: {}, progress: { words: {}, letters: {}, phonics: {}, dialogs: {}, days: {} }, quiz: null };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuffle = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const sample = (a, n) => shuffle(a).slice(0, n);
const wid = (w) => `${w.cat}/${w.en}`;
// 用本地日期（台灣早上 8 點前用 toISOString 會變成前一天）
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => localDate();
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return localDate(d); };
const main = () => $('#main');

// 畫面裡的確認視窗（手機網頁版不能用瀏覽器的 confirm）
function askConfirm(msg, ok = '確定') {
  return new Promise((resolve) => {
    const d = document.createElement('div');
    d.className = 'modal';
    d.innerHTML = `<div class="modal-box card" role="dialog" aria-modal="true"><p>${esc(msg)}</p><p class="modal-btns"><button class="btn ghost" data-no>取消</button><button class="btn" data-yes>${esc(ok)}</button></p></div>`;
    const close = (v) => (d.remove(), resolve(v));
    d.onclick = (e) => (e.target.closest('[data-yes]') ? close(true) : e.target.closest('[data-no]') || e.target === d ? close(false) : null);
    document.body.append(d);
    d.querySelector('[data-yes]').focus();
  });
}
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.add('hidden'), 2600);
}
window.__status = (m) => m && (state.page === 'listen' || (state.page === 'settings' && DL.running)) && toast(m);

// ---------- 學習紀錄 ----------
const mOf = (kind, key) => state.progress[kind]?.[key]?.m || 0;
// 星星：每答對 1 題得 1 顆（單字、字母、自然發音都算），答錯不扣；兌換獎勵後扣掉用掉的
function starsTotal() {
  return Object.values(state.progress.days || {}).reduce((a, d) => a + (d.ok || 0), 0);
}
const starsLeft = () => Math.max(0, starsTotal() - (+state.settings.spent || 0));
function starsWeek() {
  let n = 0;
  for (let k = 0; k < 7; k++) n += state.progress.days[new Date(Date.now() - k * 86400000).toISOString().slice(0, 10)]?.ok || 0;
  return n;
}
// 星星評級：看最近 7 天得到幾顆星，讓家長知道孩子的努力程度
const LEVELS = [
  [0, '🌱', '剛起步', '一週練習 1～2 次，或每次只練一下下'],
  [50, '🌿', '有在練習', '大約一週 3 天、每次 10 分鐘'],
  [150, '🌳', '認真', '大約每天 10～15 分鐘，有做小測驗'],
  [300, '🏅', '很努力', '每天 15～20 分鐘，答對的題目很多'],
  [500, '🏆', '超級努力', '每天 20 分鐘以上，持續挑戰新內容'],
];
const levelOf = (n) => [...LEVELS].reverse().find((l) => n >= l[0]);
function rewards() {
  return (state.settings.rewards || []).filter((r) => r && +r.stars > 0 && r.name).sort((a, b) => a.stars - b.stars);
}
function refreshStars() {
  $('#star-count').textContent = `${kids().length > 1 ? curKid().icon + ' ' : ''}⭐ ${starsLeft()}`;
}
async function answer(kind, key, ok) {
  // 畫面先更新，背景再存檔
  const it = (state.progress[kind][key] ||= { m: 0, ok: 0, bad: 0 });
  if (ok) (it.ok++, (it.m = Math.min(3, it.m + 1)));
  else (it.bad++, (it.m = Math.max(0, it.m - 1)));
  if (kind === 'words') srsAnswer(key, ok);
  const d = (state.progress.days[today()] ||= { secs: 0, ok: 0, all: 0 });
  d.all++;
  if (ok) d.ok++;
  refreshStars();
  try {
    await api.recordAnswer(kind, key, ok);
  } catch {}
}
function seen(kind, key) {
  const it = (state.progress[kind][key] ||= { m: 0, ok: 0, bad: 0 });
  it.seen = (it.seen || 0) + 1;
  if (kind === 'words') srsAdd(key);
  api.markSeen(kind, key).catch(() => {});
}
const dots = (m) => '★'.repeat(m) + '☆'.repeat(3 - m);

// 使用時間：有在動（點、按鍵）且畫面開著，每 30 秒記一次
let lastAct = Date.now();
['pointerdown', 'keydown', 'wheel'].forEach((ev) => document.addEventListener(ev, () => (lastAct = Date.now()), { passive: true }));
setInterval(() => {
  if (document.hidden || Date.now() - lastAct > 90_000 || !api) return;
  const d = (state.progress.days[today()] ||= { secs: 0, ok: 0, all: 0 });
  d.secs += 30;
  api.addTime(30).catch(() => {});
  // 只有首頁真的在畫面上才更新（從首頁開始的測驗、圖卡不能被蓋掉）
  if (state.page === 'home' && !state.quiz && $('#home-view')) renderHome();
}, 30_000);

// ---------- 換頁 ----------
const PAGES = { home: renderHome, letters: renderLetters, phonics: renderPhonics, words: renderWords, talk: renderTalk, listen: renderListen, quiz: renderQuizHub, parent: renderParent, settings: renderSettings };
// ---------- 手機：下面的選單往下捲時自動藏起來，往上捲或按「選單」就出來 ----------
const narrow = window.matchMedia?.('(max-width: 760px)');
function showNav(show) {
  document.body.classList.toggle('nav-hidden', !show && !!narrow?.matches);
}
let lastY = 0;
let navTimer;
function onMainScroll() {
  const y = main().scrollTop;
  const bottom = main().scrollHeight - main().clientHeight - y < 4;
  if (y > lastY + 6 && y > 60) showNav(false);
  else if (y < lastY - 6 || y < 20) showNav(true);
  lastY = y;
  clearTimeout(navTimer);
  if (bottom) navTimer = setTimeout(() => showNav(true), 700); // 捲到最下面停一下，選單回來
}
function go(page, opts = {}) {
  showNav(true);
  stopSpeaking();
  state.page = page;
  state.quiz = null;
  Object.assign(state, { sub: opts.sub ?? null });
  $$('#rail [data-page]').forEach((b) => b.setAttribute('aria-current', b.dataset.page === page ? 'page' : 'false'));
  if (page !== 'parent') state.parentOk = false;
  PAGES[page]();
  main().scrollTop = 0;
}
$('#rail').addEventListener('click', (e) => {
  const b = e.target.closest('[data-page]');
  if (b) (dailyTask = null), go(b.dataset.page);
});

// ---------- 獎勵（首頁顯示給小朋友看） ----------
function rewardHtml() {
  const list = rewards();
  if (!list.length) return '';
  const have = starsLeft();
  const ready = list.filter((r) => have >= r.stars);
  const next = list.find((r) => have < r.stars);
  const lv = levelOf(starsWeek());
  return `<div class="card reward"><div class="rw-l"><span class="rw-ic">🎁</span><div><b>${ready.length ? `可以找爸爸媽媽換「${esc(ready.at(-1).name)}」了！` : `再 ${next.stars - have} 顆星星，就可以換「${esc(next.name)}」`}</b>
      <p class="muted" style="margin:2px 0 0">這週得到 ${starsWeek()} 顆星星：${lv[1]} ${lv[2]}</p></div></div>
    <div class="rw-list">${list.map((r) => `<div class="rw ${have >= r.stars ? 'ok' : ''}"><span>${have >= r.stars ? '✅' : '⭐'} ${r.stars}</span><div class="bar"><i style="width:${Math.min(100, (have / r.stars) * 100)}%"></i></div><span class="rw-n">${esc(r.name)}</span></div>`).join('')}</div></div>`;
}

// ---------- 遺忘曲線（艾賓浩斯）：學過的字在第 1、2、4、7、15、30 天回來複習 ----------
const GAPS = [1, 2, 4, 7, 15, 30];
const MAX_REVIEW = 8;
const srsOf = () => (state.settings.srs ||= {});
function persistDaily() {
  const { srs, daily, dailyLog } = state.settings;
  api.saveSettings({ srs, daily, dailyLog }).catch(() => {});
}
function srsAdd(key) {
  const s = srsOf();
  if (!s[key]) (s[key] = [0, addDays(GAPS[0])]), persistDaily();
}
function srsAnswer(key, ok) {
  const s = srsOf();
  const it = s[key];
  if (!it || !ok) return (s[key] = [0, addDays(GAPS[0])]), persistDaily(); // 答錯：明天重新開始
  if (it[1] > today()) return; // 還沒到複習的日子，不用改
  const lv = it[0] + 1;
  s[key] = [lv, addDays(lv < GAPS.length ? GAPS[lv] : 60)];
  persistDaily();
}
const dueWords = (day = today()) => ALL_WORDS.filter((w) => { const it = srsOf()[wid(w)]; return it && it[1] <= day; }).sort((a, b) => (srsOf()[wid(a)][1] < srsOf()[wid(b)][1] ? -1 : 1));

// ---------- 今天的練習（每天 4 件事） ----------
let dailyTask = null; // 從「今天的練習」開始的活動，做完就打勾
function daily() {
  let d = state.settings.daily;
  if (!d || d.date !== today()) {
    // 份量照國小生：每天 2～3 件事、大約 10 分鐘。複習最多 8 個字；要複習的多，新單字就少一點
    const reviewN = Math.min(MAX_REVIEW, dueWords().length);
    const rule = PHONICS.find((p) => mOf('phonics', p.id) < 3) || sample(PHONICS, 1)[0];
    const dlg = DIALOGS.find((x) => !state.progress.dialogs[x.id]) || sample(DIALOGS, 1)[0];
    const third = Math.floor(Date.now() / 86400000) % 2 ? 'phonics' : 'talk'; // 自然發音、對話一天輪一個
    d = state.settings.daily = { date: today(), reviewN, words: newWords(reviewN > 4 ? 3 : 5).map(wid), rule: rule.id, dialog: dlg.id, third, done: [] };
    persistDaily();
  }
  return d;
}
function dailyTasks() {
  const d = daily();
  const rule = PHONICS.find((p) => p.id === d.rule) || PHONICS[0];
  const dlg = DIALOGS.find((x) => x.id === d.dialog) || DIALOGS[0];
  const done = (id) => d.done.includes(id);
  const third = d.third || 'phonics';
  return [
    d.reviewN && { id: 'review', ic: '🔁', title: `複習 ${d.reviewN} 個學過的字`, sub: '到了該複習的日子，考考看還記不記得', done: done('review') },
    { id: 'words', ic: '🆕', title: `認識 ${d.words.length || 5} 個新單字`, sub: '看圖卡、聽發音，再做小測驗', done: done('words') },
    third === 'phonics'
      ? { id: 'phonics', ic: '🗣️', title: `自然發音：${rule.title}`, sub: '聽這個音、看嘴型，再做聽音選字', done: done('phonics') }
      : { id: 'talk', ic: '💬', title: `對話：${dlg.title}`, sub: '按「全部播放」或「跟著說」', done: done('talk') },
  ].filter(Boolean);
}
function streak() {
  const log = state.settings.dailyLog || {};
  let n = 0;
  for (let k = log[today()] ? 0 : 1; log[addDays(-k)]; k++) n++;
  return n;
}
function markDone(id) {
  const d = daily();
  if (!d.done.includes(id)) d.done.push(id);
  const all = dailyTasks().every((t) => t.done);
  if (all && !(state.settings.dailyLog ||= {})[today()]) {
    state.settings.dailyLog[today()] = 1;
    setTimeout(() => toast(`🎉 今天的練習全部完成了！已經連續 ${streak()} 天`), 600);
  }
  persistDaily();
}
function startDaily(id) {
  const d = daily();
  dailyTask = id;
  const back = () => go('home');
  if (id === 'review') {
    const due = dueWords();
    if (!due.length) return markDone('review'), (dailyTask = null), go('home'), toast('今天的字都複習過了');
    return startQuiz(wordQuestions(due.slice(0, d.reviewN || MAX_REVIEW)), 'words', back);
  }
  if (id === 'words') {
    const ws = d.words.map((k) => ALL_WORDS.find((w) => wid(w) === k)).filter(Boolean);
    return openFlash(ws.length ? ws : newWords(5), '今天的新單字', back);
  }
  if (id === 'phonics') return go('phonics', { sub: d.rule });
  if (id === 'talk') return go('talk', { sub: d.dialog });
}
function dailyHtml() {
  const ts = dailyTasks();
  const n = ts.filter((t) => t.done).length;
  const st = streak();
  const tomorrow = dueWords(addDays(1)).length;
  return `<div class="card daily">
    <div class="daily-h"><b>📅 今天的練習</b><span class="daily-n">${n === ts.length ? '全部完成 🎉' : `完成 ${n}／${ts.length}`}</span></div>
    ${st ? `<p class="daily-streak">🔥 已經連續 ${st} 天完成練習</p>` : ''}
    <div class="bar daily-bar"><i style="width:${(n / ts.length) * 100}%"></i></div>
    <div class="daily-list">${ts.map((t) => `<button class="dtask ${t.done ? 'done' : ''}" data-daily="${t.id}"><span class="dt-ic">${t.done ? '✅' : t.ic}</span><span class="dt-t"><b>${esc(t.title)}</b><span class="muted">${esc(t.sub)}</span></span><span class="dt-go">${t.done ? '再練一次' : '開始 ▶'}</span></button>`).join('')}</div>
    <p class="muted daily-note">每天只要做完這幾件事，大約 10 分鐘。學過的字會照「遺忘曲線」在第 1、2、4、7、15、30 天回來複習，一天最多 ${MAX_REVIEW} 個；答錯的字明天再練一次。${tomorrow ? `明天要複習 ${Math.min(MAX_REVIEW, tomorrow)} 個字。` : ''}</p>
  </div>`;
}

// ---------- 好幾個小朋友 ----------
const KID_ICONS = ['🐻', '🐰', '🐱', '🐶', '🦊', '🐼', '🐯', '🦄', '🐸', '🐧', '🐨', '🐵'];
const kids = () => state.settings.kids || [{ id: 'k1', name: '小朋友', icon: '🐻' }];
const curKid = () => kids().find((k) => k.id === state.settings.kid) || kids()[0];
async function switchKid(id) {
  dailyTask = null;
  state.settings = await api.saveSettings({ kid: id });
  state.progress = await api.getProgress();
  refreshStars();
  const k = curKid();
  toast(`現在是 ${k.icon} ${k.name} 在練習`);
}
function pickKid() {
  const d = document.createElement('div');
  d.className = 'modal';
  d.innerHTML = `<div class="modal-box card kid-pick" role="dialog" aria-modal="true"><h2>誰要練習？</h2>
    <div class="kid-list">${kids().map((k) => `<button class="kid-btn ${k.id === curKid().id ? 'on' : ''}" data-kid="${k.id}"><span>${k.icon}</span><b>${esc(k.name)}</b></button>`).join('')}</div>
    <p class="muted" style="font-size:13px">要新增或改名字，請到「家長」專區。</p><p class="modal-btns"><button class="btn ghost" data-no>關閉</button></p></div>`;
  d.onclick = async (e) => {
    const b = e.target.closest('[data-kid]');
    if (b) return d.remove(), await switchKid(b.dataset.kid), go('home');
    if (e.target.closest('[data-no]') || e.target === d) d.remove();
  };
  document.body.append(d);
}

// ---------- 首頁 ----------
function todayStats() {
  const d = state.progress.days[today()] || { secs: 0, ok: 0, all: 0 };
  return { mins: Math.floor(d.secs / 60), ...d };
}
function newWords(n = 5) {
  const fresh = ALL_WORDS.filter((w) => !state.progress.words[wid(w)]);
  return (fresh.length ? fresh : ALL_WORDS.filter((w) => mOf('words', wid(w)) < 2)).slice(0, n);
}
function reviewWords() {
  return ALL_WORDS.filter((w) => {
    const it = state.progress.words[wid(w)];
    return it && it.bad > 0 && it.m < 2;
  }).sort((a, b) => state.progress.words[wid(b)].bad - state.progress.words[wid(a)].bad);
}
function renderHome() {
  const t = todayStats();
  const goal = state.settings.goal || 15;
  const pct = Math.min(100, Math.round((t.mins / goal) * 100));
  const h = new Date().getHours();
  const hi = h < 11 ? 'Good morning!' : h < 18 ? 'Good afternoon!' : 'Good evening!';
  const learned = ALL_WORDS.filter((w) => mOf('words', wid(w)) >= 2).length;
  const rev = reviewWords();
  main().innerHTML = `<i id="home-view" hidden></i>
    <div class="hello">
      <div class="card">${kids().length > 1 ? `<button class="kid-chip" data-kids>${curKid().icon} ${esc(curKid().name)}<span>換人</span></button>` : ''}<h1 class="en">${hi}</h1><p class="muted">今天也來學一點英文吧！點圖卡可以聽發音，答對會得到星星 ⭐</p>
        <p style="margin:10px 0 0">已經學會 <b>${learned}</b> 個單字（共 ${ALL_WORDS.length} 個），現在有 <b>${starsLeft()}</b> 顆星星。</p></div>
      <div class="card goal"><div class="ring" style="--p:${pct}"><span>${t.mins}<small>／${goal} 分鐘</small></span></div>
        <div><b style="font-size:20px">${pct >= 100 ? '今天的目標完成了！🎉' : '今天的練習時間'}</b><p class="muted" style="margin:4px 0 0">今天答對 ${t.ok} 題，共作答 ${t.all} 題</p></div></div>
    </div>
    ${dailyHtml()}
    ${rewardHtml()}
    <div class="quick">
      <button data-go="review" ${rev.length ? '' : 'disabled'}><span class="qi">🔁</span><b>複習錯過的字</b><span class="muted">${rev.length ? `有 ${rev.length} 個字要再練習` : '目前沒有錯的字，好棒！'}</span></button>
      <button data-go="letters"><span class="qi">🔤</span><b>字母和發音</b><span class="muted">A 到 Z，聽聽看每個字母怎麼唸</span></button>
      <button data-go="talk"><span class="qi">💬</span><b>跟著說說看</b><span class="muted">生活對話，一句一句跟著唸</span></button>
      ${WEB ? '<button data-go="quiz"><span class="qi">📝</span><b>測驗</b><span class="muted">單字、字母、自然發音的小測驗</span></button>' : '<button data-go="listen"><span class="qi">🎧</span><b>聽英文故事</b><span class="muted">有英文逐字稿和中文翻譯</span></button>'}
      <button data-go="mix"><span class="qi">🎯</span><b>隨機小測驗</b><span class="muted">10 題，考考學過的單字</span></button>
    </div>
    ${hasEnglishVoice() ? '' : `<p class="notice" style="margin-top:18px">${WEB ? '這支手機好像沒有英文語音，發音可能會不準。請家長到手機的「設定 → 一般（或系統）→ 語言 → 文字轉語音」加入英文語音。' : '這台電腦好像沒有英文語音，發音可能會不準。請家長到 Windows「設定 → 時間與語言 → 語音」加入英文（美國）語音。'}</p>`}`;
  main().onclick = (e) => {
    const t = e.target.closest('[data-daily]');
    if (t) return startDaily(t.dataset.daily);
    if (e.target.closest('[data-kids]')) return pickKid();
    const b = e.target.closest('[data-go]');
    if (!b) return;
    const g = b.dataset.go;
    if (g === 'new') return openFlash(newWords(5), '今天的新單字', () => go('home'));
    if (g === 'review') return startQuiz(wordQuestions(reviewWords().slice(0, 10)), 'words', () => go('home'));
    if (g === 'mix') {
      const pool = ALL_WORDS.filter((w) => state.progress.words[wid(w)]);
      return startQuiz(wordQuestions(sample(pool.length >= 6 ? pool : ALL_WORDS.slice(0, 40), 10)), 'words', () => go('home'));
    }
    go(g);
  };
}

// ---------- 字母 ----------
function renderLetters() {
  const cur = LETTERS.find((x) => x.L === state.sub) || LETTERS[0];
  main().innerHTML = `
    <div class="page-h"><h1>字母</h1><p>點字母聽它的名字和發音，再點下面的圖卡聽單字。</p><span class="spacer"></span>
      <button class="btn sun" data-q="hear">🎧 聽聽看是哪個字母</button><button class="btn" data-q="case">🔠 大小寫配對</button></div>
    <div class="letter-detail">
      <div><button class="big-letter en" data-say-letter="${cur.L}" aria-label="唸 ${cur.L}">${cur.L}<small>${cur.l}</small></button>
        <div class="sound">發音 ${cur.sound}</div></div>
      <div class="ex-words">${cur.words.map((w) => `<button class="pic-card" data-say="${esc(w.en)}"><span class="pic">${P(w.pic, w.zh)}</span><span class="w">${markFirst(w.en, cur.l)}</span><span class="z">${esc(w.zh)}</span></button>`).join('')}</div>
    </div>
    <div class="letter-grid">${LETTERS.map((x) => `<button class="ltile" data-letter="${x.L}" aria-pressed="${x.L === cur.L}">${x.L}${x.l}<span class="dots">${dots(mOf('letters', x.L))}</span></button>`).join('')}</div>`;
  main().onclick = (e) => {
    const l = e.target.closest('[data-letter]');
    if (l) {
      state.sub = l.dataset.letter;
      renderLetters();
      const x = LETTERS.find((y) => y.L === state.sub);
      speak(`${x.L}. ${x.words[0].en}`);
      return;
    }
    const s = e.target.closest('[data-say-letter]');
    if (s) {
      const x = LETTERS.find((y) => y.L === s.dataset.sayLetter);
      return speak(`${x.L}. ${x.words.map((w) => w.en).join(', ')}`);
    }
    const w = e.target.closest('[data-say]');
    if (w) return speak(w.dataset.say);
    const q = e.target.closest('[data-q]');
    if (q) startQuiz(letterQuestions(q.dataset.q), 'letters', () => go('letters', { sub: cur.L }));
  };
}
function markFirst(word, l) {
  const i = word.toLowerCase().indexOf(l);
  if (i < 0) return esc(word);
  return `${esc(word.slice(0, i))}<mark>${esc(word[i])}</mark>${esc(word.slice(i + 1))}`;
}
// 圖：數字直接顯示數字；「字」＝沒有好圖的抽象字，顯示中文意思卡；sw:顏色色塊；svg:介系詞小圖
const PREP = {
  in: '<circle cx="50" cy="62" r="11" fill="#d9434a"/><path d="M18 40 V84 H82 V40" fill="none" stroke="#8a5a2b" stroke-width="7" stroke-linejoin="round"/>',
  on: '<circle cx="50" cy="29" r="11" fill="#d9434a"/><rect x="20" y="42" width="60" height="42" rx="3" fill="#c48a52" stroke="#8a5a2b" stroke-width="5"/>',
  color: [['#e53935', 0], ['#fb8c00', 60], ['#fdd835', 120], ['#43a047', 180], ['#1e88e5', 240], ['#8e24aa', 300]].map(([c, a]) => `<circle cx="${50 + 30 * Math.cos((a * Math.PI) / 180)}" cy="${50 + 30 * Math.sin((a * Math.PI) / 180)}" r="15" fill="${c}"/>`).join(''),
  under: '<path d="M14 30 H86 M24 30 V86 M76 30 V86" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><circle cx="50" cy="74" r="11" fill="#d9434a"/>',
};
function P(pic, zh = '') {
  if (/^\d+$/.test(pic)) return `<span class="num">${pic}</span>`;
  if (pic === '字') return `<span class="zhpic">${esc(zh)}</span>`;
  if (pic.startsWith('sw:')) return `<span class="swatch" style="background:${pic.slice(3)}"></span>`;
  if (pic.startsWith('grp:')) return `<span class="grp">${pic.slice(4)}</span>`;
  if (pic.startsWith('cal:')) return drawPic(pic);
  if (pic.startsWith('svg:') && !PREP[pic.slice(4)]) return drawPic(pic.slice(4));
  if (pic.startsWith('svg:')) return `<svg class="prep" viewBox="0 0 100 100" aria-hidden="true">${PREP[pic.slice(4)] || ''}</svg>`;
  return pic;
}
function letterQuestions(type) {
  return sample(LETTERS, 10).map((x) => {
    const others = sample(LETTERS.filter((y) => y !== x), 3);
    if (type === 'hear') return { type: 'hear', key: x.L, say: x.L, prompt: '聽聽看，是哪一個字母？', answer: x.L, choices: shuffle([x, ...others]).map((y) => ({ v: y.L, label: `${y.L}${y.l}` })) };
    return { type: 'show', key: x.L, show: `<div class="pic en" style="font-weight:900">${x.L}</div>`, prompt: '哪一個是它的小寫？', answer: x.l, say: x.L, choices: shuffle([x, ...others]).map((y) => ({ v: y.l, label: y.l })) };
  });
}

// ---------- 自然發音 ----------
function renderPhonics() {
  const r = PHONICS.find((p) => p.id === state.sub);
  if (!r) {
    main().innerHTML = `<div class="page-h"><h1>自然發音</h1><p>學會這些規則，看到不認識的字也唸得出來。由上往下、由簡單到難。</p></div>
      ${[['basic', '🌱 基礎規則'], ['adv', '🚀 進階規則（ph、不發音的字母、igh、tion…）']].map(([lv, name]) => `<h2 class="sec-h">${name}</h2><div class="rule-grid">${PHONICS.filter((p) => p.level === lv).map((p) => `<button class="rule" data-rule="${p.id}"><span class="s">${esc(p.sound)}</span><b>${esc(p.title)}</b><span class="muted" style="font-size:13px">${p.words.slice(0, 3).map((w) => w.en).join('・')}</span><div class="mini-stars" style="position:static;text-align:left">${dots(mOf('phonics', p.id))}</div></button>`).join('')}</div>`).join('')}`;
    main().onclick = (e) => {
      const b = e.target.closest('[data-rule]');
      if (b) go('phonics', { sub: b.dataset.rule });
    };
    return;
  }
  main().innerHTML = `
    <div class="page-h"><button class="btn ghost sm" data-back>← 所有規則</button></div>
    <div class="rule-head"><span class="s">${esc(r.sound)}</span><div><h1 style="margin:0">${esc(r.title)}</h1><p class="muted" style="margin:0">${esc(r.tip)}</p></div></div>
    <div class="rule-btns"><button class="btn big-sound" data-sound>🔊 聽這個音</button><button class="btn ghost" data-slow="${esc(r.words[0].en)}">🐢 慢慢唸 ${esc(r.words[0].en)}</button><button class="btn ghost" data-say="${esc(r.words[0].en)}">🔊 正常唸 ${esc(r.words[0].en)}</button><button class="btn ghost" data-all>📢 全部唸一次</button><button class="btn sun" data-quiz>🎧 聽音選字</button></div>
    ${mouthHtml(r)}
    <div class="word-grid">${r.words.map((w) => `<button class="pic-card" data-say="${esc(w.en)}"><span class="pic">${P(w.pic, w.zh)}</span><span class="w">${highlight(w.en, r.id)}</span><span class="z">${esc(w.zh)}</span></button>`).join('')}</div>`;
  seen('phonics', r.id);
  main().onclick = async (e) => {
    if (e.target.closest('[data-back]')) return go('phonics');
    if (e.target.closest('[data-sound]')) return playSound(r); // 第一個聲音在按下去的同一瞬間開始播，iPhone 才不會擋
    const sl = e.target.closest('[data-slow]');
    if (sl) return speak(sl.dataset.slow, { rate: 0.5 });
    const w = e.target.closest('[data-say]');
    if (w) return speak(w.dataset.say);
    if (e.target.closest('[data-all]')) {
      for (const x of r.words) await speak(x.en);
      return;
    }
    if (e.target.closest('[data-quiz]')) startQuiz(phonicsQuestions(r), 'phonics', () => go('phonics', { sub: r.id }));
  };
}
// 把規則的字母標紅，例如 ship 的 sh、cake 的 a…e
const MARK = { 'short-a': /a/, 'short-e': /e/, 'short-i': /i/, 'short-o': /o/, 'short-u': /u/, sh: /sh/, ch: /ch/, th: /th/, wh: /wh/, ck: /ck/, ng: /ng/,
  ph: /ph/, kn: /kn|wr/, igh: /igh/, y: /y$/, soft: /c(?=[eiy])|g(?=[eiy])/, aw: /aw|au/, tion: /tion/, le: /le$/,
  ee: /ee|ea/, ai: /ai|ay/, oa: /oa|ow/, oo: /oo/, oo2: /oo/, ow: /ow|ou/, ar: /ar/, or: /or/, er: /er|ir|ur/ };
function highlight(word, id) {
  if (id.includes('_')) {
    const v = id[0];
    const m = word.match(new RegExp(`${v}([^aeiou]+)e$`));
    if (m) return `${esc(word.slice(0, m.index))}<mark>${v}</mark>${esc(m[1])}<mark>e</mark>`;
  }
  const m = MARK[id] && word.match(MARK[id]);
  if (!m) return esc(word);
  return `${esc(word.slice(0, m.index))}<mark>${esc(m[0])}</mark>${esc(word.slice(m.index + m[0].length))}`;
}
// 聽這個音：只播這個音（每個音唸兩次），不唸例字
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
// iPhone 的規定：只有「手指按下去那一刻」開始的聲音才能播。
// 做法：只用同一個播放器；它在按下去時播過一次後，之後換檔案播放就不會被擋
const player = new Audio();
player.preload = 'auto';
function playUrl(url) {
  return new Promise((ok) => {
    let done = false;
    const end = (v) => {
      if (done) return;
      done = true;
      player.onended = player.onerror = null;
      ok(v);
    };
    player.onended = () => end(true);
    player.onerror = () => end(false);
    setTimeout(() => end(!player.paused), 5000);
    player.src = url;
    player.play().catch(() => end(false));
  });
}
// 真人錄音已經放在軟體裡（sounds/ipa/），不用網路；萬一打不開，改用電腦合成的聲音
async function playPart(p) {
  if (p.t) return speak(p.t, { rate: 0.7 });
  if (await playUrl(p.url)) return;
  if (p.f && LOCAL[p.f]) await playUrl(`sounds/${LOCAL[p.f]}.wav`);
}
async function playSound(r) {
  const btn = $('[data-sound]');
  if (btn?.classList.contains('playing')) return;
  stopSpeaking();
  btn?.classList.add('playing');
  for (const [k, part] of (SOUND[r.id] || []).entries()) {
    if (k) await wait(600);
    await playPart(part);
    await wait(/\/(k|j|ch)\.wav$/.test(part.url || '') ? 900 : 500); // 很短的音，兩次之間隔久一點，才不會「噠噠」連在一起
    await playPart(part);
  }
  btn?.classList.remove('playing');
}
function mouthHtml(r) {
  const m = MOUTH[r.id];
  if (!m) return '';
  return `<div class="card mouth"><div class="mouth-pics">${m.shapes.map((k, i) => `${i ? '<span class="mouth-arrow" aria-hidden="true">➜</span>' : ''}<figure>${mouthSvg(k)}<figcaption>${esc(shapeLabel(k))}</figcaption></figure>`).join('')}</div>
    <div class="mouth-text"><h2>👄 嘴型教學</h2><ol>${m.steps.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><p class="mouth-tip">💡 ${esc(m.tip)}</p>
    <p class="muted" style="font-size:13px;margin:0 0 8px">按上面的「🔊 聽這個音」，會把${(SOUND[r.id] || []).length > 1 ? '這兩種音各' : '這個音'}唸兩次。想聽在字裡怎麼唸，請按下面的例字。<br><span style="font-size:11px">真人發音錄音：母音與 j、k、n、ng、r、l、w 取自 Philip Neal Whitman（The Ohio State University 英語發音教學表，CC BY-NC）；sh、s、th、ch、f 取自維基共享資源（GFDL／CC BY-SA）。本軟體剪出其中的單音，僅供非商業使用。</span></p></div></div>`;
}
function phonicsQuestions(rule) {
  const mine = new Set(rule.words.map((w) => w.en.toLowerCase()));
  const others = [...new Map(PHONICS.filter((p) => p !== rule).flatMap((p) => p.words).filter((w) => !mine.has(w.en.toLowerCase())).map((w) => [w.en.toLowerCase(), w])).values()];
  return shuffle(rule.words).map((w) => ({
    type: 'hear', key: rule.id, say: w.en, prompt: '聽聽看，是哪一個字？', answer: w.en,
    choices: shuffle([w, ...sample(others.filter((o) => o.en !== w.en && !(!rule.id.startsWith('short-') && MARK[rule.id]?.test(o.en))), 2)]).map((x) => ({ v: x.en, label: x.en })),
  }));
}

// ---------- 單字 ----------
function renderWords() {
  if (state.sub === 'wrong') return openFlash(reviewWords(), '錯過的字', () => go('words'));
  const cat = CATEGORIES.find((c) => c.id === state.sub);
  if (cat) return openFlash(cat.words, `${cat.icon} ${cat.name}`, () => go('words'), cat);
  const rev = reviewWords();
  const lv = state.wordLevel || 'basic';
  main().innerHTML = `
    <div class="page-h"><h1>單字</h1><p>選一個主題，看圖卡、聽發音，再做小測驗。答對一次得一顆星，三顆星就是學會了。</p><span class="spacer"></span>
      ${rev.length ? `<button class="btn sun" data-wrong>🔁 錯過的字（${rev.length}）</button>` : ''}</div>
    <div class="seg" style="margin-bottom:16px"><button data-lv="basic" aria-pressed="${lv === 'basic'}">🌱 基礎（${CATEGORIES.filter((c) => c.level === 'basic').reduce((a, c) => a + c.words.length, 0)} 個）</button><button data-lv="adv" aria-pressed="${lv === 'adv'}">🚀 進階（${CATEGORIES.filter((c) => c.level === 'adv').reduce((a, c) => a + c.words.length, 0)} 個，高年級、銜接國中）</button></div>
    ${lv === 'adv' ? '<p class="notice">進階單字的小測驗多了「聽寫」：聽發音，用鍵盤把整個字打出來。</p>' : ''}
    <div class="cat-grid">${CATEGORIES.filter((c) => c.level === lv).map((c) => {
      const got = c.words.filter((w) => mOf('words', wid(w)) >= 2).length;
      return `<button class="cat" data-cat="${c.id}"><span class="ci">${c.icon}</span><b>${esc(c.name)}</b><span class="muted" style="font-size:13px">${got}／${c.words.length} 個學會了</span><div class="bar"><i style="width:${(got / c.words.length) * 100}%"></i></div></button>`;
    }).join('')}</div>`;
  main().onclick = (e) => {
    const l = e.target.closest('[data-lv]');
    if (l) return (state.wordLevel = l.dataset.lv), renderWords();
    const c = e.target.closest('[data-cat]');
    if (c) return go('words', { sub: c.dataset.cat });
    if (e.target.closest('[data-wrong]')) go('words', { sub: 'wrong' });
  };
}
function openFlash(words, title, back, cat = null) {
  if (!words.length) {
    main().innerHTML = `<div class="card result"><div class="big">🎉</div><h2>這裡沒有要練習的字</h2><button class="btn" data-back>回去</button></div>`;
    main().onclick = (e) => e.target.closest('[data-back]') && back();
    return;
  }
  let i = 0;
  const showZh = () => state.settings.showZh !== false;
  const draw = () => {
    const w = words[i];
    seen('words', wid(w));
    main().innerHTML = `
      <div class="page-h"><button class="btn ghost sm" data-back>← 回去</button><h1>${esc(title)}</h1><span class="spacer"></span>
        <button class="btn sun" data-quiz>🎯 小測驗</button></div>
      <div class="card flash">
        <span class="pic">${w.pic === '字' && !showZh() ? '💬' : P(w.pic, w.zh)}</span>
        <div style="display:flex;gap:12px;align-items:center"><span class="w en">${esc(w.en)}</span><button class="say" data-say-word aria-label="唸單字">🔊</button></div>
        <div class="zh">${showZh() ? esc(w.zh) : `<button class="btn ghost sm" data-zh>看中文</button>`}</div>
        <div style="display:flex;gap:10px;align-items:center;margin-top:8px"><span class="ex en">${esc(w.ex)}</span><button class="say" data-say-ex aria-label="唸例句">🔊</button></div>
        <div class="exzh" id="exzh"></div>
        <div class="mini-stars" style="position:static;font-size:22px">${dots(mOf('words', wid(w)))}</div>
      </div>
      <div class="flash-nav"><button class="btn ghost" data-prev ${i ? '' : 'disabled'}>← 上一個</button><span class="count">${i + 1}／${words.length}</span><button class="btn" data-next>${i < words.length - 1 ? '下一個 →' : '做小測驗 🎯'}</button></div>
      ${cat ? `<div class="word-list">${words.map((x, k) => `<button class="wrow" data-jump="${k}"><span class="p">${x.pic === '字' ? '💬' : P(x.pic, x.zh)}</span><b>${esc(x.en)}</b><span class="z">${esc(x.zh)}</span></button>`).join('')}</div>` : ''}`;
    speak(w.en);
    if (showZh()) fillExZh(w.ex);
  };
  const quiz = () => startQuiz(wordQuestions(words.length > 12 ? sample(words, 10) : words), 'words', () => openFlash(words, title, back, cat));
  draw();
  main().onclick = (e) => {
    if (e.target.closest('[data-back]')) return back();
    if (e.target.closest('[data-say-word]')) return speak(words[i].en);
    if (e.target.closest('[data-say-ex]')) return speak(words[i].ex);
    if (e.target.closest('[data-zh]')) return (e.target.closest('.zh').textContent = words[i].zh), fillExZh(words[i].ex);
    if (e.target.closest('[data-prev]')) return (i = Math.max(0, i - 1)), draw();
    if (e.target.closest('[data-next]')) return i < words.length - 1 ? ((i += 1), draw()) : quiz();
    const j = e.target.closest('[data-jump]');
    if (j) return (i = +j.dataset.jump), draw(), (main().scrollTop = 0);
    if (e.target.closest('[data-quiz]')) quiz();
  };
}
// 例句的中文：內建的翻譯（自己整理）；沒有的才用機器翻譯
const exZh = new Map(Object.entries(EX_ZH));
async function fillExZh(ex) {
  const el = $('#exzh');
  if (!el) return;
  if (exZh.has(ex)) return (el.textContent = exZh.get(ex));
  if (WEB) return;
  try {
    const z = await api.translateText(ex);
    if (z) exZh.set(ex, z);
    if ($('#exzh') === el) el.textContent = z || '';
  } catch {}
}
function wordQuestions(words) {
  const types = ['pick', 'hear', 'spell'];
  const norm = (t) => t.toLowerCase();
  return words.map((w, k) => {
    // 干擾選項：英文、中文、圖都不能跟答案一樣，彼此也不重複，免得有兩個答案都對
    const pool = shuffle(ALL_WORDS.filter((x) => norm(x.en) !== norm(w.en) && x.zh !== w.zh && (x.pic === '字' || x.pic !== w.pic)));
    const pick3 = (list) => {
      const out = [];
      for (const x of list) if (out.length < 3 && !out.some((o) => norm(o.en) === norm(x.en) || o.zh === x.zh || (o.pic !== '字' && o.pic === x.pic))) out.push(x);
      return out;
    };
    let others = pick3(pool.filter((x) => x.cat === w.cat));
    if (others.length < 3) others = pick3([...others, ...pool.filter((x) => x.level === w.level), ...pool]);
    let type = types[k % 3];
    if (w.level === 'adv' && k % 3 === 2) type = 'type'; // 進階：聽寫
    if (type === 'spell' && (w.en.length > 9 || /[^a-zA-Z]/.test(w.en))) type = 'pick';
    const card = (x) => (x.pic === '字' ? `<span class="cz big">${esc(x.zh)}</span>` : `<span class="pic">${P(x.pic, x.zh)}</span><span class="cz">${esc(x.zh)}</span>`);
    if (type === 'pick') return { type: 'show', key: wid(w), show: w.pic === '字' ? `<div class="pic">${P(w.pic, w.zh)}</div>` : `<div class="pic">${P(w.pic, w.zh)}</div><div class="zh">${esc(w.zh)}</div>`, prompt: '這個的英文是哪一個？', answer: w.en, say: w.en, choices: shuffle([w, ...others]).map((x) => ({ v: x.en, label: x.en })) };
    if (type === 'hear') return { type: 'hear', key: wid(w), say: w.en, prompt: '聽聽看，是哪一個意思？', answer: w.en, choices: shuffle([w, ...others]).map((x) => ({ v: x.en, label: card(x), html: true })) };
    if (type === 'type') return { type: 'type', key: wid(w), word: w, say: w.en };
    return { type: 'spell', key: wid(w), word: w, say: w.en };
  });
}

// ---------- 小測驗（字母、發音、單字共用） ----------
function startQuiz(qs, kind, back) {
  if (!qs.length) return toast('沒有可以考的題目');
  state.quiz = { qs, kind, back, i: 0, ok: 0, wrong: [] };
  drawQuiz();
}
function drawQuiz() {
  const z = state.quiz;
  if (!z) return;
  if (z.i >= z.qs.length) return drawResult();
  const q = z.qs[z.i];
  const top = `<div class="q-top"><button class="btn ghost sm" data-quit>✕ 結束</button><div class="bar"><i style="width:${(z.i / z.qs.length) * 100}%"></i></div><b>${z.i + 1}／${z.qs.length}</b></div>`;
  if (q.type === 'type') {
    main().innerHTML = `<div class="quiz">${top}<div class="card q-ask"><button class="say" style="width:96px;height:96px;font-size:42px" data-hint aria-label="再聽一次">🔊</button>
      <div class="zh" style="margin-top:10px">${esc(q.word.zh)}</div><p class="prompt">聽寫：把聽到的英文打出來</p>
      <p><input id="dict" class="dict en" autocomplete="off" spellcheck="false" aria-label="打出聽到的英文" /></p>
      <p><button class="btn" data-check>確定</button></p><div class="feedback" id="fb"></div></div></div>`;
    setTimeout(() => speak(q.say), 250);
    $('#dict').focus();
    // 注意：不要讓 onkeydown 回傳 false，不然打不了字
    $('#dict').onkeydown = (e) => {
      if (e.key === 'Enter') checkDict();
    };
    main().onclick = onQuizClick;
    return;
  }
  if (q.type === 'spell') {
    const letters = shuffle(q.word.en.toLowerCase().split(''));
    q.typed = [];
    main().innerHTML = `<div class="quiz">${top}<div class="card q-ask">${q.word.pic === '字' ? `<div class="pic">${P(q.word.pic, q.word.zh)}</div>` : `<div class="pic">${P(q.word.pic, q.word.zh)}</div><div class="zh">${esc(q.word.zh)}</div>`}<p class="prompt">把字母照順序點出來，拼出這個字</p>
      <div class="spell-slots">${q.word.en.split('').map(() => '<span class="slot"></span>').join('')}</div>
      <div class="tiles">${letters.map((c, k) => `<button class="tile en" data-tile="${k}" data-c="${c}">${c}</button>`).join('')}</div>
      <p><button class="btn ghost sm" data-hint>🔊 聽發音</button> <button class="btn ghost sm" data-undo>↩ 退一格</button></p>
      <div class="feedback" id="fb"></div></div></div>`;
  } else {
    main().innerHTML = `<div class="quiz">${top}<div class="card q-ask">${q.show || `<button class="say" style="width:96px;height:96px;font-size:42px" data-hint aria-label="再聽一次">🔊</button>`}<p class="prompt">${esc(q.prompt)}</p>
      <div class="choices">${q.choices.map((c) => `<button class="choice ${q.html ? '' : 'en'}" data-v="${esc(c.v)}">${c.html ? c.label : esc(c.label)}</button>`).join('')}</div>
      <div class="feedback" id="fb"></div></div></div>`;
    if (q.type === 'hear') setTimeout(() => speak(q.say), 250);
  }
  main().onclick = onQuizClick;
}
function onQuizClick(e) {
  const z = state.quiz;
  const q = z?.qs[z.i];
  if (!q) return;
  if (e.target.closest('[data-quit]')) return z.back();
  if (e.target.closest('[data-hint]')) return speak(q.say);
  if (q.done) return;
  if (q.type === 'type') return e.target.closest('[data-check]') && checkDict();
  if (q.type === 'spell') {
    if (e.target.closest('[data-undo]')) {
      const k = q.typed.pop();
      if (k != null) $(`[data-tile="${k}"]`).disabled = false;
      return fillSlots(q);
    }
    const t = e.target.closest('[data-tile]');
    if (!t) return;
    q.typed.push(t.dataset.tile);
    t.disabled = true;
    fillSlots(q);
    if (q.typed.length === q.word.en.length) {
      const got = q.typed.map((k) => $(`[data-tile="${k}"]`).dataset.c).join('');
      finish(q, got === q.word.en.toLowerCase(), q.word.en);
    }
    return;
  }
  const c = e.target.closest('[data-v]');
  if (!c) return;
  const ok = c.dataset.v === q.answer;
  c.classList.add(ok ? 'ok' : 'no');
  if (!ok) $$('[data-v]').find((b) => b.dataset.v === q.answer)?.classList.add('ok');
  finish(q, ok, q.answer);
}
function checkDict() {
  const z = state.quiz;
  const q = z?.qs[z.i];
  if (!q || q.done || q.type !== 'type') return;
  const norm = (t) => t.toLowerCase().replace(/[^a-z']/g, '');
  const v = $('#dict').value;
  if (!v.trim()) return;
  $('#dict').disabled = true;
  finish(q, norm(v) === norm(q.word.en), q.word.en);
}
function fillSlots(q) {
  const slots = $$('.slot');
  slots.forEach((s, k) => {
    const id = q.typed[k];
    s.textContent = id != null ? $(`[data-tile="${id}"]`).dataset.c : '';
    s.classList.toggle('filled', id != null);
  });
}
function finish(q, ok, right) {
  const z = state.quiz;
  q.done = true;
  if (ok) z.ok++;
  else z.wrong.push(right);
  answer(z.kind, q.key, ok);
  const fb = $('#fb');
  fb.className = `feedback ${ok ? 'ok' : 'no'}`;
  fb.innerHTML = ok ? `答對了！⭐ <span class="en">${esc(right)}</span>` : `正確答案是 <span class="en">${esc(right)}</span>，下次加油！`;
  speak(q.say).then(() => setTimeout(() => {
    if (state.quiz === z && z.qs[z.i] === q) {
      z.i++;
      drawQuiz();
    }
  }, ok ? 350 : 900));
}
function drawResult() {
  const z = state.quiz;
  if (dailyTask && ((dailyTask === 'phonics' && z.kind === 'phonics') || (['words', 'review'].includes(dailyTask) && z.kind === 'words'))) markDone(dailyTask), (dailyTask = null);
  const pct = z.ok / z.qs.length;
  const stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
  main().innerHTML = `<div class="quiz"><div class="card result"><div class="big">${'⭐'.repeat(stars) || '💪'}</div>
    <h2>${stars === 3 ? '太厲害了！' : stars === 2 ? '很棒喔！' : '再練習一次會更好！'}</h2>
    <p class="muted" style="font-size:18px">答對 ${z.ok} 題，共 ${z.qs.length} 題</p>
    ${z.wrong.length ? `<p>要再練習：<span class="en">${z.wrong.map(esc).join('、')}</span></p>` : ''}
    <p style="display:flex;gap:10px;justify-content:center"><button class="btn sun" data-again>再做一次</button><button class="btn ghost" data-quit>回去</button></p></div></div>`;
  main().onclick = (e) => {
    if (e.target.closest('[data-quit]')) return z.back();
    if (e.target.closest('[data-again]')) {
      z.qs.forEach((q) => delete q.done);
      Object.assign(z, { i: 0, ok: 0, wrong: [], qs: shuffle(z.qs) });
      drawQuiz();
    }
  };
}

// ---------- 對話 ----------
function renderTalk() {
  const d = DIALOGS.find((x) => x.id === state.sub);
  if (!d) {
    const g = state.talkGroup || 'all';
    const card = (x) => `<button class="cat" data-d="${x.id}"><span class="ci">${x.icon}</span><b>${esc(x.title)}</b><span class="muted en" style="font-size:13px">${esc(x.key)}</span>${state.progress.dialogs[x.id] ? '<span class="muted" style="font-size:12px">✓ 練習過</span>' : ''}</button>`;
    const groups = DIALOG_GROUPS.filter((x) => g === 'all' || x.id === g);
    main().innerHTML = `<div class="page-h"><h1>對話</h1><p>生活中常用的英文句子。先聽，再一句一句跟著說。共 ${DIALOGS.length} 課。</p></div>
      <div class="seg" style="margin-bottom:18px;flex-wrap:wrap">${[{ id: 'all', name: '全部', icon: '📋' }, ...DIALOG_GROUPS].map((x) => `<button data-tg="${x.id}" aria-pressed="${g === x.id}">${x.icon} ${esc(x.name)}</button>`).join('')}</div>
      ${groups.map((gr) => `<h2 class="sec-h">${gr.icon} ${esc(gr.name)}</h2><div class="talk-grid">${DIALOGS.filter((x) => x.group === gr.id).map(card).join('')}</div>`).join('')}`;
    main().onclick = (e) => {
      const t = e.target.closest('[data-tg]');
      if (t) return (state.talkGroup = t.dataset.tg), renderTalk();
      const b = e.target.closest('[data-d]');
      if (b) go('talk', { sub: b.dataset.d });
    };
    return;
  }
  const showZh = state.settings.showZh !== false;
  main().innerHTML = `
    <div class="page-h"><button class="btn ghost sm" data-back>← 所有對話</button><h1>${d.icon} ${esc(d.title)}</h1><span class="spacer"></span>
      <button class="btn ghost" data-play>▶ 全部播放</button><button class="btn sun" data-shadow>🗣️ 跟著說</button>
      <button class="btn ghost" data-role>🙋 我來當 B</button></div>
    <div class="key">${esc(d.key)}<small>今天的重點句型</small></div>
    <div class="chat">${d.lines.map(([who, en, zh], k) => `<div class="bubble ${who}" data-k="${k}"><span class="avatar">${genderOf(d.id, who) === 'f' ? '👧' : '👦'}</span>
      <button class="btxt" data-line="${k}"><div class="en">${esc(en)}</div><div class="zh ${showZh ? '' : 'hidden'}">${esc(zh)}</div></button></div>`).join('')}</div>
    <p class="muted" id="talk-tip" style="margin-top:14px">點一句可以聽那一句。「跟著說」每句唸完會停一下，讓你跟著唸；「我來當 B」會跳過 B 的句子，換你說。</p>`;
  seen('dialogs', d.id);
  let run = 0;
  const playAll = async (mode) => {
    const my = ++run;
    if (dailyTask === 'talk' && state.settings.daily?.dialog === d.id) markDone('talk'), (dailyTask = null);
    for (const [k, [who, en]] of d.lines.entries()) {
      if (my !== run) return;
      $$('.bubble').forEach((b) => b.classList.toggle('now', +b.dataset.k === k));
      $$('.bubble').forEach((b) => b.classList.toggle('yours', mode === 'role' && b.classList.contains('B')));
      if (mode === 'role' && who === 'B') {
        $('#talk-tip').textContent = `換你說：${en}`;
        await new Promise((r) => setTimeout(r, 1800 + en.length * 120));
        continue;
      }
      await speak(en, { gender: genderOf(d.id, who) });
      if (mode === 'shadow') await new Promise((r) => setTimeout(r, 1200 + en.length * 110));
    }
    if (my === run) {
      $$('.bubble').forEach((b) => b.classList.remove('now'));
      $('#talk-tip').textContent = '說得很好！可以再練一次，或換下一課。';
    }
  };
  main().onclick = (e) => {
    if (e.target.closest('[data-back]')) return (run++, go('talk'));
    const l = e.target.closest('[data-line]');
    if (l) {
      run++;
      const [who, en] = d.lines[+l.dataset.line];
      return speak(en, { gender: genderOf(d.id, who) });
    }
    if (e.target.closest('[data-play]')) return playAll('play');
    if (e.target.closest('[data-shadow]')) return playAll('shadow');
    if (e.target.closest('[data-role]')) return playAll('role');
  };
}

// ---------- 聽故事（兒童 Podcast＋逐字稿＋中文翻譯） ----------
const L = { feeds: null, group: 'story', feed: null, data: {}, playing: null, tr: null, zh: new Map() };
async function renderListen() {
  if (!L.feeds) {
    main().innerHTML = '<p class="muted">讀取節目中…</p>';
    try {
      L.feeds = await api.podcastFeeds();
    } catch {
      L.feeds = [];
    }
  }
  const feeds = L.feeds.filter((f) => f.group === L.group);
  if (!feeds.find((f) => f.id === L.feed)) L.feed = feeds[0]?.id;
  const f = feeds.find((x) => x.id === L.feed);
  const d = f && L.data[f.id];
  const oldAu = $('#kid-audio');
  main().innerHTML = `
    <div class="page-h"><h1>聽故事</h1><p>母語人士唸的英文故事、兒歌和節目。點「看文字」可以看英文和中文。</p></div>
    <div class="pod-top"><div class="seg"><button data-g="story" aria-pressed="${L.group === 'story'}">英文故事</button><button data-g="song" aria-pressed="${L.group === 'song'}">🎵 英文兒歌</button><button data-g="learn" aria-pressed="${L.group === 'learn'}">兒童英語節目</button></div>
      <select class="pick" id="feed">${feeds.map((x) => `<option value="${x.id}" ${x.id === L.feed ? 'selected' : ''}>${esc(x.name)}（${esc(x.level)}）</option>`).join('')}</select></div>
    ${L.playing ? `<div class="player"><b class="en">${esc(L.playing.title)}</b><audio id="kid-audio" controls preload="auto" data-key="${esc(L.playing.audio)}" src="${esc(L.local?.[L.playing.audio] || L.playing.audio)}"></audio>
      <label>速度 <select class="pick" id="rate">${[0.75, 0.9, 1].map((r) => `<option ${r === (L.rate || 1) ? 'selected' : ''} value="${r}">${r}×</option>`).join('')}</select></label></div>` : ''}
    ${!f ? '<p class="muted">沒有節目。</p>' : d?.error ? `<p class="notice">${esc(d.error)}</p>` : !d ? '<p class="muted">讀取節目中…（第一次要等一下）</p>' : d.episodes.slice(0, 40).map((ep, i) => `
      <div class="ep ${L.playing?.audio === ep.audio ? 'on' : ''}"><button class="say" data-ep="${i}" aria-label="播放">▶</button>
        <div style="flex:1"><h3>${esc(ep.title)}</h3><div class="t-zh" data-zh="${esc(ep.title)}">${esc(L.zh.get(ep.title) || '')}</div>${ep.desc ? `<p>${esc(ep.desc.slice(0, 180))}</p>` : ''}</div>
        <button class="btn ghost sm" data-tr="${i}">📄 看文字</button></div>
      ${L.tr?.audio === ep.audio ? trHtml(L.tr) : ''}`).join('')}`;
  const nu = $('#kid-audio');
  if (oldAu && nu && oldAu.dataset.key === nu.dataset.key) nu.replaceWith(oldAu);
  const au = $('#kid-audio');
  if (au) au.playbackRate = L.rate || 1;
  bindAudio();
  syncTranscript(true);
  $('#feed') && ($('#feed').onchange = (e) => ((L.feed = e.target.value), (L.tr = null), renderListen()));
  $('#rate') && ($('#rate').onchange = (e) => ((L.rate = +e.target.value), ($('#kid-audio').playbackRate = L.rate)));
  main().onclick = onListenClick;
  if (f && !d) {
    try {
      L.data[f.id] = await api.getPodcast(f.url);
    } catch (e) {
      L.data[f.id] = { error: `讀不到這個節目：${String(e?.message || e).slice(0, 120)}` };
    }
    if (state.page === 'listen') renderListen();
  } else if (d?.episodes) {
    fillTitleZh(d.episodes.slice(0, 40).map((e) => e.title));
    if (!d._local) {
      d._local = true;
      try {
        const info = await api.podcastCacheInfo(d.episodes.map((e) => e.audio));
        L.local ||= {};
        for (const [a, v] of Object.entries(info || {})) if (v.local) L.local[a] = v.local;
      } catch {}
    }
  }
}
const ls = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {}
  },
  del: (k) => {
    try {
      localStorage.removeItem(k);
    } catch {}
  },
};
L.trSize = +ls.get('kid-tr-size') || 20;
L.trMode = ls.get('kid-tr-mode') || 'both';
function trHtml(t) {
  if (t.loading) return '<div class="tr" id="tr-box"><p class="muted">讀取英文文字並翻譯成中文…</p></div>';
  if (t.gen) return `<div class="tr" id="tr-box"><p><b>🎙️ 這一集網路上沒有英文文字，正在用語音辨識聽出來，再翻成中文。</b></p><p class="muted" id="tr-gen-msg">${esc(t.msg || '')}</p><p class="muted" style="font-size:12px">完成後會存起來，下次直接看。可以先去做別的事，回來再按「看文字」。</p></div>`;
  if (t.error) return `<div class="tr" id="tr-box"><p class="muted">${esc(t.error)}</p>${t.canGen ? '<p><button class="btn sm" data-trgen>🎙️ 再試一次語音辨識</button></p>' : ''}</div>`;
  const live = L.playing?.audio === t.audio;
  const mode = L.trMode;
  return `<div class="tr ${L.trBig ? 'big' : ''}" id="tr-box" style="--tr-size:${L.trSize}px">
    <div class="tr-tools">
      ${live ? `<button class="btn sm" data-trp="toggle" aria-label="播放或暫停">⏯ 播放／暫停</button><button class="btn ghost sm" data-trp="back">⏪ 倒退 5 秒</button>` : `<button class="btn sm" data-trplay>▶ 播放這一集，文字會跟著走</button>`}
      <span class="spacer"></span>
      <span class="seg sm">${[['both', '中英'], ['en', '只看英文'], ['zh', '只看中文']].map(([k, n]) => `<button data-trmode="${k}" aria-pressed="${mode === k}">${n}</button>`).join('')}</span>
      <button class="btn ghost sm" data-trsize="-1" aria-label="字變小">A−</button><button class="btn ghost sm" data-trsize="1" aria-label="字變大">A＋</button>
      <button class="btn ghost sm" data-trbig>${L.trBig ? '↙ 縮小' : '⛶ 放大'}</button>
      ${live ? `<button class="btn ghost sm" data-trnow>📍 回到正在唸的</button><button class="btn ${L.trAlign ? '' : 'ghost'} sm" data-tralign title="反白跟聲音對不上時：打開後，聽到哪一句開始唸，就點那一句">${L.trAlign ? '🎯 對齊中（點正在唸的句子）' : '🎯 對齊'}</button>` : ''}
    </div>
    ${live ? '<button class="tr-now-fab hidden" data-trnow>📍 回到正在唸的句子</button>' : ''}
    <div class="tr-lines">${t.lines
      .map((l, i) => `<div class="tr-line" data-tl="${i}"><button class="tr-go" data-tlgo="${i}" title="從這一句開始聽" aria-label="從這一句開始聽">▶</button>${mode !== 'zh' ? `<div class="tr-en en">${wordsOf(l.en).map((w, k) => `<span class="tw${w.speak ? '' : ' spk'}" data-w="${k}">${esc(w.t)}</span>`).join(' ')}</div>` : ''}${mode !== 'en' ? `<div class="tr-zh">${esc(l.zh || (mode === 'zh' ? '（還沒翻譯）' : ''))}</div>` : ''}</div>`)
      .join('')}</div>
    <p class="muted tr-note" id="tr-status">${live ? alignStatus(t) : ''}按空白鍵可以播放／暫停。${t.source === 'asr' ? '英文是語音辨識聽出來的，可能有少數錯字；' : '英文來自節目網站，'}中文是機器翻譯，僅供參考。</p></div>`;
}
function renderTranscript() {
  const box = $('#tr-box');
  if (!box || !L.tr) return renderListen();
  box.outerHTML = trHtml(L.tr);
  syncTranscript(true);
}
function alignStatus(t) {
  timingOf(t);
  const how = t._align === 'asr' ? '語音辨識直接對好每個字的時間' : t._align === 'audio' ? '已依聲音裡的停頓對好時間' : t._align === 'busy' ? '正在分析聲音對時間…（先用估計的）' : '依句子長短估計（可能差幾秒）';
  const n = Object.keys(anchorsOf(t)).length;
  return `播放時一個字一個字反白（${how}${n ? `，另有 ${n} 個手動對齊點 <a href="#" data-tralign-clear>清除</a>` : ''}）。對不上時按「對齊」，再點正在唸的句子。`;
}
const anchorKey = (t) => 'kid-anchor:' + t.audio;
function anchorsOf(t) {
  try {
    return JSON.parse(ls.get(anchorKey(t)) || '{}');
  } catch {
    return {};
  }
}
function timingOf(t) {
  if (t._timing === undefined) {
    try {
      t._timing = JSON.parse(ls.get(timingKey(t.audio)) || 'null');
    } catch {
      t._timing = null;
    }
    if (t._timing && t._timing.lines?.length !== t.lines.length) t._timing = null;
    if (t._timing) t._align = 'asr';
  }
  return t._timing;
}
function timesOf(t, dur) {
  const tm = timingOf(t);
  if (tm) {
    t._auto = tm.lines.map((ws) => ws[0] ?? 0);
    t._end = tm.end || dur;
    return applyAnchors(t._auto, t._end, anchorsOf(t));
  }
  if (!t._auto || t._autoDur !== dur) {
    let cached = null;
    try {
      cached = JSON.parse(ls.get('kid-pauses:' + t.audio) || 'null');
    } catch {}
    const w = t.lines.map((l) => lineWeight(l.en));
    if (cached?.p && Math.abs(cached.dur - dur) < 2) {
      const r = alignLines(w, cached.p.map(([s, e]) => ({ s, e, t: (s + e) / 2, d: e - s })), dur);
      Object.assign(t, { _auto: r.starts, _end: r.end, _align: 'audio' });
    } else {
      const r = alignLines(w, [], dur);
      Object.assign(t, { _auto: r.starts, _end: dur * 0.98, _align: t._align === 'busy' ? 'busy' : 'guess' });
      analyzeAudio(t);
    }
    t._autoDur = dur;
  }
  return applyAnchors(t._auto, t._end, anchorsOf(t));
}
// 下載音檔、找出說話中間的停頓，把每一句的開頭對上去（結果記下來）
async function analyzeAudio(t) {
  if (t._align === 'busy' || t._analyzed) return;
  t._align = 'busy';
  t._analyzed = true;
  try {
    const url = L.local?.[t.audio] || ((L.local ||= {})[t.audio] = await api.podcastAudio(t.audio));
    const buf = await (await fetch(url)).arrayBuffer();
    const audio = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(buf);
    const pauses = findPauses(envelope(audio.getChannelData(0), audio.sampleRate));
    ls.set('kid-pauses:' + t.audio, JSON.stringify({ dur: audio.duration, p: pauses.map((p) => [+p.s.toFixed(2), +p.e.toFixed(2)]) }));
    t._autoDur = null;
    t._align = 'audio';
  } catch (e) {
    console.warn('analyze audio', e);
    t._align = 'guess';
  }
  if (L.tr === t) {
    const st = $('#tr-status');
    if (st) st.innerHTML = alignStatus(t) + '按空白鍵可以播放／暫停。英文來自節目網站，中文是機器翻譯，僅供參考。';
    syncTranscript(true);
  }
}
function syncTranscript(force) {
  const au = $('#kid-audio');
  const box = $('#tr-box');
  const t = L.tr;
  if (!au || !box || !t?.lines?.length || L.playing?.audio !== t.audio || !isFinite(au.duration) || !au.duration) return;
  const times = timesOf(t, au.duration);
  const now = au.currentTime;
  let i = 0;
  while (i + 1 < times.length && times[i + 1] <= now) i++;
  const end = i + 1 < times.length ? times[i + 1] : t._end;
  const tm = timingOf(t);
  const shift = tm ? times[i] - t._auto[i] : 0; // 有手動對齊點時整句一起移動
  const wt = tm ? tm.lines[i].map((x) => x + shift) : wordTimes(t.lines[i].en, times[i], Math.max(times[i] + 0.5, end - 0.25));
  let k = 0;
  while (k + 1 < wt.length && wt[k + 1] <= now) k++;
  if (now < times[0]) k = -1;
  const lineChanged = i !== t._cur;
  if (!force && !lineChanged && k === t._curW) return;
  t._cur = i;
  t._curW = k;
  const el = box.querySelector(`[data-tl="${i}"]`);
  if (lineChanged || force) {
    box.querySelectorAll('.tr-line.now').forEach((x) => x.classList.remove('now'));
    el?.classList.add('now');
  }
  box.querySelectorAll('.tw.on').forEach((x) => x.classList.remove('on'));
  if (k >= 0) el?.querySelector(`.tw[data-w="${k}"]`)?.classList.add('on');
  const list = box.querySelector('.tr-lines');
  if (el && list && (lineChanged || force) && !L.trHold) list.scrollTo({ top: el.offsetTop - list.offsetTop - list.clientHeight / 3, behavior: force ? 'auto' : 'smooth' });
  updateNowFab();
}
function updateNowFab() {
  const box = $('#tr-box');
  const fab = box?.querySelector('.tr-now-fab');
  const list = box?.querySelector('.tr-lines');
  const el = box?.querySelector('.tr-line.now');
  if (!fab || !list) return;
  let away = false;
  if (el) {
    const a = el.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    away = a.bottom < Math.max(b.top, 0) || a.top > Math.min(b.bottom, innerHeight);
  }
  fab.classList.toggle('hidden', !away);
}
function jumpToNow() {
  clearTimeout(L.trHoldT);
  L.trHold = false;
  syncTranscript(true);
  $('#tr-box .tr-line.now')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  updateNowFab();
}
// 小朋友自己捲動文字時，先不要自動捲回去（8 秒後恢復）
document.addEventListener(
  'wheel',
  (e) => {
    if (!e.target.closest?.('.tr-lines')) return;
    L.trHold = true;
    clearTimeout(L.trHoldT);
    L.trHoldT = setTimeout(() => (L.trHold = false), 8000);
  },
  { passive: true },
);
document.addEventListener('scroll', () => updateNowFab(), true);
function bindAudio() {
  const au = $('#kid-audio');
  if (!au || au._bound) return;
  au._bound = true;
  au.addEventListener('timeupdate', () => syncTranscript(false));
  au.addEventListener('loadedmetadata', () => syncTranscript(true));
  au.addEventListener('seeked', () => syncTranscript(true));
  // timeupdate 一秒只有幾次，播放時用畫面更新讓反白更順
  const loop = () => {
    if (!au.isConnected) return;
    if (!au.paused) syncTranscript(false);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
// 空白鍵：播放／暫停（打字的時候不算）
document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' && e.key !== ' ') return;
  if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
  if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
  if (state.page !== 'listen') return;
  const au = $('#kid-audio');
  if (!au) return;
  e.preventDefault();
  if (au.paused) au.play().catch(() => {});
  else au.pause();
});
// Esc 關掉放大
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && L.trBig && state.page === 'listen') (L.trBig = false), renderTranscript();
});
// ---------- 沒有英文文字的集數：離線語音辨識把聽到的英文寫出來，再翻成中文 ----------
async function ensureAsr(say) {
  let st = await api.asrStatus();
  if (!st.pkg || !st.model) {
    say('第一次使用：正在下載語音辨識（約 50MB，只要一次，請等 1～3 分鐘）…');
    st = await api.asrPrepare();
  }
}
async function asrWords(audio, say, stopped = () => false) {
  await ensureAsr(say);
  say('讀取這一集的聲音…');
  const url = L.local?.[audio] || ((L.local ||= {})[audio] = await api.podcastAudio(audio));
  const buf = await (await fetch(url)).arrayBuffer();
  const dec = await new OfflineAudioContext(1, 1, 16000).decodeAudioData(buf);
  const f = dec.getChannelData(0);
  const sid = await api.asrBegin(dec.sampleRate);
  const step = dec.sampleRate * 15;
  for (let i = 0; i < f.length; i += step) {
    if (stopped()) throw new Error('已停止');
    say(`語音辨識中… ${Math.round((i / f.length) * 100)}%（大約要這一集長度的 1/5 時間）`);
    const part = f.subarray(i, i + step);
    const pcm = new Int16Array(part.length);
    for (let k = 0; k < part.length; k++) pcm[k] = Math.max(-32768, Math.min(32767, part[k] * 32767));
    const bytes = new Uint8Array(pcm.buffer);
    let bin = '';
    for (let k = 0; k < bytes.length; k += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(k, k + 0x8000));
    await api.asrFeed(sid, btoa(bin));
  }
  return { words: await api.asrEnd(sid), duration: dec.duration };
}
// 辨識出來的字 → 依停頓分成一句一句，同時記下每個字的時間
function wordsToLines(words) {
  const lines = [];
  const times = [];
  let cur = [];
  const flush = () => {
    if (!cur.length) return;
    let t = cur.map((w) => w.w).join(' ').replace(/\bi\b/g, 'I').replace(/\bi'(m|ll|ve|d)\b/g, "I'$1");
    t = t[0].toUpperCase() + t.slice(1) + '.';
    lines.push(t);
    times.push(cur.map((w) => +w.s.toFixed(2)));
    cur = [];
  };
  words.forEach((w, i) => {
    const gap = i ? w.s - words[i - 1].e : 0;
    if (cur.length && (gap > 0.7 || (cur.length >= 18 && gap > 0.25) || cur.length >= 30)) flush();
    cur.push(w);
  });
  flush();
  return { lines, times };
}
const timingKey = (audio) => 'kid-timing:' + audio;
async function generateTranscript(ep, say, stopped) {
  const { words, duration } = await asrWords(ep.audio, say, stopped);
  if (words.length < 20) throw new Error('這一集聽不出英文（可能是音樂或其他語言）');
  const { lines, times } = wordsToLines(words);
  say('翻譯成中文…');
  const res = await api.saveTranscript(ep.audio, lines, ep.link || '');
  ls.set(timingKey(ep.audio), JSON.stringify({ lines: times, end: words.at(-1).e || duration }));
  ls.del(anchorKey({ audio: ep.audio }));
  return res;
}
async function genForEpisode(ep) {
  const t = (L.tr = { audio: ep.audio, gen: true, msg: '準備語音辨識…' });
  renderTranscript();
  const say = (m) => {
    t.msg = m;
    const el = $('#tr-gen-msg');
    if (el && L.tr === t) el.textContent = m;
  };
  try {
    const res = await generateTranscript(ep, say, () => L.tr !== t);
    if (L.tr === t) L.tr = { audio: ep.audio, lines: res.lines, source: 'asr' };
  } catch (e) {
    if (L.tr === t) L.tr = { audio: ep.audio, error: `語音辨識沒有成功：${String(e?.message || e).slice(0, 120)}`, canGen: true };
  }
  if (state.page === 'listen' && $('#tr-box')) renderTranscript();
}
async function playEpisode(ep, at) {
  L.playing = ep;
  await renderListen();
  const au = $('#kid-audio');
  if (!au) return;
  if (at != null) {
    const go = () => {
      if (L.tr?.lines && isFinite(au.duration)) au.currentTime = timesOf(L.tr, au.duration)[at] || 0;
    };
    if (isFinite(au.duration) && au.duration) go();
    else au.addEventListener('loadedmetadata', go, { once: true });
  }
  au.play().catch(() => {});
}
function onTrClick(e) {
  const box = e.target.closest('#tr-box');
  if (!box || !L.tr) return false;
  const au = $('#kid-audio');
  const live = L.playing?.audio === L.tr.audio;
  const ep = () => L.data[L.feed]?.episodes?.find((x) => x.audio === L.tr.audio);
  const trp = e.target.closest('[data-trp]');
  if (trp && au) {
    if (trp.dataset.trp === 'toggle') au.paused ? au.play().catch(() => {}) : au.pause();
    else au.currentTime = Math.max(0, au.currentTime - 5);
    return true;
  }
  if (e.target.closest('[data-trplay]')) return ep() && playEpisode(ep()), true;
  if (e.target.closest('[data-trgen]')) return ep() && genForEpisode(ep()), true;
  const m = e.target.closest('[data-trmode]');
  if (m) return (L.trMode = m.dataset.trmode), ls.set('kid-tr-mode', L.trMode), renderTranscript(), true;
  const sz = e.target.closest('[data-trsize]');
  if (sz) {
    L.trSize = Math.min(40, Math.max(14, L.trSize + 2 * +sz.dataset.trsize));
    ls.set('kid-tr-size', L.trSize);
    box.style.setProperty('--tr-size', L.trSize + 'px');
    return true;
  }
  if (e.target.closest('[data-trbig]')) return (L.trBig = !L.trBig), renderTranscript(), true;
  if (e.target.closest('[data-trnow]')) return jumpToNow(), true;
  if (e.target.closest('[data-tralign]')) return (L.trAlign = !L.trAlign), renderTranscript(), true;
  if (e.target.closest('[data-tralign-clear]')) return e.preventDefault(), ls.del(anchorKey(L.tr)), renderTranscript(), true;
  const go = e.target.closest('[data-tlgo]');
  if (go) {
    const i = +go.dataset.tlgo;
    if (live && au && isFinite(au.duration)) (au.currentTime = timesOf(L.tr, au.duration)[i] || 0), au.play().catch(() => {});
    else if (ep()) playEpisode(ep(), i);
    return true;
  }
  const line = L.trAlign && live && au && e.target.closest('.tr-line');
  if (line) {
    const a = anchorsOf(L.tr);
    a[+line.dataset.tl] = Math.max(0, au.currentTime - 0.4); // 聽到再點，大約慢 0.4 秒
    ls.set(anchorKey(L.tr), JSON.stringify(a));
    line.classList.add('flash');
    setTimeout(() => line.classList.remove('flash'), 400);
    const st = $('#tr-status');
    if (st) st.innerHTML = alignStatus(L.tr) + '按空白鍵可以播放／暫停。英文來自節目網站，中文是機器翻譯，僅供參考。';
    syncTranscript(true);
    return true;
  }
  return true; // 點在文字框裡的其他地方：不做事
}
async function fillTitleZh(titles) {
  const todo = titles.filter((t) => !L.zh.has(t));
  if (!todo.length) return;
  try {
    const res = await api.translateMany(todo);
    for (const t of todo) if (res?.[t]) L.zh.set(t, res[t]);
    $$('[data-zh]').forEach((el) => (el.textContent = L.zh.get(el.dataset.zh) || ''));
  } catch {}
}
async function onListenClick(e) {
  if (onTrClick(e)) return;
  const g = e.target.closest('[data-g]');
  if (g) return (L.group = g.dataset.g), (L.tr = null), renderListen();
  const f = L.feeds.find((x) => x.id === L.feed);
  const eps = L.data[f?.id]?.episodes || [];
  const p = e.target.closest('[data-ep]');
  if (p) {
    return playEpisode(eps[+p.dataset.ep]);
  }
  const t = e.target.closest('[data-tr]');
  if (t) {
    const ep = eps[+t.dataset.tr];
    if (L.tr?.audio === ep.audio) return (L.tr = null), renderListen();
    L.tr = { audio: ep.audio, loading: true };
    renderListen();
    try {
      const res = await api.getTranscript(ep.link || '', false, { link: ep.link || '', audio: ep.audio, title: ep.title, date: ep.date, pages: ep.pages || [], feed: f.url });
      if (L.tr?.audio === ep.audio) L.tr = { audio: ep.audio, lines: res.lines, source: res.source };
    } catch (err) {
      // 網路上找不到這一集的英文文字 → 直接用語音辨識聽出來
      if (L.tr?.audio === ep.audio) return genForEpisode(ep);
    }
    if (state.page === 'listen') renderListen();
  }
}

// ---------- 測驗（所有小測驗集中在這裡） ----------
function renderQuizHub() {
  const rev = reviewWords();
  const opt = (lv) => CATEGORIES.filter((c) => c.level === lv).map((c) => `<option value="${c.id}">${c.icon} ${esc(c.name)}（${c.words.length}）</option>`).join('');
  main().innerHTML = `
    <div class="page-h"><h1>測驗</h1><p>每次 10 題。答對得星星，答錯的字會放進「錯過的字」，之後可以再練。</p></div>
    <h2 class="sec-h">🃏 單字</h2>
    <div class="quick">
      <button data-qz="basic"><span class="qi">🌱</span><b>基礎單字 10 題</b><span class="muted">看圖選字、聽音選意思、拼字</span></button>
      <button data-qz="adv"><span class="qi">🚀</span><b>進階單字 10 題</b><span class="muted">多了聽寫：聽發音、用鍵盤打出來</span></button>
      <button data-qz="wrong" ${rev.length ? '' : 'disabled'}><span class="qi">🔁</span><b>錯過的字</b><span class="muted">${rev.length ? `目前有 ${rev.length} 個` : '目前沒有錯的字，好棒！'}</span></button>
    </div>
    <div class="card qz-cat"><b>依主題考</b><select class="pick" id="qz-cat"><optgroup label="基礎">${opt('basic')}</optgroup><optgroup label="進階">${opt('adv')}</optgroup></select><button class="btn" data-qz="cat">開始</button></div>
    <h2 class="sec-h">🔤 字母和發音</h2>
    <div class="quick">
      <button data-qz="case"><span class="qi">Aa</span><b>大小寫配對</b><span class="muted">看大寫，選出它的小寫</span></button>
      <button data-qz="hearL"><span class="qi">👂</span><b>聽聽看是哪個字母</b><span class="muted">聽字母的名字，選出來</span></button>
      <button data-qz="phonics"><span class="qi">🗣️</span><b>自然發音混合題</b><span class="muted">聽單字，選出正確的拼法</span></button>
    </div>`;
  const back = () => go('quiz');
  main().onclick = (e) => {
    const b = e.target.closest('[data-qz]');
    if (!b || b.disabled) return;
    const k = b.dataset.qz;
    const lv = (l) => ALL_WORDS.filter((w) => w.level === l);
    if (k === 'basic' || k === 'adv') return startQuiz(wordQuestions(sample(lv(k), 10)), 'words', back);
    if (k === 'wrong') return startQuiz(wordQuestions(rev.slice(0, 10)), 'words', back);
    if (k === 'cat') {
      const c = CATEGORIES.find((x) => x.id === $('#qz-cat').value);
      return c && startQuiz(wordQuestions(sample(c.words, Math.min(10, c.words.length))), 'words', back);
    }
    if (k === 'case') return startQuiz(letterQuestions('case'), 'letters', back);
    if (k === 'hearL') return startQuiz(letterQuestions('hear'), 'letters', back);
    if (k === 'phonics') {
      const rules = sample(PHONICS.filter((p) => p.level === 'basic'), 10);
      return startQuiz(rules.map((r) => sample(phonicsQuestions(r), 1)[0]), 'phonics', back);
    }
  };
}

// ---------- 深色／淺色 ----------
const darkMq = window.matchMedia?.('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = state.settings?.theme || 'light';
  document.documentElement.dataset.theme = t === 'auto' ? (darkMq?.matches ? 'dark' : 'light') : t;
  try {
    localStorage.setItem('kid-theme', t);
  } catch {}
}
// 開啟時先用上次的顏色，畫面才不會閃一下白色
try {
  const t0 = localStorage.getItem('kid-theme');
  if (t0) document.documentElement.dataset.theme = t0 === 'auto' ? (darkMq?.matches ? 'dark' : 'light') : t0;
} catch {}
darkMq?.addEventListener?.('change', () => applyTheme());

// ---------- 家長專區：獎勵設定、星星評級標準 ----------
function parentRewardHtml() {
  const have = starsLeft();
  const wk = starsWeek();
  const lv = levelOf(wk);
  const list = state.settings.rewards || [];
  const log = (state.settings.redeemed || []).slice(-5).reverse();
  return `<div class="two" style="margin-bottom:18px">
    <div class="card"><b>🎁 獎勵設定</b>
      <p class="muted" style="margin:4px 0 10px">孩子集到星星就可以跟您兌換。現在有 <b>${have}</b> 顆（總共得過 ${starsTotal()} 顆，已兌換用掉 ${+state.settings.spent || 0} 顆）。</p>
      <div class="rw-edit">${list.map((r, i) => `<div class="rw-row"><input class="pin rw-num" type="number" min="1" max="9999" value="${+r.stars || ''}" data-rs="${i}" aria-label="需要幾顆星星"><span class="rw-x">⭐ 換</span><input class="pin rw-name" value="${esc(r.name || '')}" data-rn="${i}" aria-label="獎勵內容" placeholder="例如：去公園玩">
        <button class="btn sm" data-redeem="${i}" ${have >= +r.stars && r.name ? '' : 'disabled'}>兌換</button><button class="btn ghost sm" data-rdel="${i}" aria-label="刪除">✕</button></div>`).join('')}</div>
      <p style="display:flex;gap:10px;margin:10px 0 0"><button class="btn ghost sm" data-radd>＋ 新增獎勵</button><button class="btn sm" data-rsave>儲存獎勵</button></p>
      ${log.length ? `<p class="muted" style="font-size:13px;margin:10px 0 0">最近兌換：${log.map((x) => `${esc(x.date)} ${esc(x.name)}（${x.stars} 顆）`).join('、')}</p>` : ''}
    </div>
    <div class="card"><b>⭐ 星星評級標準</b>
      <p style="margin:6px 0">這週（最近 7 天）得到 <b>${wk}</b> 顆星星：<b>${lv[1]} ${lv[2]}</b></p>
      <table class="lv-table"><tr><th>最近 7 天的星星</th><th>評級</th><th>大約代表</th></tr>
        ${LEVELS.map((l, i) => `<tr class="${l === lv ? 'on' : ''}"><td>${l[0]}${LEVELS[i + 1] ? `～${LEVELS[i + 1][0] - 1}` : ' 以上'}</td><td>${l[1]} ${l[2]}</td><td>${l[3]}</td></tr>`).join('')}</table>
      <p class="muted" style="font-size:13px;margin:8px 0 0">怎麼得到星星：單字、字母、自然發音的小測驗，每答對 1 題得 1 顆，答錯不扣。做 10 題小測驗大約 2～3 分鐘。單字卡下面的 ★★★ 是那個字的熟練度（答錯會少一顆），和可以兌換的星星是分開的。</p>
    </div></div>`;
}
async function onParentReward(e) {
  const read = () => (state.settings.rewards || []).map((r, i) => ({ stars: +($(`[data-rs="${i}"]`)?.value || r.stars) || 0, name: ($(`[data-rn="${i}"]`)?.value ?? r.name).trim() }));
  const save = async (patch, msg) => {
    state.settings = await api.saveSettings(patch);
    refreshStars();
    renderParent();
    if (msg) toast(msg);
  };
  if (e.target.closest('[data-radd]')) return save({ rewards: [...read(), { stars: 50, name: '' }] });
  const del = e.target.closest('[data-rdel]');
  if (del) return save({ rewards: read().filter((_, i) => i !== +del.dataset.rdel) }, '已刪除');
  if (e.target.closest('[data-rsave]')) return save({ rewards: read().filter((r) => r.stars > 0 && r.name) }, '已儲存獎勵');
  const rd = e.target.closest('[data-redeem]');
  if (rd) {
    const r = read()[+rd.dataset.redeem];
    if (!r?.name || starsLeft() < r.stars) return;
    if (!(await askConfirm(`用 ${r.stars} 顆星星兌換「${r.name}」？`, '兌換'))) return;
    const d = new Date();
    return save({ rewards: read(), spent: (+state.settings.spent || 0) + r.stars, redeemed: [...(state.settings.redeemed || []), { name: r.name, stars: r.stars, date: `${d.getMonth() + 1}/${d.getDate()}` }].slice(-50) }, `已兌換「${r.name}」🎉`);
  }
  return false;
}

// ---------- 家長密碼（存的是雜湊，不是密碼本身） ----------
async function pinHash(pin) {
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('english-kids:' + pin));
    return 'h:' + [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  } catch {
    return 'p:' + pin;
  }
}
async function pinOk(pin) {
  const saved = state.settings.parentPin || '';
  if (!saved) return true;
  if (saved.startsWith('p:')) return saved === 'p:' + pin;
  return saved === (await pinHash(pin));
}

// ---------- 家長 ----------
function renderParent() {
  if (!state.parentOk && state.settings.parentPin) {
    main().innerHTML = `<div class="card gate"><div style="font-size:48px">🔒</div><h2>家長專區</h2><p class="muted">請輸入家長密碼</p>
      <p><input id="gate" type="password" autocomplete="off" aria-label="家長密碼" /></p>
      <p><button class="btn" data-gate>進入</button></p><p class="muted" id="gate-msg"></p>
      <p class="muted" style="font-size:12px">忘記密碼？請看安裝資料夾裡的「請先讀我」。</p></div>`;
    const check = async () => {
      if (await pinOk($('#gate').value)) {
        state.parentOk = true;
        renderParent();
      } else {
        $('#gate-msg').textContent = '密碼不對，請再試一次';
        $('#gate').select();
      }
    };
    $('#gate').focus();
    // 注意：onkeydown 回傳 false 會擋掉按鍵，所以只在按 Enter 時處理、不回傳值
    $('#gate').onkeydown = (e) => {
      if (e.key === 'Enter') check();
    };
    main().onclick = (e) => e.target.closest('[data-gate]') && check();
    return;
  }
  const p = state.progress;
  const goal = state.settings.goal || 15;
  const days = [...Array(7)].map((_, k) => {
    const d = new Date(Date.now() - (6 - k) * 86400000);
    const key = localDate(d);
    return { key, label: k === 6 ? '今天' : `${d.getMonth() + 1}/${d.getDate()}`, mins: Math.floor((p.days[key]?.secs || 0) / 60), ok: p.days[key]?.ok || 0, all: p.days[key]?.all || 0 };
  });
  const maxM = Math.max(goal, ...days.map((d) => d.mins));
  const learned = ALL_WORDS.filter((w) => mOf('words', wid(w)) >= 2).length;
  const tried = Object.keys(p.words).length;
  const allDays = Object.values(p.days);
  const okAll = allDays.reduce((a, d) => a + d.ok, 0);
  const qAll = allDays.reduce((a, d) => a + d.all, 0);
  const miss = ALL_WORDS.map((w) => ({ w, it: p.words[wid(w)] })).filter((x) => x.it?.bad).sort((a, b) => b.it.bad - a.it.bad || a.it.m - b.it.m).slice(0, 10);
  main().innerHTML = `
    <div class="page-h"><h1>家長專區</h1><p>孩子的學習紀錄（只存在這${WEB ? '支手機' : '台電腦'}）</p></div>
    ${kidsHtml()}
    <div class="stats">
      <div class="card stat"><b>${days[6].mins}<small style="font-size:16px"> 分</small></b><span>今天練習（目標 ${goal} 分鐘）</span></div>
      <div class="card stat"><b>${learned}</b><span>學會的單字（共 ${ALL_WORDS.length} 個，看過 ${tried} 個）</span></div>
      <div class="card stat"><b>${qAll ? Math.round((okAll / qAll) * 100) : 0}%</b><span>答對率（共作答 ${qAll} 題）</span></div>
      <div class="card stat"><b>${allDays.filter((d) => d.secs >= 60).length}</b><span>有練習的天數</span></div>
    </div>
    ${parentRewardHtml()}
    <div class="card" style="margin-bottom:18px"><b>最近 7 天練習時間（分鐘）</b>
      <div class="week">${days.map((d) => `<div class="day ${d.mins >= goal ? 'goal' : ''}" title="${d.mins} 分鐘，答對 ${d.ok}／${d.all} 題"><b>${d.mins}</b><i style="height:${(d.mins / maxM) * 120}px"></i>${d.label}</div>`).join('')}</div>
      <p class="muted" style="font-size:13px;margin:8px 0 0">綠色是達到每日目標的日子。孩子有在點、按鍵盤的時候才會計時，放著不動不會算。</p></div>
    <div class="two">
      <div class="card"><b>各主題學會的單字</b><div class="cat-rows" style="margin-top:10px">${CATEGORIES.map((c) => {
        const got = c.words.filter((w) => mOf('words', wid(w)) >= 2).length;
        return `<div class="cat-row"><span>${c.icon} ${esc(c.name)}</span><div class="bar"><i style="width:${(got / c.words.length) * 100}%"></i></div><span>${got}/${c.words.length}</span></div>`;
      }).join('')}</div>
        <p style="margin:14px 0 0"><b>字母</b>：${LETTERS.filter((x) => mOf('letters', x.L) >= 2).length}／26 個熟練　<b>自然發音</b>：${PHONICS.filter((x) => (p.phonics[x.id]?.ok || 0) > 0).length}／${PHONICS.length} 個規則練習過　<b>對話</b>：${Object.keys(p.dialogs).length}／${DIALOGS.length} 課讀過</p></div>
      <div class="card"><b>最常錯的字</b><div class="miss" style="margin-top:10px">${miss.length ? miss.map(({ w, it }) => `<div><span><span class="en">${P(w.pic, w.zh)} ${esc(w.en)}</span> ${esc(w.zh)}</span><span>錯 ${it.bad} 次・${dots(it.m)}</span></div>`).join('') : '<p class="muted">目前沒有錯的字。</p>'}</div></div>
    </div>
    <div class="card"><b>設定</b>
      <div class="form" style="margin-top:12px">
        <label for="s-goal">每日目標</label><select class="pick" id="s-goal">${[10, 15, 20, 30, 45].map((m) => `<option value="${m}" ${m === goal ? 'selected' : ''}>${m} 分鐘</option>`).join('')}</select>
      </div>
      <p style="margin:16px 0 0;display:flex;gap:10px"><button class="btn ghost sm" data-reset style="color:var(--berry)">清除學習紀錄</button></p>
      <p class="muted" style="font-size:13px;margin:10px 0 0">英文聲音、唸的速度、家長密碼${WEB ? '' : '、全部資料下載'}在「設定」。</p>
    </div>`;
  const save = async (patch) => {
    state.settings = await api.saveSettings(patch);
    Object.assign(voice, { voiceF: state.settings.voiceF || '', voiceM: state.settings.voiceM || '', main: state.settings.main || 'f', rate: +state.settings.rate || 0.85 });
    toast('已儲存');
  };
  $('#s-goal').onchange = (e) => save({ goal: +e.target.value });
  main().onclick = async (e) => {
    if (e.target.closest('[data-radd], [data-rdel], [data-rsave], [data-redeem]')) return onParentReward(e);
    if (e.target.closest('[data-kview], [data-kadd], [data-kdel], [data-ksave], [data-kicon]')) return onKids(e);
    if (e.target.closest('[data-reset]') && (await askConfirm(`確定要清除 ${curKid().icon} ${curKid().name} 的所有學習紀錄（星星、練習時間、錯的字、複習排程）嗎？清除後不能復原。`, '清除'))) {
      state.progress = await api.resetProgress();
      state.settings = await api.saveSettings({ spent: 0, redeemed: [], srs: {}, daily: null, dailyLog: {} });
      refreshStars();
      renderParent();
    }
  };
}
function kidsHtml() {
  const ks = kids();
  return `<div class="card kids-card" style="margin-bottom:18px"><b>👨‍👩‍👧 小朋友</b>
    <p class="muted" style="margin:4px 0 10px">每個小朋友有自己的星星、學習紀錄和每日練習。下面的紀錄是 <b>${curKid().icon} ${esc(curKid().name)}</b> 的，點名字可以看別人的。</p>
    ${ks.length > 1 ? `<div class="seg" style="flex-wrap:wrap;margin-bottom:12px">${ks.map((k) => `<button data-kview="${k.id}" aria-pressed="${k.id === curKid().id}">${k.icon} ${esc(k.name)}</button>`).join('')}</div>` : ''}
    <div class="kid-edit">${ks.map((k, i) => `<div class="kid-row"><button class="kid-ic" data-kicon="${i}" aria-label="換圖案">${k.icon}</button><input class="pin" data-kname="${i}" value="${esc(k.name)}" maxlength="10" aria-label="名字">${k.id === 'k1' ? '' : `<button class="btn ghost sm" data-kdel="${k.id}" aria-label="刪除">✕</button>`}</div>`).join('')}</div>
    <p style="display:flex;gap:10px;margin:10px 0 0;flex-wrap:wrap">${ks.length < 6 ? '<button class="btn ghost sm" data-kadd>＋ 新增小朋友</button>' : ''}<button class="btn sm" data-ksave>儲存名字</button></p>
    <p class="muted" style="font-size:13px;margin:8px 0 0">點圖案可以換動物。小朋友在首頁按自己的名字就能換人。</p></div>`;
}
async function onKids(e) {
  const ks = kids().map((k, i) => ({ ...k, name: ($(`[data-kname="${i}"]`)?.value || k.name).trim().slice(0, 10) || k.name }));
  const v = e.target.closest('[data-kview]');
  if (v) return switchKid(v.dataset.kview).then(renderParent);
  const ic = e.target.closest('[data-kicon]');
  if (ic) {
    const k = ks[+ic.dataset.kicon];
    k.icon = KID_ICONS[(KID_ICONS.indexOf(k.icon) + 1) % KID_ICONS.length];
    state.settings = await api.saveSettings({ kids: ks });
    return refreshStars(), renderParent();
  }
  if (e.target.closest('[data-kadd]')) {
    const used = new Set(ks.map((k) => k.icon));
    ks.push({ id: 'k' + Date.now().toString(36), name: `小朋友 ${ks.length + 1}`, icon: KID_ICONS.find((x) => !used.has(x)) || '🐻' });
    state.settings = await api.saveSettings({ kids: ks });
    toast('新增好了，可以改名字再按「儲存名字」');
    return refreshStars(), renderParent();
  }
  const del = e.target.closest('[data-kdel]');
  if (del) {
    const k = ks.find((x) => x.id === del.dataset.kdel);
    if (!(await askConfirm(`確定要刪除 ${k.icon} ${k.name} 嗎？他的星星和學習紀錄都會一起刪掉，不能復原。`, '刪除'))) return;
    await api.saveSettings({ kids: ks });
    state.settings = await api.deleteKid(k.id);
    state.progress = await api.getProgress();
    return refreshStars(), renderParent();
  }
  if (e.target.closest('[data-ksave]')) {
    state.settings = await api.saveSettings({ kids: ks });
    toast('已儲存');
    return refreshStars(), renderParent();
  }
}
let lastVoices = '';
window.addEventListener('voices-changed', () => {
  // Windows 會常常送這個事件；聲音清單真的有變才重畫，免得勾選、輸入到一半被洗掉
  const key = voiceList().map((v) => v.id).join('|');
  if (key === lastVoices) return;
  lastVoices = key;
  if (state.page === 'settings') renderSettings();
});

// ---------- 設定：英文聲音、速度、圖卡中文、全部資料下載 ----------
const RATES = [[0.6, '很慢'], [0.75, '慢'], [0.85, '稍慢（建議）'], [1, '正常'], [1.15, '快']];
const DL = { running: false, stop: false, msg: '', want: { ex: false, tr: true, audio: false, asr: false } };
async function makeShare() {
  const msg = $('#share-msg');
  const btn = $('[data-share]');
  const audio = $('#sh-audio').checked;
  const text = $('#sh-text').checked;
  // 一句一句、一個字一個字的時間存在畫面這邊，一起放進分享包
  const timing = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (/^kid-(timing|pauses):/.test(k)) timing[k] = localStorage.getItem(k);
    }
  } catch {}
  btn.disabled = true;
  msg.textContent = '打包中…（聲音檔多的話要等一兩分鐘）';
  try {
    const r = await api.exportShare(audio, text, text ? timing : {});
    msg.innerHTML = `✅ 已存到桌面：${esc(r.path.split(/[\\/]/).pop())}（${r.mb} MB）　<a href="#" data-open-path="${esc(r.path)}">打開資料夾</a>`;
  } catch (e) {
    msg.textContent = '打包沒有成功：' + String(e?.message || e).slice(0, 120);
  }
  btn.disabled = false;
}
async function fillShareInfo() {
  try {
    const i = await api.shareInfo();
    const el = $('#share-info');
    if (el) el.textContent = `目前有 ${i.audio} 集故事的聲音檔（約 ${i.audioMB} MB）、${i.texts} 集的英文文字和翻譯。${i.audio ? '' : '想一起分享聲音，可以先用下面的「全部資料下載」把聲音檔下載好。'}`;
  } catch {}
}
async function changePin(kind) {
  const msg = (t) => ($('#pin-msg').textContent = t);
  const val = (id) => ($(id)?.value || '').trim();
  if (state.settings.parentPin && !(await pinOk(val('#pin-old')))) return msg('目前的密碼不對。');
  let parentPin = '';
  if (kind !== 'off') {
    const a = val('#pin-new');
    if (a.length < 4 || a.length > 12) return msg('新密碼要 4～12 個字。');
    if (a !== val('#pin-new2')) return msg('兩次輸入的新密碼不一樣。');
    parentPin = await pinHash(a);
  }
  state.settings = await api.saveSettings({ parentPin, parentQ: false });
  state.parentOk = false;
  renderSettings();
  toast(kind === 'off' ? '已關閉家長密碼' : kind === 'set' ? '已開啟家長密碼' : '已更換家長密碼');
}
function voiceOptions(cur, autoLabel, female) {
  // 這個性別的聲音排前面，不確定性別的排在後面
  const vs = voiceList().filter((v) => v.female === female || v.female === null).sort((a, b) => (a.female === null) - (b.female === null));
  const langName = (l) => ({ 'en-US': '美國', 'en-GB': '英國', 'en-AU': '澳洲', 'en-CA': '加拿大', 'en-IE': '愛爾蘭', 'en-IN': '印度', 'en-ZA': '南非', 'en-NZ': '紐西蘭' })[l.replace('_', '-').slice(0, 5)] || l;
  const groups = {};
  for (const v of vs) (groups[langName(v.lang)] ||= []).push(v);
  return `<option value="">${esc(autoLabel)}</option>` + Object.entries(groups).map(([g, list]) => `<optgroup label="${esc(g)}英文">${list.map((v) => `<option value="${esc(v.id)}" ${v.id === cur ? 'selected' : ''}>${esc(v.name)}${v.female === null ? '（不確定男女）' : ''}</option>`).join('')}</optgroup>`).join('');
}
function renderSettings() {
  const voices = voiceList();
  const rate = +state.settings.rate || 0.85;
  main().innerHTML = `
    <div class="page-h"><h1>設定</h1></div>
    <div class="card" style="margin-bottom:18px"><h2 class="sec-h" style="margin-top:0">🔊 英文發音</h2>
      <div class="form">
        <label for="v-f">👧 女生的聲音</label><div class="vrow"><select class="pick" id="v-f">${voiceOptions(state.settings.voiceF || '', `自動（${autoName('f') || '找不到女聲'}）`, true)}</select><button class="btn ghost sm" data-test-g="f">🔊 聽聽看</button></div>
        <label for="v-m">👦 男生的聲音</label><div class="vrow"><select class="pick" id="v-m">${voiceOptions(state.settings.voiceM || '', `自動（${autoName('m') || '找不到男聲'}）`, false)}</select><button class="btn ghost sm" data-test-g="m">🔊 聽聽看</button></div>
        <label>唸單字用</label><div class="seg">${[['f', '👧 女生'], ['m', '👦 男生']].map(([k, n]) => `<button data-main="${k}" aria-pressed="${(state.settings.main || 'f') === k}">${n}</button>`).join('')}</div>
        <label>唸的速度</label><div class="seg" style="flex-wrap:wrap">${RATES.map(([r, n]) => `<button data-rate="${r}" aria-pressed="${r === rate}">${n}</button>`).join('')}</div>
        <label>試聽</label><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn sun sm" data-test="Hello! Nice to meet you.">🔊 Hello! Nice to meet you.</button><button class="btn ghost sm" data-test="apple, banana, elephant">🔊 apple, banana, elephant</button><button class="btn ghost sm" data-test-two>🗣️ 對話的兩種聲音</button></div>
      </div>
      ${voices.length ? `<p class="muted" style="font-size:13px;margin:12px 0 0">對話裡 B 的句子會自動換另一種聲音（男女聲不同）。${WEB ? '想要更多聲音，可以到手機的「設定 → 語言 → 文字轉語音」下載英文語音。' : '想要更多聲音，可以到 Windows「設定 → 時間與語言 → 語音 → 新增語音」加入英文（美國、英國、澳洲）。'}</p>`
        : `<p class="notice" style="margin-top:12px">${WEB ? '這支手機沒有英文語音，發音會有中文口音。請到手機的「設定 → 一般（或系統）→ 語言 → 文字轉語音」加入英文語音，再重新打開這個網頁。' : '這台電腦沒有英文語音，發音會有中文口音。請到 Windows「設定 → 時間與語言 → 語音 → 新增語音」，加入「English (United States)」，再重新開啟英文小學堂。'}</p>`}
    </div>
    <div class="card" style="margin-bottom:18px"><h2 class="sec-h" style="margin-top:0">🎨 畫面</h2>
      <div class="form"><label>顏色</label><div class="seg">${[['light', '☀️ 淺色'], ['dark', '🌙 深色'], ['auto', WEB ? '📱 跟著手機' : '🖥️ 跟著 Windows']].map(([k, n]) => `<button data-th="${k}" aria-pressed="${(state.settings.theme || 'light') === k}">${n}</button>`).join('')}</div></div></div>
    <div class="card" style="margin-bottom:18px"><h2 class="sec-h" style="margin-top:0">🃏 圖卡</h2>
      <div class="form"><label>中文意思</label><div class="seg"><button data-zh="1" aria-pressed="${state.settings.showZh !== false}">直接顯示</button><button data-zh="0" aria-pressed="${state.settings.showZh === false}">先藏起來，按了才顯示</button></div></div></div>
    <div class="card" style="margin-bottom:18px"><h2 class="sec-h" style="margin-top:0">🔒 家長密碼</h2>
      ${state.settings.parentPin ? `<p style="margin-top:0">✅ 已開啟：進入「家長」要輸入密碼。要更換或關閉，請先輸入目前的密碼。</p>
      <div class="form"><label for="pin-old">目前的密碼</label><input id="pin-old" class="pin" type="password" autocomplete="off" />
        <label for="pin-new">新密碼</label><input id="pin-new" class="pin" type="password" autocomplete="off" placeholder="4～12 個字" />
        <label for="pin-new2">再輸入一次</label><input id="pin-new2" class="pin" type="password" autocomplete="off" /></div>
      <p style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0 0"><button class="btn sm" data-pin="change">更換密碼</button><button class="btn ghost sm" data-pin="off">關閉密碼</button></p>`
      : `<p style="margin-top:0">目前沒有密碼，「家長」可以直接進入。設定密碼後，小朋友就看不到學習紀錄、也不能清除紀錄。</p>
      <div class="form"><label for="pin-new">新密碼</label><input id="pin-new" class="pin" type="password" autocomplete="off" placeholder="4～12 個字，數字或英文都可以" />
        <label for="pin-new2">再輸入一次</label><input id="pin-new2" class="pin" type="password" autocomplete="off" /></div>
      <p style="margin:12px 0 0"><button class="btn sm" data-pin="set">開啟密碼</button></p>`}
      <p class="muted" id="pin-msg" style="margin:10px 0 0"></p>
    </div>
    ${WEB ? '' : `    <div class="card" style="margin-bottom:18px"><h2 class="sec-h" style="margin-top:0">📦 分享給別人</h2>
      <p class="muted" style="margin-top:0">把這個軟體，加上這台電腦已經下載好的故事聲音、英文文字和中文翻譯，打包成一個壓縮檔存到桌面。對方解壓縮後按「一鍵安裝」就能用，不用再下載一次。<b>不會包含</b>學習紀錄、星星、設定和家長密碼。</p>
      <div id="share-info" class="muted">讀取中…</div>
      <label class="chk"><input type="checkbox" id="sh-audio" checked> 包含故事的聲音檔</label>
      <label class="chk"><input type="checkbox" id="sh-text" checked> 包含英文文字和中文翻譯</label>
      <p style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0 0"><button class="btn" data-share>建立分享包</button><span class="muted" id="share-msg"></span></p>
      <p class="muted" style="font-size:12px;margin:10px 0 0">故事節目的聲音和文字版權屬於各節目，請只分享給家人、同學、學生自己學習使用，不要放到網路上公開或販售。</p>
    </div>
    <div class="card"><h2 class="sec-h" style="margin-top:0">⬇️ 全部資料下載</h2>
      <p class="muted" style="margin-top:0">字母、發音、單字、對話、例句的中文都已經內建，不用下載。這裡會把需要網路的東西一次下載好，之後沒有網路也能用：</p>
      <label class="chk"><input type="checkbox" data-dl="tr" ${DL.want.tr ? 'checked' : ''}> 所有故事節目每一集的英文文字和中文翻譯</label>
      <label class="chk"><input type="checkbox" data-dl="asr" ${DL.want.asr ? 'checked' : ''}> 網路上沒有英文文字的集數，用語音辨識聽出來再翻成中文（每集要幾分鐘，第一次會下載約 50MB 的辨識模組）</label>
      <label class="chk"><input type="checkbox" data-dl="audio" ${DL.want.audio ? 'checked' : ''}> 所有故事節目的聲音檔（比較大，每集約 5～30MB）</label>
      <p style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:14px 0 0"><button class="btn" data-dl-go>${DL.running ? '停止' : '開始全部下載'}</button><span class="muted" id="dl-msg">${esc(DL.msg)}</span></p>
    </div>`}`;
  if (!WEB) fillShareInfo();
  const save = async (patch) => {
    state.settings = await api.saveSettings(patch);
    Object.assign(voice, { voiceF: state.settings.voiceF || '', voiceM: state.settings.voiceM || '', main: state.settings.main || 'f', rate: +state.settings.rate || 0.85 });
    renderSettings();
  };
  $('#v-f').onchange = (e) => save({ voiceF: e.target.value }).then(() => speak("Hi! I'm a girl.", { gender: 'f' }));
  $('#v-m').onchange = (e) => save({ voiceM: e.target.value }).then(() => speak("Hi! I'm a boy.", { gender: 'm' }));
  main().onclick = async (e) => {
    const tg = e.target.closest('[data-test-g]');
    if (tg) return speak(tg.dataset.testG === 'm' ? "Hi! I'm a boy." : "Hi! I'm a girl.", { gender: tg.dataset.testG });
    const mn = e.target.closest('[data-main]');
    if (mn) return save({ main: mn.dataset.main }).then(() => speak('apple, banana'));
    const r = e.target.closest('[data-rate]');
    if (r) return save({ rate: +r.dataset.rate }).then(() => speak('This is how fast I speak.'));
    const z = e.target.closest('[data-zh]');
    if (z) return save({ showZh: z.dataset.zh === '1' });
    const t = e.target.closest('[data-test]');
    if (t) return speak(t.dataset.test);
    const th = e.target.closest('[data-th]');
    if (th) {
      state.settings.theme = th.dataset.th;
      applyTheme();
      return save({ theme: th.dataset.th });
    }
    if (e.target.closest('[data-share]')) return makeShare();
    const op = e.target.closest('[data-open-path]');
    if (op) return api.openFolder(op.dataset.openPath);
    const pn = e.target.closest('[data-pin]');
    if (pn) return changePin(pn.dataset.pin);
    if (e.target.closest('[data-test-two]')) {
      await speak('Hi! How are you?', { gender: 'f' });
      return speak("I'm fine, thank you.", { gender: 'm' });
    }
    const cb = e.target.closest('[data-dl]');
    if (cb) {
      // 記住勾選（畫面重畫也不會被清掉）；下載中勾「聲音檔」，接下來的每一集也會一起下載
      DL.want[cb.dataset.dl] = cb.checked;
      return;
    }
    if (e.target.closest('[data-dl-go]')) {
      if (DL.running) {
        DL.stop = true;
        return dlSay('停止中…（等目前這一步完成）');
      }
      downloadEverything();
    }
  };
}
function dlSay(msg) {
  DL.msg = msg;
  const el = $('#dl-msg');
  if (el) el.textContent = msg;
}
async function downloadEverything() {
  const want = DL.want; // 直接用 DL.want，下載中改勾選也會生效
  Object.assign(DL, { running: true, stop: false });
  if (state.page === 'settings') renderSettings();
  const fails = [];
  try {
    if (want.ex) {
      const ex = ALL_WORDS.map((w) => w.ex);
      for (let i = 0; i < ex.length && !DL.stop; i += 40) {
        dlSay(`例句中文翻譯 ${Math.min(i + 40, ex.length)}／${ex.length}`);
        try {
          const res = await api.translateMany(ex.slice(i, i + 40));
          for (const t of ex.slice(i, i + 40)) if (res?.[t]) exZh.set(t, res[t]);
        } catch (e) {
          fails.push('例句翻譯');
          break;
        }
      }
    }
    if (!DL.stop) {
      L.feeds ||= await api.podcastFeeds();
      for (const [fi, f] of L.feeds.entries()) {
        if (DL.stop) break;
        dlSay(`故事節目 ${fi + 1}／${L.feeds.length}：${f.name}（讀取清單）`);
        let d;
        try {
          d = L.data[f.id] = await api.getPodcast(f.url);
        } catch {
          fails.push(f.name);
          continue;
        }
        const eps = d.episodes || [];
        for (const [k, ep] of eps.entries()) {
          if (DL.stop || !(want.tr || want.audio || want.asr)) break;
          const head = `故事節目 ${fi + 1}／${L.feeds.length}：${f.name}　第 ${k + 1}／${eps.length} 集`;
          if (want.tr || want.asr) {
            dlSay(`${head}　文字和翻譯`);
            const ok = await api.getTranscript(ep.link || '', false, { link: ep.link || '', audio: ep.audio, title: ep.title, date: ep.date, pages: ep.pages || [], feed: f.url }).then(() => true, () => false);
            if (!ok && want.asr && !ls.get(timingKey(ep.audio))) {
              try {
                await generateTranscript(ep, (m) => dlSay(`${head}　${m}`), () => DL.stop);
              } catch (e) {
                if (DL.stop) break;
                fails.push(`${f.name}：${ep.title}（語音辨識）`);
              }
            }
          }
          if (want.audio) {
            dlSay(`${head}　聲音檔`);
            try {
              (L.local ||= {})[ep.audio] = await api.podcastAudio(ep.audio);
            } catch {
              fails.push(`${f.name}：${ep.title}`);
            }
          }
        }
      }
    }
  } finally {
    DL.running = false;
  }
  dlSay(`${DL.stop ? '已停止' : '全部下載完成'}${fails.length ? `（有 ${fails.length} 項沒有成功，可以再按一次補下載）` : ''}。`);
  if (state.page === 'settings') renderSettings();
}

// ---------- 開始 ----------
ready.then(async (a) => {
  api = a;
  try {
    state.settings = await api.getSettings();
    state.progress = await api.getProgress();
  } catch {}
  Object.assign(voice, { voiceF: state.settings.voiceF || '', voiceM: state.settings.voiceM || '', main: state.settings.main || 'f', rate: +state.settings.rate || 0.85 });
  applyTheme();
  decorateRail();
  main().addEventListener('scroll', onMainScroll, { passive: true });
  $('#nav-fab').onclick = () => showNav(true);
  refreshStars();
  go('home');
  // 別人給的分享包：把每一句的時間放進來（已經有的不覆蓋）
  try {
    const tm = await api.bundleTiming();
    for (const [k, v] of Object.entries(tm || {})) if (/^kid-(timing|pauses):/.test(k) && !localStorage.getItem(k)) localStorage.setItem(k, v);
  } catch {}
});

// 給自動測試檢查題目用
window.__quiz = { wordQuestions, letterQuestions, phonicsQuestions };
