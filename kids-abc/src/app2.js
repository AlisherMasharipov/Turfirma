/* ---------- texts ---------- */
const T = {
  ru:{ yes:["Молодец!","Умница!","Ура!","Здорово!","Отлично!"], where:w=>`Где ${w}?`, same:"Найди такую же", whose:"Чей это голос?",
       done:"Молодец!", said:"🗣 Сказала", saidPh:"🗣 Сказала фразу" },
  tj:{ yes:["Офарин!","Баракалло!","Аъло!","Хеле хуб!"], where:w=>`${w} куҷост?`, same:"Ҳамин хелашро ёб", whose:"Ин овози кист?",
       done:"Офарин!", said:"🗣 Гуфт", saidPh:"🗣 Ибора гуфт" }
};
const t = () => T[L()];
const ACTS = [
  {id:"words", sect:"talk", ru:"Слова", tj:"Калимаҳо", sub:"смотрим и называем", cover:"cat", go:() => openCats("words")},
  {id:"sounds", sect:"talk", ru:"Кто как говорит?", tj:"Кӣ чӣ хел садо медиҳад?", sub:"звукоподражания", cover:"cow", go:() => startRound("sounds")},
  {id:"actions", sect:"talk", ru:"Кто что делает?", tj:"Кӣ чӣ кор мекунад?", sub:"фразы из двух слов", cover:"a_catsleep", go:() => startRound("actions")},
  {id:"pivot", sect:"talk", ru:"Дай, ещё, вот", tj:"Деҳ, боз, ана", sub:"первые фразы", cover:"ball", go:() => startRound("pivot")},
  {id:"match", sect:"play", ru:"Найди такую же", tj:"Ҳамин хелашро ёб", sub:"внимание", cover:"apple", go:() => openCats("match")},
  {id:"whose", sect:"play", ru:"Чей голос?", tj:"Ин овози кист?", sub:"слушаем", cover:"dog", go:() => startRound("whose")},
  {id:"show", sect:"play", ru:"Покажи, где…", tj:"Нишон деҳ…", sub:"взрослый называет", cover:"teddy", go:() => openCats("show")},
  {id:"halves", sect:"play", ru:"Половинки", tj:"Нимаҳо", sub:"собери картинку", cover:"pear", go:() => openCats("halves")},
  {id:"move", sect:"play", ru:"Двигайся!", tj:"Ҳаракат кун!", sub:"разминка", cover:"a_boyjump", go:() => startRound("move")},
  {id:"count", sect:"learn", ru:"Считаем", tj:"Ҳисоб мекунем", sub:"1, 2, 3…", cover:"strawberry", go:() => startRound("count")},
  {id:"colors", sect:"learn", ru:"Цвета", tj:"Рангҳо", sub:"красный, синий…", cover:"red", go:() => startRound("colors")},
  {id:"size", sect:"learn", ru:"Большой и маленький", tj:"Калон ва хурд", sub:"сравниваем", cover:"teddy", go:() => startRound("size")},
  {id:"shapes", sect:"learn", ru:"Формы", tj:"Шаклҳо", sub:"круг, квадрат…", cover:"", icon:"🔷", go:() => startRound("shapes")},
  {id:"letters", sect:"learn", ru:"Буквы", tj:"Ҳарфҳо", sub:"буква и картинка", cover:"banana", go:() => startRound("letters")},
  {id:"bubbles", sect:"learn", ru:"Пузыри", tj:"Ҳубобҳо", sub:"спокойная пауза", cover:"", icon:"🫧", go:() => bubbles(25000).then(goHome)},
];
const SECTS = {talk:"Говорим", play:"Играем", learn:"Учимся"};

/* ---------- navigation ---------- */
const SCREENS = ["start","home","cats","round","rest"];
let current = "start";
function show(id){ current = id; SCREENS.forEach(s => { $("#" + s).hidden = s !== id; }); }

function renderLangs(){
  const el = $("#startLangs"); el.innerHTML = "";
  [["ru","🇷🇺 Русский"],["tj","🇹🇯 Тоҷикӣ"]].forEach(([k, label]) => {
    const b = document.createElement("button");
    b.className = "lang"; b.textContent = label; b.setAttribute("aria-pressed", L() === k);
    b.onclick = () => { S.settings.lang = k; save(); sfx.tap(); renderLangs(); };
    el.appendChild(b);
  });
}
renderLangs();
document.body.classList.toggle("calm", !!S.settings.calm);

