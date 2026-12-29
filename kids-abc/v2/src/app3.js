/* ---------- steps ---------- */
const el = html => { const d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstElementChild; };
const len = () => S.settings.roundLen;
const nounPool = cats => CARDS.filter(c => (cats || NOUN_CATS).includes(c.cat));
const q = s => `<b>«${esc(s)}»</b>`;
const splitPhrase = s => { const a = s.split(" "); return [a[0], a.slice(1).join(" ")]; };

function learnStep(c){
  return ({ok, tok}) => {
    P(c.id).seen++;
    const st = stage(), o = ono(c);
    const hero = el(`<button class="hero kb" aria-label="${esc(word(c))}">${imgTag(c)}</button>`);
    st.append(hero, el(`<div class="word">${esc(word(c))}</div>`));
    if (o) st.append(el(`<div class="ono">${esc(o)}</div>`));
    const row = el(`<div class="row"></div>`), said = el(`<button class="chipbtn said">${t().said}</button>`);
    markSaid(said, word(c), "w", c);
    row.append(said); const rb = recBtn(c); if (rb) row.append(rb); row.append(nextBtn(ok));
    st.append(row);
    const play = () => { animate(hero, motionFor(c)); voiceCard(c); };
    hero.onclick = play; R.replay = play;
    setTimeout(() => { if (alive(tok)) play(); }, 450);
    hint(`Покажите пальцем и назовите: ${q(word(c))}. Подождите 5 секунд — пусть попробует повторить. Сказала часть слова — повторите слово целиком и похвалите.` + (o ? ` Звук ${q(o)} повторить легче, чем слово: начните с него.` : ""));
  };
}

function soundStep(c){
  return ({ok, tok}) => {
    P(c.id).seen++;
    const st = stage(), o = ono(c);
    const hero = el(`<button class="hero" aria-label="${esc(word(c))}">${imgTag(c)}</button>`);
    st.append(hero, el(`<div class="ono">${esc(o)}</div>`), el(`<div class="word" style="font-size:clamp(20px,5vmin,30px)">${esc(word(c))}</div>`));
    const row = el(`<div class="row"></div>`), said = el(`<button class="chipbtn said">${t().said}</button>`);
    markSaid(said, o, "w", c);
    row.append(said, nextBtn(ok, 1500)); st.append(row);
    const play = () => { animate(hero, motionFor(c)); if (hasSnd(c)) playSnd(c.snd); else sfx.pop(); };
    hero.onclick = play; R.replay = play;
    setTimeout(() => { if (alive(tok)) play(); }, 450);
    hint(`Спросите: «Как говорит ${esc(word(c))}?» Скажите сами ${q(o)}, с выражением, и ждите. Любая попытка повторить звук — уже успех.`);
  };
}

function actionStep(c){
  return ({ok, tok}) => {
    P(c.id).seen++;
    const st = stage(), [a, b] = splitPhrase(word(c));
    const hero = el(`<button class="hero kb" aria-label="${esc(word(c))}">${imgTag(c)}</button>`);
    const strip = el(`<div class="strip"><button class="chip">${esc(a)}</button><button class="chip">${esc(b)}</button></div>`);
    st.append(hero, strip);
    [...strip.children].forEach((ch, i) => ch.onclick = () => { sfx.count(i + 2); ch.classList.add("lit"); setTimeout(() => ch.classList.remove("lit"), 700); speak(ch.textContent); });
    const row = el(`<div class="row"></div>`), said = el(`<button class="chipbtn said">${t().saidPh}</button>`);
    markSaid(said, word(c), "p", c);
    row.append(said, nextBtn(ok, 1200)); st.append(row);
    const play = () => { animate(hero, motionFor(c)); voiceCard(c); [...strip.children].forEach((ch, i) => setTimeout(() => { ch.classList.add("lit"); setTimeout(() => ch.classList.remove("lit"), 600); }, 300 + i * 700)); };
    hero.onclick = play; R.replay = play;
    setTimeout(() => { if (alive(tok)) play(); }, 450);
    hint(`Скажите медленно, показывая на фишки: ${q(a + "… " + b)}. Сказала одно слово «${esc(a)}» — добавьте второе: ${q(a + " " + b)}. Так одно слово превращается во фразу.`);
  };
}

