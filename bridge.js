// 手機網頁版的「後端」：設定和學習紀錄存在這支手機的瀏覽器裡（localStorage），規則和電腦版一樣
const KEY_S = 'kids-settings';
const KEY_P = 'kids-progress';
const DEFAULT_SETTINGS = {
  goal: 15, rate: 0.85, showZh: true, voiceF: '', voiceM: '', main: 'f', parentPin: '', theme: 'light',
  rewards: [{ stars: 30, name: '一張貼紙' }, { stars: 100, name: '多玩 15 分鐘' }, { stars: 300, name: '一個小禮物' }],
  spent: 0, redeemed: [],
};
// 一支手機可以有好幾個小朋友：第一個（k1）用原本的位置，其他的放在 kids-progress-<id>、settings 的 kidData 裡
const PER_KID = ['srs', 'daily', 'dailyLog', 'spent', 'redeemed'];
const KID_DEFAULTS = { srs: {}, daily: null, dailyLog: {}, spent: 0, redeemed: [] };
const DEFAULT_KIDS = [{ id: 'k1', name: '小朋友', icon: '🐻' }];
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
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function kidOf(raw = read(KEY_S, {})) {
  const kids = raw.kids?.length ? raw.kids : DEFAULT_KIDS;
  return kids.some((x) => x.id === raw.kid) ? raw.kid : kids[0].id;
}
const pkey = () => (kidOf() === 'k1' ? KEY_P : `${KEY_P}-${kidOf()}`);
function settings() {
  const raw = read(KEY_S, {});
  const s = { ...DEFAULT_SETTINGS, ...raw, kids: raw.kids?.length ? raw.kids : DEFAULT_KIDS, kid: kidOf(raw) };
  if (s.kid !== 'k1') {
    const mine = raw.kidData?.[s.kid] || {};
    for (const k of PER_KID) s[k] = k in mine ? mine[k] : clone(KID_DEFAULTS[k]);
  }
  delete s.kidData;
  return s;
}
function progress() {
  const p = read(pkey(), {});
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
  getSettings: async () => clone(settings()),
  saveSettings: async (patch) => {
    const raw = read(KEY_S, {});
    patch = { ...(patch || {}) };
    delete patch.kidData;
    const kid = kidOf(raw);
    if (kid !== 'k1') {
      const mine = ((raw.kidData ||= {})[kid] ||= {});
      for (const k of PER_KID) if (k in patch) (mine[k] = patch[k]), delete patch[k];
    }
    write(KEY_S, { ...raw, ...patch });
    return clone(settings());
  },
  deleteKid: async (id) => {
    if (id === 'k1') return clone(settings());
    const raw = read(KEY_S, {});
    raw.kids = (raw.kids?.length ? raw.kids : DEFAULT_KIDS).filter((x) => x.id !== id);
    if (raw.kidData) delete raw.kidData[id];
    if (raw.kid === id) raw.kid = 'k1';
    write(KEY_S, raw);
    try { localStorage.removeItem(`${KEY_P}-${id}`); } catch {}
    delete mem[`${KEY_P}-${id}`];
    return clone(settings());
  },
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
    write(pkey(), p);
    return it;
  },
  markSeen: async (kind, key) => {
    const p = progress();
    const it = ((p[kind] ||= {})[key] ||= { m: 0, ok: 0, bad: 0 });
    it.seen = (it.seen || 0) + 1;
    it.t = Math.floor(Date.now() / 1000);
    write(pkey(), p);
    return true;
  },
  addTime: async (secs) => {
    const p = progress();
    const d = day(p);
    d.secs += Math.max(0, Math.min(+secs || 0, 120));
    write(pkey(), p);
    return d;
  },
  resetProgress: async () => (write(pkey(), {}), clone(progress())),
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
