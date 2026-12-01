"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- storage ---------- */
const LS = "malysh-abc.v2";
function defaults(){
  return { settings:{ lang:"ru", hints:true, voice:false, timer:15, calm:false, roundLen:5, maxOpts:4, rec:false },
           prog:{}, said:[], stars:0, stickers:[], level:{find:2, count:3} };
}
function loadState(){
  try { const j = JSON.parse(localStorage.getItem(LS)); if (j) { const d = defaults(); return {...d, ...j, settings:{...d.settings, ...(j.settings||{})}, level:{...d.level, ...(j.level||{})}}; } } catch(e){}
  return defaults();
}
let S = loadState();
function save(){ try { localStorage.setItem(LS, JSON.stringify(S)); } catch(e){} }
const P = id => S.prog[id] || (S.prog[id] = {seen:0, ok:0, bad:0, box:0});
const L = () => S.settings.lang;

/* ---------- data ---------- */
const DATA = window.__CARDS || {cats:[], cards:[]};
const CARDS = DATA.cards, BYID = Object.fromEntries(CARDS.map(c => [c.id, c]));
const byCat = cat => CARDS.filter(c => c.cat === cat);
const NOUN_CATS = ["farm","wild","small","fruits","veg","food","transport","toys","clothes","home","body","nature","people","places"];
const word = c => L() === "tj" ? c.tj : c.ru;
const ono = c => L() === "tj" ? (c.ono_tj || c.ono_ru) : c.ono_ru;
const catName = id => { const c = DATA.cats.find(x => x.id === id); return c ? (L() === "tj" ? c.tj : c.ru) : id; };

const IMG = window.__IMG = window.__IMG || {};
const imgLoading = {};
function loadScript(src){ return new Promise(res => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = () => res(); document.head.appendChild(s); }); }
async function loadBundle(file, check, assign){
  // A published page can fetch its own files; a local file:// page cannot, so it loads them as scripts.
  if (location.protocol !== "file:") {
    try {
      const r = await fetch(file);
      if (r.ok) { const tx = await r.text(); assign(JSON.parse(tx.slice(tx.indexOf("={") + 1, tx.lastIndexOf("}") + 1))); if (check()) return; }
    } catch(e){}
  }
  await loadScript(file);
}
function loadCat(cat){
  if (IMG[cat]) return Promise.resolve();
  return imgLoading[cat] || (imgLoading[cat] = loadBundle(`img-${cat}.js`, () => !!IMG[cat], o => { IMG[cat] = o; }));
}
const loadCats = cats => Promise.all([...new Set(cats)].map(loadCat));
const imgs = c => (IMG[c.cat] && IMG[c.cat][c.id]) || [];
const imgSrc = (c, k) => { const a = imgs(c); return a.length ? "data:image/webp;base64," + a[(k ?? rnd(a.length)) % a.length] : ""; };
const imgTag = (c, k, cls = "") => `<img class="${cls}" alt="${esc(word(c))}" src="${imgSrc(c, k)}" draggable="false">`;

/* ---------- sound ---------- */
let AC;
function ac(){ if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){} } if (AC && AC.state === "suspended") AC.resume(); return AC; }
function tone(f, t0, d, type = "triangle", vol = .12, slide = 0){
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .05);
}
const sfx = {
  tap(){ tone(620, 0, .08, "sine", .1); },
  pop(){ tone(500, 0, .12, "sine", .16, 2.2); },
  bubble(){ tone(700 + rnd(500), 0, .12, "sine", .14, 1.8); },
  whoosh(){ tone(300, 0, .3, "sine", .05, 3); },
  yes(){ [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .07, .26)); },
  no(){ tone(300, 0, .16, "sine", .07); tone(250, .12, .2, "sine", .07); },
  count(n){ tone(330 * Math.pow(1.122, n), 0, .2, "triangle", .14); },
  fanfare(){ [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .11, .22, "square", .05)); [262, 392].forEach((f, i) => tone(f, i * .33, .5, "triangle", .08)); },
  drum(){ tone(110, 0, .18, "sine", .3, .5); },
  step(){ tone(880, 0, .05, "square", .03); }
};