// Generic "find the right picture" step. cue: match | sound | text
function findStep(target, pool, cue, text){
  return ({ok, tok}) => {
    const st = stage();
    const n = Math.max(2, Math.min(S.level.find, S.settings.maxOpts, pool.length));
    let others = pool.filter(c => c.id !== target.id && word(c) !== word(target) && (cue !== "sound" || c.snd !== target.snd));
    const far = others.filter(c => c.cat !== target.cat);
    if (n <= 2 && far.length) others = far;
    const opts = shuffle([target, ...shuffle(others).slice(0, n - 1)]);
    const k = S.level.find >= 3 && imgs(target).length > 1 ? 1 : 0;
    let cueEl;
    if (cue === "match") cueEl = el(`<div class="cue"><div class="mini">${imgTag(target, 0)}</div><div class="tx">${esc(t().same)}</div></div>`);
    else if (cue === "sound") cueEl = el(`<div class="cue"><div class="tx">${esc(t().whose)}</div><button class="ibtn" aria-label="Послушать">🔊</button></div>`);
    else cueEl = el(`<div class="cue"><div class="tx">${esc(text)}</div><button class="ibtn" aria-label="Повторить">🔊</button></div>`);
    const grid = el(`<div class="opts n${opts.length}"></div>`);
    st.append(cueEl, grid);
    const replay = () => cue === "sound" ? playSnd(target.snd) : cue === "text" ? speak(text) : sfx.pop();
    R.replay = replay; const rb = cueEl.querySelector(".ibtn"); if (rb) rb.onclick = replay;
    let tries = 0, done = false;
    opts.forEach(o => {
      const b = el(`<button class="opt" aria-label="${esc(word(o))}">${imgTag(o, o.id === target.id ? k : 0)}</button>`);
      b.onclick = async () => {
        if (done) return;
        if (o.id === target.id) {
          done = true; b.classList.add("yes"); sfx.yes(); confetti("⭐");
          const p = P(target.id); p.seen++;
          if (tries === 0) { p.ok++; p.box = Math.min(5, p.box + 1); R.streak = (R.streak || 0) + 1; R.miss = 0;
            if (R.streak >= 3 && S.level.find < 4) { S.level.find++; R.streak = 0; } }
          save();
          if (hasSnd(target) && cue !== "match") await playSnd(target.snd); else await wait(900);
          if (alive(tok)) ok();
        } else {
          sfx.no(); b.classList.add("no"); tries++;
          if (tries === 1) { const p = P(target.id); p.bad++; p.box = Math.max(0, p.box - 1); R.miss = (R.miss || 0) + 1; R.streak = 0;
            if (R.miss >= 2 && S.level.find > 2) { S.level.find--; R.miss = 0; } save(); }
          if (tries >= 2) [...grid.children].forEach(x => { if (x.getAttribute("aria-label") === word(target)) x.classList.add("glow"); });
        }
      };
      grid.append(b);
    });
    if (cue === "sound") setTimeout(() => { if (alive(tok)) replay(); }, 500);
    if (cue === "text") setTimeout(() => { if (alive(tok)) speak(text); }, 300);
    hint(cue === "match" ? `Найди такую же картинку. Когда найдёт — назовите: ${q(word(target))}.`
       : cue === "sound" ? `Послушайте вместе. Спросите: «Кто это?» Когда найдёт — повторите звук и слово: ${q(word(target))}.`
       : `Прочитайте вопрос вслух: ${q(text)}. Ребёнок показывает пальчиком. Ошиблась — правильная картинка подсветится.`);
  };
}

