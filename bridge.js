// 手機網頁版的「後端」：設定和學習紀錄存在這支手機的瀏覽器裡（localStorage），規則和電腦版一樣
const KEY_S = 'kids-settings';
const KEY_P = 'kids-progress';
const DEFAULT_SETTINGS = {
  goal: 15, rate: 0.85, showZh: true, voiceF: '', voiceM: '', main: 'f', parentPin: '', theme: 'light',
  rewards: [{ stars: 30, name: '一張貼紙' }, { stars: 100, name: '多玩 15 分鐘' }, { stars: 300, name: '一個小禮物' }],
  spent: 0, redeemed: [],
};
const mem = {};
function read(k, d) {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : d;
  } catch {
    return mem[k] ?? d;
  }
}
function write(k, v) {
  mem[k] = v;
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
  return v;
}
const today = () => new Date().toISOString().slice(0, 10);
function progress() {
  const p = read(KEY_P, {});
  for (const k of ['words', 'letters', 'phonics', 'dialogs', 'days']) p[k] ||= {};
  return p;
}
const day = (p) => (p.days[today()] ||= { secs: 0, ok: 0, all: 0 });
const clone = (x) => JSON.parse(JSON.stringify(x));
const no = (what) => async () => {
  throw new Error(`手機網頁版沒有${what}`);
};

const api = {
  appInfo: async () => ({ name: '英文小學堂', version: 'web', data: '這支手機的瀏覽器' }),
  getSettings: async () => clone({ ...DEFAULT_SETTINGS, ...read(KEY_S, {}) }),
  saveSettings: async (patch) => clone(write(KEY_S, { ...DEFAULT_SETTINGS, ...read(KEY_S, {}), ...(patch || {}) })),
  getProgress: async () => clone(progress()),
  recordAnswer: async (kind, key, ok) => {
    const p = progress();
    kind = ['words', 'letters', 'phonics'].includes(kind) ? kind : 'words';
    const it = (p[kind][key] ||= { m: 0, ok: 0, bad: 0 });
    if (ok) (it.ok++, (it.m = Math.min(3, (it.m || 0) + 1)));
    else (it.bad++, (it.m = Math.max(0, (it.m || 0) - 1)));
    it.t = Math.floor(Date.now() / 1000);
    const d = day(p);
    d.all++;
    if (ok) d.ok++;
    write(KEY_P, p);
    return it;
  },
  markSeen: async (kind, key) => {
    const p = progress();
    const it = ((p[kind] ||= {})[key] ||= { m: 0, ok: 0, bad: 0 });
    it.seen = (it.seen || 0) + 1;
    it.t = Math.floor(Date.now() / 1000);
    write(KEY_P, p);
    return true;
  },
  addTime: async (secs) => {
    const p = progress();
    const d = day(p);
    d.secs += Math.max(0, Math.min(+secs || 0, 120));
    write(KEY_P, p);
    return d;
  },
  resetProgress: async () => (write(KEY_P, {}), clone(progress())),
  translateText: async () => '',
  translateMany: async () => ({}),
  openUrl: async (u) => (window.open(u, '_blank'), true),
  podcastFeeds: async () => [],
  getPodcast: no('聽故事'),
  getTranscript: no('聽故事'),
  podcastAudio: no('聽故事'),
  podcastCacheInfo: async () => ({}),
  bundleTiming: async () => ({}),
};

export const ready = Promise.resolve((window.api = api));