let sessionStart = Date.now();
async function keepAwake(){ try { await navigator.wakeLock?.request("screen"); } catch(e){} }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && current !== "start") keepAwake(); else stopSound(); });
$("#playBtn").onclick = () => {
  unlockAudio(); sfx.fanfare();
  try { const p = document.documentElement.requestFullscreen?.(); p && p.catch(() => {}); } catch(e){}
  keepAwake(); sessionStart = Date.now(); goHome();
};

/* ---------- home ---------- */
function tileHTML(cardId, name, sub, badge, icon){
  const c = BYID[cardId];
  const cov = (window.__COVERS || {})[cardId];
  const ph = cov ? `<img alt="" src="data:image/webp;base64,${cov}" draggable="false">` : c && imgs(c).length ? imgTag(c, 0) : `<span>${icon || "🖼️"}</span>`;
  return `<div class="ph">${ph}</div><div class="nm">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ""}</div>${badge ? `<span class="badge">${badge}</span>` : ""}`;
}
async function goHome(){
  stopSound(); if (endBubbles) endBubbles(); $("#prizeBox").hidden = true; show("home");
  $("#starCount").textContent = S.stars;
  const box = $("#homeTiles");
  const draw = () => {
    box.innerHTML = "";
    let sect = "";
    for (const a of ACTS) {
      if (a.sect !== sect) { sect = a.sect; const h = document.createElement("div"); h.className = "sect"; h.style.gridColumn = "1/-1"; h.textContent = SECTS[sect]; box.appendChild(h); }
      const b = document.createElement("button"); b.className = "tile"; b.dataset.act = a.id;
      b.innerHTML = tileHTML(a.cover, L() === "tj" ? a.tj : a.ru, a.sub, "", a.icon);
      b.onclick = () => { sfx.tap(); a.go(); };
      box.appendChild(b);
    }
  };
  draw();
}
$("#catsBack").onclick = () => { sfx.tap(); goHome(); };
$("#roundHome").onclick = () => { sfx.tap(); R = null; goHome(); };

/* ---------- category chooser ---------- */
async function openCats(mode){
  show("cats");
  const a = ACTS.find(x => x.id === mode);
  $("#catsTitle").textContent = L() === "tj" ? a.tj : a.ru;
  const cats = (mode === "words" ? [...NOUN_CATS, "actions", "colors"] : NOUN_CATS).filter(id => byCat(id).length);
  const box = $("#catTiles");
  const draw = () => {
    box.innerHTML = "";
    const mixed = document.createElement("button"); mixed.className = "tile";
    mixed.innerHTML = tileHTML("", L() === "tj" ? "Ҳама" : "Всё вперемешку", "", "", "🎲");
    mixed.onclick = () => { sfx.tap(); startRound(mode, {cats:shuffle(cats).slice(0, 3)}); };
    box.appendChild(mixed);
    for (const id of cats) {
      const list = byCat(id), known = list.filter(c => (S.prog[c.id]?.box || 0) >= 2).length;
      const b = document.createElement("button"); b.className = "tile";
      b.innerHTML = tileHTML(list[0].id, catName(id), "", `${known}/${list.length}`);
      b.onclick = () => { sfx.tap(); startRound(mode, {cats:[id]}); };
      box.appendChild(b);
    }
  };
  draw();
}