const PIVOTS = {
  ru:[ ["Дай", w => `Дай ${acc(w)}`], ["Ещё", w => `Ещё ${w}`], ["Вот", w => `Вот ${w}`], ["Хочу", w => `Хочу ${acc(w)}`], ["Пока", w => `Пока, ${w}`] ],
  tj:[ ["Деҳ", w => `${w}ро деҳ`], ["Боз", w => `Боз ${w}`], ["Ана", w => `Ана ${w}`], ["Мехоҳам", w => `${w} мехоҳам`], ["Хайр", w => `Хайр, ${w}`] ]
};
const acc = w => /а$/.test(w) ? w.slice(0, -1) + "у" : /я$/.test(w) ? w.slice(0, -1) + "ю" : w;
function pivotStep(i, cats){
  return ({ok, tok}) => {
    const st = stage(), [pv, make] = PIVOTS[L()][i % 5];
    const pool = nounPool(cats).filter(c => !word(c).includes(" "));
    const opts = choose(pool, 3);
    const strip = el(`<div class="strip"><div class="chip lit">${esc(pv)}</div><div class="slot">❔</div></div>`);
    const phrase = el(`<div class="word" style="min-height:1.2em"></div>`);
    const grid = el(`<div class="opts n3"></div>`);
    const row = el(`<div class="row"></div>`);
    st.append(strip, phrase, grid, row);
    let chosen = null;
    opts.forEach(o => {
      const b = el(`<button class="opt" aria-label="${esc(word(o))}">${imgTag(o, 0)}</button>`);
      b.onclick = () => {
        sfx.pop(); chosen = o; P(o.id).seen++;
        const slot = strip.querySelector(".slot"); slot.innerHTML = imgTag(o, 0); animate(slot, "go-pop");
        const text = make(word(o)); phrase.textContent = text; speak(text);
        [...grid.children].forEach(x => x.style.opacity = x === b ? "1" : ".45");
        row.innerHTML = ""; const said = el(`<button class="chipbtn said">${t().saidPh}</button>`);
        markSaid(said, text, "p", o); row.append(said, nextBtn(ok, 600));
        hint(`Скажите вместе: ${q(text)}. Если рядом есть настоящий предмет, дайте его после попытки сказать (даже одно слово). Так ребёнок видит, что слова работают.`);
      };
      grid.append(b);
    });
    hint(`Первое слово ${q(pv)} уже на месте. Пусть ребёнок выберет картинку, что хочет. Потом вместе скажите фразу из двух слов.`);
  };
}

const MOVES = [
  ["hare", "Прыгай как зайка!", "Мисли харгӯш ҷаҳ!", "footsteps"],
  ["bear", "Топай как мишка!", "Мисли хирс пой кӯб!", "footsteps"],
  ["a_birdfly", "Маши крыльями как птичка!", "Мисли парранда бол зан!", "chirping_birds"],
  ["a_kidsclap", "Хлопай в ладоши!", "Каф зан!", "clapping"],
  ["a_babywave", "Помаши ручкой: пока-пока!", "Даст афшон: хайр-хайр!", null],
  ["snake", "Ползи как змейка: ш-ш-ш!", "Мисли мор хаз: ш-ш-ш!", null],
  ["frog", "Прыгай как лягушка: ква!", "Мисли қурбоққа ҷаҳ!", "frog"],
  ["a_girldance", "Покружись!", "Чарх зан!", null],
  ["nose", "Покажи носик!", "Биниатро нишон деҳ!", null],
  ["ears", "Покажи ушки!", "Гӯшҳоятро нишон деҳ!", null],
  ["eyes", "Закрой глазки… и открой!", "Чашмонатро пӯш… ва кушо!", null],
  ["hands", "Подними ручки вверх!", "Дастҳоятро боло бардор!", "clapping"],
  ["a_horserun", "Скачи как лошадка: цок-цок!", "Мисли асп тоз!", "footsteps"],
  ["elephant", "Шагай как слон: топ-топ!", "Мисли фил қадам зан!", "footsteps"],
  ["cat", "Потянись как кошка!", "Мисли гурба кашол шав!", "cat"],
  ["a_babysleep", "Ложись спать… и проснись!", "Хоб кун… ва бедор шав!", "snoring"],
];
function moveStep(m){
  return ({ok, tok}) => {
    const [id, ru, tj, snd] = m, c = BYID[id], st = stage();
    const hero = el(`<div class="hero" style="width:min(100%,46vh,440px)">${c ? imgTag(c) : ""}</div>`);
    const ring = el(`<button class="ring" aria-label="Начать"><b>▶</b></button>`);
    st.append(hero, el(`<div class="word">${esc(L() === "tj" ? tj : ru)}</div>`), ring);
    let running = false;
    const go = async () => {
      if (running) return; running = true;
      if (snd) playSnd(snd);
      const T0 = Date.now(), dur = 8000;
      while (Date.now() - T0 < dur && alive(tok)) {
        const p = (Date.now() - T0) / dur * 100; ring.style.setProperty("--p", p); ring.querySelector("b").textContent = Math.ceil((dur - (Date.now() - T0)) / 1000);
        sfx.drum(); animate(hero, motionFor(c || {cat:""}) === "go-pop" ? "go-bounce" : motionFor(c));
        await wait(600);
      }
      if (!alive(tok)) return;
      ring.style.setProperty("--p", 100); ring.querySelector("b").textContent = "⭐"; sfx.yes(); confetti("⭐");
      st.append(nextBtn(ok, 300));
    };
    ring.onclick = go; hero.onclick = go; R.replay = go;
    hint("Делайте движение вместе с ребёнком и называйте его: «Прыг! Прыг!». Разминка помогает выплеснуть энергию и снова сосредоточиться.");
  };
}