// One reusable <audio> element for real recordings: unlocked by the first tap, and on
// iPhone it still plays when the side silent switch is on (Web Audio would be muted).
const player = new Audio(); player.setAttribute("playsinline", ""); player.preload = "auto";
const SILENT = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAACQAABCAARUVFRUVFRUVFRUVdXV1dXV1dXV1dXXR0dHR0dHR0dHR0i4uLi4uLi4uLi4uioqKioqKioqKiorq6urq6urq6urq60dHR0dHR0dHR0dHo6Ojo6Ojo6Ojo6P//////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQD8AAAAAAAAAQgDeb0IwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NExAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExFMAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKYAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVTEFNRTMu//NExKwAAANIAAAAADEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NExKwAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
let unlocked = false;
function unlockAudio(){
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch(e){}
  ac();
  if (unlocked) return;
  unlocked = true;
  try { player.src = SILENT; const p = player.play(); p && p.catch(e => { if (e && e.name === "NotAllowedError") unlocked = false; }); } catch(e){ unlocked = false; }
  if ("speechSynthesis" in window) try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch(e){}
}
document.addEventListener("click", unlockAudio, true);
document.addEventListener("touchend", unlockAudio, true);

let playTok = 0;
function stopSound(){ playTok++; try { player.onended && player.onended(); player.pause(); } catch(e){} if ("speechSynthesis" in window) try { speechSynthesis.cancel(); } catch(e){} }
function playData(src, maxMs = 6000){
  stopSound();
  return new Promise(res => {
    let done = false;
    const fin = () => { if (done) return; done = true; clearTimeout(g); player.onended = player.onerror = null; res(); };
    const g = setTimeout(fin, maxMs);
    player.onended = fin; player.onerror = fin;
    try { player.src = src; const p = player.play(); p && p.catch(fin); } catch(e){ fin(); }
  });
}
let SND = null;
const sndReady = loadBundle("snd.js", () => !!(window.__SND && window.__SND.all), o => { (window.__SND = window.__SND || {}).all = o; }).then(() => { SND = window.__SND && window.__SND.all; });
const hasSnd = c => !!(c && c.snd && SND && SND[c.snd] && SND[c.snd].length);
function playSnd(key){ const a = SND && SND[key]; if (!a || !a.length) return Promise.resolve(false); return playData("data:audio/mpeg;base64," + pick(a)).then(() => true); }

// Optional computer voice (off by default) and the parent's own recordings.
function speak(text){
  if (!S.settings.voice || !("speechSynthesis" in window)) return Promise.resolve();
  return new Promise(res => {
    try {
      const vs = speechSynthesis.getVoices(), lang = L();
      let v = lang === "tj" ? vs.find(x => /^tg/i.test(x.lang)) : null;
      if (!v) v = vs.find(x => /^ru/i.test(x.lang));
      const u = new SpeechSynthesisUtterance(text);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "ru-RU";
      u.rate = .85; u.onend = u.onerror = () => res(); speechSynthesis.speak(u);
      setTimeout(res, 4000);
    } catch(e){ res(); }
  });
}
const DB = {
  p:null,
  open(){ return this.p || (this.p = new Promise(res => { try { const r = indexedDB.open("malysh-abc", 1); r.onupgradeneeded = () => r.result.createObjectStore("clips"); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch(e){ res(null); } })); },
  async run(mode, fn){ const db = await this.open(); if (!db) return null; return new Promise(res => { try { const q = fn(db.transaction("clips", mode).objectStore("clips")); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null); } catch(e){ res(null); } }); },
  get(k){ return this.run("readonly", s => s.get(k)); }, set(k, v){ return this.run("readwrite", s => s.put(v, k)); },
  del(k){ return this.run("readwrite", s => s.delete(k)); }, keys(){ return this.run("readonly", s => s.getAllKeys()); }
};
let clipKeys = new Set(); DB.keys().then(k => { clipKeys = new Set(k || []); });
const clipKey = c => `${L()}|${c.id}`;
const micOk = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
async function startRec(){
  const stream = await navigator.mediaDevices.getUserMedia({audio:true});
  const mr = new MediaRecorder(stream), chunks = [];
  mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise(r => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); r(new Blob(chunks, {type: mr.mimeType || "audio/webm"})); }; });
  mr.start();
  return { stop(){ if (mr.state !== "inactive") mr.stop(); return stopped; } };
}
// What a card "says" when tapped: parent recording > real sound > optional computer voice.
async function voiceCard(c, {sound = true} = {}){
  if (clipKeys.has(clipKey(c))) {
    const b = await DB.get(clipKey(c));
    if (b) { const u = URL.createObjectURL(b); await playData(u, 8000); URL.revokeObjectURL(u); return; }
  }
  if (sound && hasSnd(c)) { await playSnd(c.snd); return; }
  if (S.settings.voice) await speak(word(c));
}