/* ---------- picking cards (spaced repetition, light) ---------- */
function weight(c){
  const p = S.prog[c.id];
  if (!p) return 3;
  return 1 / (1 + p.seen * .35) + (p.box < 2 ? 1.2 : .25);
}
function choose(pool, n, avoid = []){
  pool = pool.filter(c => !avoid.includes(c.id));
  const out = [];
  while (out.length < n && pool.length) {
    const w = pool.map(weight), sum = w.reduce((a, b) => a + b, 0);
    let r = Math.random() * sum, i = 0;
    for (; i < pool.length - 1; i++) { r -= w[i]; if (r <= 0) break; }
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

/* ---------- round engine ---------- */
let R = null;
const stage = () => $("#stage");
function hint(html){ const h = $("#hint"); if (!S.settings.hints || !html) { h.hidden = true; return; } h.hidden = false; h.innerHTML = "👩‍👧 " + html; }
function dots(){
  const d = $("#dots"); d.innerHTML = "";
  R.steps.forEach((_, i) => { const e = document.createElement("i"); if (i < R.i) e.className = "on"; if (i === R.i) e.className = "now"; d.appendChild(e); });
}
async function startRound(type, opts = {}){
  stopSound(); if (endBubbles) endBubbles(); $("#prizeBox").hidden = true; show("round");
  stage().innerHTML = `<div class="loading">⏳</div>`; hint("");
  const plan = PLANS[type];
  await sndReady;
  await loadCats(plan.cats ? plan.cats(opts) : (opts.cats || NOUN_CATS));
  const steps = plan.build(opts);
  if (!steps.length) { stage().innerHTML = `<div class="loading">Нет картинок для этой игры.</div>`; return; }
  R = {type, opts, steps, i:0, tok:Math.random(), replay:null};
  runStep();
}
function runStep(){
  if (!R) return;
  if (R.i >= R.steps.length) return finishRound();
  dots(); stopSound(); R.replay = null; stage().innerHTML = ""; hint("");
  const tok = R.tok = Math.random();
  R.steps[R.i]({ok: () => { if (R && R.tok === tok) { R.i++; save(); runStep(); } }, tok});
}
$("#roundSound").onclick = () => { if (R && R.replay) R.replay(); };
const alive = tok => R && R.tok === tok;

async function finishRound(){
  const type = R.type, opts = R.opts, n = R.steps.length, me = R;
  if (PLANS[type].finish) PLANS[type].finish();
  S.stars += n; const st = pick(STICKERS); S.stickers.push(st); save();
  $("#prizeSt").textContent = st; $("#prizeTx").textContent = t().done;
  $("#prizeBox").hidden = false; sfx.fanfare(); confetti(st);
  await wait(2200); if (R !== me) return; $("#prizeBox").hidden = true;
  if (R !== me) return;
  if (!S.settings.calm) await bubbles(9000);
  if (R !== me || current !== "round") return;
  dots();
  stage().innerHTML = `<div class="word">⭐ +${n}</div><div class="row"><button class="next" id="again">🔁</button><button class="next" style="background:var(--ocean);box-shadow:0 6px 0 #1f6fae" id="toHome">🏠</button></div>`;
  hint("Короткие раунды лучше длинных. Если ребёнок устал — сделайте перерыв и поиграйте в настоящие игрушки.");
  $("#again").onclick = () => { sfx.tap(); startRound(type, opts); };
  $("#toHome").onclick = () => { sfx.tap(); goHome(); };
}
const STICKERS = ["🦄","🐼","🦋","🌈","🚀","🐳","🦁","🐸","🌟","🍭","🎀","🐞","🐬","🦊","🐧","🌻","🧸","🚂","🐙","🍩","🐥","🦒","🍓","🎈"];

function confetti(e){
  if (S.settings.calm) return;
  const fx = $("#fx"), set = [e, "⭐", "✨", "🎉", e];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("span"); s.textContent = set[i % set.length];
    s.style.left = Math.random() * 100 + "vw"; s.style.animationDelay = Math.random() * .4 + "s"; s.style.fontSize = (26 + Math.random() * 28) + "px";
    fx.appendChild(s); setTimeout(() => s.remove(), 2500);
  }
}
function motionFor(c){
  if (["airplane","helicopter","rocket","bird","sparrow","pigeon","eagle","butterfly","bee","kite","a_birdfly","a_planefly","owl","parrot"].includes(c.id)) return "go-fly";
  if (c.cat === "transport" || ["a_carride","a_boyride","toycar","stroller"].includes(c.id)) return "go-drive";
  if (["ball","balloon","frog","hare","kangaroo","rabbit","a_boyjump","duckie"].includes(c.id)) return "go-bounce";
  if (["farm","wild","small"].includes(c.cat)) return "go-wiggle";
  return "go-pop";
}
function animate(el, cls){ if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function markSaid(btn, text, kind, c){
  btn.onclick = () => {
    sfx.yes();
    S.said.push({t:Date.now(), w:text, k:kind, l:L()});
    if (c) { const p = P(c.id); p.said = (p.said || 0) + 1; }
    save(); btn.classList.add("done"); btn.textContent = "✓ " + text; confetti("🗣️");
  };
}
function nextBtn(ok, delay = 900){
  const b = document.createElement("button"); b.className = "next"; b.textContent = "➡"; b.setAttribute("aria-label", "Дальше");
  b.style.visibility = "hidden"; setTimeout(() => { b.style.visibility = "visible"; }, delay);
  b.onclick = () => { sfx.whoosh(); ok(); };
  return b;
}
function recBtn(c){
  if (!S.settings.rec || !micOk()) return null;
  const b = document.createElement("button"); b.className = "chipbtn"; let rs = null;
  const label = () => { b.textContent = rs ? "⏹️ стоп" : (clipKeys.has(clipKey(c)) ? "⏺️ перезаписать" : "⏺️ мой голос"); };
  label();
  b.onclick = async () => {
    if (rs) { const blob = await rs.stop(); rs = null; if (blob.size > 800) { await DB.set(clipKey(c), blob); clipKeys.add(clipKey(c)); } label(); voiceCard(c); return; }
    try { stopSound(); rs = await startRec(); label(); } catch(e){ b.remove(); }
  };
  return b;
}