const NUMW = {ru:["один","два","три","четыре","пять","шесть","семь","восемь","девять","десять"], tj:["як","ду","се","чор","панҷ","шаш","ҳафт","ҳашт","нӯҳ","даҳ"]};
function countStep(n, c){
  return ({ok, tok}) => {
    const st = stage(), nw = NUMW[L()];
    const big = el(`<div class="bignum">0</div>`), box = el(`<div class="objs"></div>`);
    st.append(big, box, el(`<div class="word" style="font-size:clamp(20px,5vmin,30px)">${esc(word(c))}</div>`));
    let k = 0;
    for (let i = 0; i < n; i++) {
      const b = el(`<button class="obj" aria-label="${esc(word(c))}">${imgTag(c, i % 2)}<span class="n"></span></button>`);
      b.onclick = () => {
        if (b.classList.contains("done")) { sfx.tap(); return; }
        k++; b.classList.add("done"); b.querySelector(".n").textContent = k; big.textContent = k; sfx.count(k); speak(nw[k - 1]);
        if (k === n) { setTimeout(() => { sfx.yes(); confetti("⭐"); animate(big, "go-bounce"); st.append(nextBtn(ok, 300)); }, 300); }
      };
      box.append(b);
    }
    hint(`Касайтесь каждой картинки по очереди и считайте вслух: ${q(nw.slice(0, n).join(", "))}. В конце скажите: «Всего ${esc(nw[n - 1])}!»`);
  };
}

const GENDER = w => { const x = w.split(" ").pop(); return /[ая]$/.test(x) ? "f" : /[оеё]$/.test(x) ? "n" : /[ыи]$/.test(x) ? "pl" : "m"; };
const ADJ = {big:{m:"большой",f:"большая",n:"большое",pl:"большие"}, small:{m:"маленький",f:"маленькая",n:"маленькое",pl:"маленькие"}};
function sizeStep(c, wantBig){
  return ({ok, tok}) => {
    const w = word(c);
    const text = L() === "tj" ? (wantBig ? `${w}: калонашро нишон деҳ` : `${w}: хурдашро нишон деҳ`) : `Где ${ADJ[wantBig ? "big" : "small"][GENDER(w)]} ${w}?`;
    const st = stage();
    const cue = el(`<div class="cue"><div class="tx">${esc(text)}</div><button class="ibtn" aria-label="Повторить">🔊</button></div>`);
    const grid = el(`<div class="opts n2"></div>`);
    st.append(cue, grid);
    cue.querySelector(".ibtn").onclick = () => speak(text); R.replay = () => speak(text);
    let done = false, tries = 0;
    shuffle([true, false]).forEach(isBig => {
      const b = el(`<button class="opt" aria-label="${isBig ? "big" : "small"}">${imgTag(c, 0, "")}</button>`);
      b.querySelector("img").style.transform = isBig ? "scale(1)" : "scale(.5)";
      b.onclick = async () => {
        if (done) return;
        if (isBig === wantBig) { done = true; b.classList.add("yes"); sfx.yes(); confetti("⭐"); await wait(900); if (alive(tok)) ok(); }
        else { sfx.no(); tries++; animate(b, "go-wiggle"); if (tries >= 2) [...grid.children].forEach(x => { if ((x.getAttribute("aria-label") === "big") === wantBig) x.classList.add("glow"); }); }
      };
      grid.append(b);
    });
    speak(text);
    hint(`Прочитайте: ${q(text)}. Покажите руками: «Большой!» — широко, «маленький» — ладошки близко.`);
  };
}

const ABC = {ru:"АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ", tj:"АБВГҒДЕЁЖЗИӢЙКҚЛМНОПРСТУӮФХҲЧҶШЪЭЮЯ"};
const LETTER_CATS = ["farm","wild","small","fruits","veg","toys","food","transport","clothes","home","nature","body","people"];
function cardForLetter(ch){
  const lo = ch.toLowerCase();
  const cands = CARDS.filter(c => LETTER_CATS.includes(c.cat));
  return cands.find(c => !word(c).includes(" ") && word(c).toLowerCase().startsWith(lo))
      || cands.find(c => word(c).toLowerCase().startsWith(lo))
      || cands.find(c => !word(c).includes(" ") && word(c).toLowerCase().includes(lo)) || null;
}
function letterStep(ch, c){
  return ({ok, tok}) => {
    const st = stage(), lo = ch.toLowerCase();
    st.append(el(`<div class="letter">${esc(ch)}<small>${esc(lo)}</small></div>`));
    let hero = null;
    if (c) {
      hero = el(`<button class="hero" style="width:min(100%,40vh,380px)">${imgTag(c)}</button>`);
      const w = word(c), i = w.toLowerCase().indexOf(lo);
      st.append(hero, el(`<div class="word">${esc(w.slice(0, i))}<span class="hl">${esc(w.slice(i, i + 1))}</span>${esc(w.slice(i + 1))}</div>`));
      hero.onclick = () => { animate(hero, motionFor(c)); voiceCard(c); };
      R.replay = hero.onclick;
    }
    st.append(nextBtn(ok, 900));
    hint(c ? `Назовите букву и слово: ${q(ch)} — ${q(word(c))}. Обведите букву пальчиком вместе с ребёнком.` : `Назовите букву ${q(ch)}. Обведите её пальчиком вместе с ребёнком.`);
  };
}

function halvesStep(c, pool){
  return ({ok, tok}) => {
    const st = stage(), src = imgSrc(c, 0);
    const pz = el(`<div class="pz"><div class="l"></div><div class="r empty"></div></div>`);
    pz.querySelector(".l").style.backgroundImage = `url(${src})`;
    const others = shuffle(pool.filter(x => x.id !== c.id && x.cat === c.cat)).slice(0, Math.max(1, Math.min(2, S.level.find - 1)));
    const opts = shuffle([c, ...others]);
    const grid = el(`<div class="opts n${opts.length}"></div>`);
    st.append(pz, grid);
    let tries = 0, done = false;
    opts.forEach(o => {
      const b = el(`<button class="opt halfopt" aria-label="${esc(word(o))}"><div></div></button>`);
      b.firstElementChild.style.backgroundImage = `url(${imgSrc(o, 0)})`;
      b.onclick = async () => {
        if (done) return;
        if (o.id === c.id) {
          done = true; const r = pz.querySelector(".r"); r.classList.remove("empty"); r.style.backgroundImage = `url(${src})`;
          b.classList.add("yes"); sfx.yes(); confetti("⭐"); animate(pz, "go-pop"); P(c.id).seen++; save();
          st.append(el(`<div class="word">${esc(word(c))}</div>`)); voiceCard(c);
          hint(`Получилось! Назовите: ${q(word(c))}. Проведите пальчиком по целой картинке.`);
          st.append(nextBtn(ok, 600));
        } else { sfx.no(); b.classList.add("no"); if (++tries >= 2) [...grid.children].forEach(x => { if (x.getAttribute("aria-label") === word(c)) x.classList.add("glow"); }); }
      };
      grid.append(b);
    });
    hint("Картинка разрезана пополам. Спросите: «Где вторая половинка?» Ребёнок выбирает кусочек справа.");
  };
}

const SHAPES = [
  ["circle", "круг", "доира", '<circle cx="50" cy="50" r="40"/>'],
  ["square", "квадрат", "мураббаъ", '<rect x="12" y="12" width="76" height="76" rx="4"/>'],
  ["triangle", "треугольник", "секунҷа", '<polygon points="50,8 92,88 8,88"/>'],
  ["star", "звезда", "ситора", '<polygon points="50,6 61,38 95,38 67,58 78,91 50,71 22,91 33,58 5,38 39,38"/>'],
  ["heart", "сердечко", "дил", '<path d="M50 88 C10 60 4 34 22 20 C36 9 48 18 50 28 C52 18 64 9 78 20 C96 34 90 60 50 88Z"/>'],
  ["oval", "овал", "байзашакл", '<ellipse cx="50" cy="50" rx="42" ry="28"/>'],
];
const SHAPE_COLORS = ["#ff6f5b", "#2f95e6", "#3fb56f", "#ffc845", "#7d68e8", "#f0508a"];
function shapeStep(target){
  return ({ok, tok}) => {
    const st = stage(), name = s => L() === "tj" ? s[2] : s[1];
    const n = Math.max(2, Math.min(S.level.find, S.settings.maxOpts));
    const opts = shuffle([target, ...sub(SHAPES.filter(s => s !== target), n - 1)]);
    const text = t().where(name(target));
    const cue = el(`<div class="cue"><div class="tx">${esc(text)}</div><button class="ibtn" aria-label="Повторить">🔊</button></div>`);
    const grid = el(`<div class="opts n${opts.length}"></div>`);
    st.append(cue, grid); cue.querySelector(".ibtn").onclick = () => speak(text); R.replay = () => speak(text);
    let done = false, tries = 0;
    const colors = shuffle(SHAPE_COLORS);
    opts.forEach((o, i) => {
      const b = el(`<button class="opt" aria-label="${esc(name(o))}"><svg viewBox="0 0 100 100" width="80%" height="80%" fill="${colors[i]}">${o[3]}</svg></button>`);
      b.onclick = async () => {
        if (done) return;
        if (o === target) { done = true; b.classList.add("yes"); sfx.yes(); confetti("⭐"); await wait(900); if (alive(tok)) ok(); }
        else { sfx.no(); b.classList.add("no"); if (++tries >= 2) [...grid.children].forEach(x => { if (x.getAttribute("aria-label") === name(target)) x.classList.add("glow"); }); }
      };
      grid.append(b);
    });
    speak(text);
    hint(`Прочитайте: ${q(text)}. Обведите фигуру пальчиком и найдите такую же дома: круглая тарелка, квадратная коробка.`);
  };
}

/* ---------- plans: which steps make a round ---------- */
const soundPool = () => CARDS.filter(c => ono(c) && c.cat !== "actions");
const whosePool = () => { const seen = new Set(); return shuffle(CARDS.filter(c => hasSnd(c) && ["farm","wild","small","transport","home","nature","people"].includes(c.cat))).filter(c => !seen.has(c.snd) && seen.add(c.snd)); };
const COUNTABLE = ["apple","pear","banana","orange","mandarin","strawberry","lemon","peach","apricot","plum","pomegranate","mango","avocado","coconut","walnut","tomato","carrot","cucumber","pumpkin","eggplant","pepper","potato","onion","mushroom","cabbage","ball","teddy","toycar","duckie","balloon","pyramid","doll","drum","robot","rattle","spintop","guitar","toytrain"];
const sub = (arr, n) => shuffle(arr).slice(0, n);
const avail = ids => ids.filter(id => byCat(id).length);
const catsWith = f => [...new Set(CARDS.filter(f).map(c => c.cat))];
const PLANS = {
  words:{ build:o => choose(nounPool(o.cats), len()).map(c => c.cat === "actions" ? actionStep(c) : learnStep(c)) },
  match:{ build:o => { const pool = nounPool(o.cats); return choose(pool, len()).map(c => findStep(c, pool, "match")); } },
  show:{ build:o => { const all = nounPool(o.cats), seen = all.filter(c => S.prog[c.id]?.seen), p = seen.length >= 4 ? seen : all;
                      return choose(p, len()).map(c => findStep(c, p, "text", t().where(word(c)))); } },
  sounds:{ cats:o => (o.cats = sub(catsWith(c => ono(c) && c.cat !== "actions"), 3)),
           build:o => choose(soundPool().filter(c => o.cats.includes(c.cat)), len()).map(soundStep) },
  whose:{ cats:o => (o.cats = ["farm", ...sub(catsWith(c => hasSnd(c) && !["farm","actions","food","toys","clothes","colors","veg","fruits"].includes(c.cat)), 2)]),
          build:o => { const pool = whosePool().filter(c => o.cats.includes(c.cat)); return choose(pool, len()).map(c => findStep(c, pool, "sound")); } },
  actions:{ cats:() => ["actions"], build:() => { const pool = byCat("actions"); return choose(pool, len()).map((c, i) => i % 2 && S.level.find >= 2 ?
              findStep(c, pool, "text", (L() === "tj" ? "Кӣ " : "Кто ") + splitPhrase(word(c))[1] + "?") : actionStep(c)); } },
  pivot:{ cats:o => (o.cats = sub(avail(["fruits","food","toys","clothes","home"]), 2)), build:o => Array.from({length:len()}, (_, i) => pivotStep(i + rnd(5), o.cats)) },
  move:{ cats:o => { o.moves = sub(MOVES.filter(m => BYID[m[0]]), 4); return [...new Set(o.moves.map(m => BYID[m[0]].cat))]; }, build:o => o.moves.map(moveStep) },
  count:{ cats:o => (o.cats = sub(avail(["fruits","toys","veg"]), 1)), build:o => { const lv = S.level.count, pool = nounPool(o.cats).filter(c => COUNTABLE.includes(c.id));
            return pool.length ? Array.from({length:len()}, (_, i) => countStep(Math.max(1, Math.min(10, lv - 2 + (i % 3))), pick(pool))) : []; },
          finish:() => { S.level.count = Math.min(10, S.level.count + 1); } },
  halves:{ build:o => { const pool = nounPool(o.cats); return choose(pool, len()).map(c => halvesStep(c, pool)); } },
  shapes:{ cats:() => [], build:() => Array.from({length:len()}, () => shapeStep(pick(SHAPES))) },
  colors:{ cats:() => ["colors"], build:() => { const pool = byCat("colors"); return choose(pool, len()).map(c => findStep(c, pool, "text", t().where(word(c)))); } },
  size:{ cats:o => (o.cats = sub(avail(["toys","farm","fruits"]), 1)), build:o => choose(nounPool(o.cats), len()).map(c => sizeStep(c, Math.random() < .5)) },
  letters:{ cats:o => { const a = ABC[L()], s = (S.level.letter || 0) % a.length; o.letters = Array.from({length:len()}, (_, i) => a[(s + i) % a.length]);
                        o.lc = o.letters.map(cardForLetter); return [...new Set(o.lc.filter(Boolean).map(c => c.cat))]; },
            build:o => o.letters.map((ch, i) => letterStep(ch, o.lc[i])),
            finish:() => { S.level.letter = ((S.level.letter || 0) + len()) % ABC[L()].length; } },
};
