let endBubbles = null;
/* ---------- bubbles: a short calm reward ---------- */
function bubbles(ms){
  return new Promise(res => {
    const box = $("#bubbles"); box.hidden = false;
    let alive = true, popped = 0;
    const scr = current;
    const end = () => { if (!alive) return; alive = false; endBubbles = null; clearInterval(iv); clearTimeout(tm); box.querySelectorAll(".bub").forEach(b => b.remove()); box.hidden = true; res(); };
    const spawn = () => {
      const b = document.createElement("button"), s = 70 + rnd(90);
      b.className = "bub"; b.setAttribute("aria-label", "пузырь");
      b.style.cssText = `width:${s}px;height:${s}px;left:${rnd(Math.max(10, innerWidth - s))}px;top:${innerHeight + 10}px;animation-duration:${6 + Math.random() * 4}s`;
      b.onpointerdown = () => { if (b.classList.contains("popd")) return; b.classList.add("popd"); sfx.bubble(); popped++; setTimeout(() => b.remove(), 260); };
      b.addEventListener("animationend", e => { if (e.animationName === "rise") b.remove(); });
      box.append(b);
    };
    for (let i = 0; i < 4; i++) setTimeout(spawn, i * 250);
    const iv = setInterval(() => { if (current !== scr || !$("#parentBox").hidden) end(); else spawn(); }, 650), tm = setTimeout(end, ms);
    $("#bubDone").onclick = end;
    endBubbles = end;
  });
}

/* ---------- rest timer ---------- */
setInterval(() => {
  const m = S.settings.timer;
  if (!m || current === "start" || current === "rest") return;
  if (Date.now() - sessionStart > m * 60000) { stopSound(); R = null; $("#bubbles").hidden = true; show("rest"); sfx.fanfare(); }
}, 10000);

/* ---------- parent gate ---------- */
function holdButton(btn, fn){
  let tm = 0;
  const start = e => { e.preventDefault(); btn.classList.add("holding"); tm = setTimeout(() => { btn.classList.remove("holding"); fn(); }, 1600); };
  const end = () => { clearTimeout(tm); btn.classList.remove("holding"); };
  btn.addEventListener("pointerdown", start);
  ["pointerup","pointerleave","pointercancel"].forEach(ev => btn.addEventListener(ev, end));
  btn.addEventListener("contextmenu", e => e.preventDefault());
}
holdButton($("#parentBtn"), () => openParent("set"));
holdButton($("#restHold"), () => { sessionStart = Date.now(); goHome(); });

/* ---------- parent panel ---------- */
const seg = (name, options, value) => `<div class="seg" data-seg="${name}">${options.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(v) === String(value)}">${l}</button>`).join("")}</div>`;
const fmtDate = ts => new Date(ts).toLocaleDateString("ru-RU", {day:"numeric", month:"short"});
function dictionary(){
  const words = new Map(), phrases = new Map();
  for (const s of S.said) { const m = s.k === "p" ? phrases : words; const e = m.get(s.w) || {n:0, first:s.t}; e.n++; m.set(s.w, e); }
  return {words, phrases};
}
function openParent(tab){
  stopSound();
  const s = S.settings, {words, phrases} = dictionary();
  const weekAgo = Date.now() - 7 * 864e5;
  const newWeek = [...words.values(), ...phrases.values()].filter(e => e.first > weekAgo).length;
  const tabs = `<div class="tabs"><button data-tab="set" aria-pressed="${tab === "set"}">Настройки</button><button data-tab="dict" aria-pressed="${tab === "dict"}">Словарик</button><button data-tab="tips" aria-pressed="${tab === "tips"}">Советы</button></div>`;
  let body = "";
  if (tab === "set") {
    const prog = [...NOUN_CATS, "actions", "colors"].filter(id => byCat(id).length).map(id => {
      const list = byCat(id), known = list.filter(c => (S.prog[c.id]?.box || 0) >= 2).length, seen = list.filter(c => S.prog[c.id]?.seen).length;
      return `<div class="srow"><label>${esc(catName(id))}</label><div class="pbar"><i style="width:${Math.round(seen / list.length * 100)}%"></i></div><span style="font-size:14px">видела ${seen}/${list.length} · узнаёт ${known}</span></div>`;
    }).join("");
    body = `
      <h3>Игра</h3>
      <div class="srow"><label>Язык слов</label>${seg("lang", [["ru","Русский"],["tj","Тоҷикӣ"]], s.lang)}</div>
      <div class="srow"><label>Подсказки для взрослого</label>${seg("hints", [["true","Да"],["false","Нет"]], s.hints)}</div>
      <div class="srow"><label>Карточек в раунде</label>${seg("roundLen", [[3,"3"],[5,"5"],[8,"8"]], s.roundLen)}</div>
      <div class="srow"><label>Максимум картинок в «Найди»</label>${seg("maxOpts", [[2,"2"],[3,"3"],[4,"4"]], s.maxOpts)}</div>
      <div class="srow"><label>Спокойный режим (меньше анимации)</label>${seg("calm", [["true","Да"],["false","Нет"]], s.calm)}</div>
      <div class="srow"><label>Напомнить отдохнуть через</label>${seg("timer", [[0,"Выкл"],[10,"10 мин"],[15,"15 мин"],[20,"20 мин"]], s.timer)}</div>
      <h3>Голос</h3>
      <div class="srow"><label>Компьютерная озвучка слов</label>${seg("voice", [["true","Вкл"],["false","Выкл"]], s.voice)}</div>
      <p>По умолчанию выключена: слова называете вы. Живой голос взрослого для развития речи полезнее любого компьютерного, а компьютер иногда ставит ударения неправильно.</p>
      <div class="srow"><label>Записать свой голос на карточки</label>${micOk() ? seg("rec", [["true","Вкл"],["false","Выкл"]], s.rec) : `<span style="font-size:14px;color:var(--soft)">микрофон недоступен здесь</span>`}</div>
      <p>${micOk() ? "Включите, и на карточках появится кнопка ⏺️: скажите слово своим голосом, оно будет звучать при нажатии на картинку." : "Запись работает, если открыть игру как сайт (папка kids-abc из репозитория)."}</p>
      <h3>Прогресс</h3>
      ${prog}
      <div class="srow"><label>⭐ ${S.stars} · наклеек ${S.stickers.length}</label><span id="resetWrap"><button class="btn warn" id="resetBtn">Сбросить прогресс</button></span></div>
      <h3>Об игре</h3>
      <p>Картинки созданы нейросетью (Stable Diffusion Turbo). Звуки животных и транспорта: набор ESC-50 (K. Piczak), лицензия CC BY-NC 3.0, только для некоммерческого использования. Таджикские слова переведены автоматически: если увидите ошибку, сообщите.</p>`;
  } else if (tab === "dict") {
    const list = m => [...m.entries()].sort((a, b) => b[1].first - a[1].first);
    body = `
      <p>Нажимайте «🗣 Сказала» на карточке, когда ребёнок произнёс слово (даже не идеально). Так видно, как растёт словарь. Этот список удобно показать логопеду.</p>
      <div class="srow"><label>Слов сказано</label><b style="font-size:22px">${words.size}</b></div>
      <div class="srow"><label>Фраз из двух слов</label><b style="font-size:22px">${phrases.size}</b></div>
      <div class="srow"><label>Новых за 7 дней</label><b style="font-size:22px">${newWeek}</b></div>
      <h3>Фразы</h3><div class="words">${list(phrases).map(([w, e]) => `<span class="ph">${esc(w)} · ${fmtDate(e.first)}</span>`).join("") || "<p>Пока нет. Попробуйте «Кто что делает?» и «Дай, ещё, вот».</p>"}</div>
      <h3>Слова</h3><div class="words">${list(words).map(([w, e]) => `<span>${esc(w)}${e.n > 1 ? " ×" + e.n : ""} · ${fmtDate(e.first)}</span>`).join("") || "<p>Пока нет.</p>"}</div>
      <div class="srow" style="border:0;padding-top:14px"><button class="btn ghost" id="copyDict">Скопировать список</button><span id="copyOk" style="font-size:14px;color:var(--soft)"></span></div>`;
  } else {
    body = `
      <h3>Как играть, чтобы росла речь</h3>
      <p><b>Играйте вместе.</b> Игра — повод поговорить, а не замена разговора. Сидите рядом, показывайте пальцем, называйте.</p>
      <p><b>Ждите.</b> После вопроса считайте про себя до пяти. Пауза даёт ребёнку время собраться и сказать.</p>
      <p><b>Добавляйте одно слово.</b> Сказала «кошка» — ответьте «кошка спит». Сказала «дай» — «дай мяч». Это главный приём для перехода от слов к фразам.</p>
      <p><b>Начинайте со звуков.</b> «Му», «би-би», «ту-ту» повторить легче, чем слово. Звукоподражания — нормальный шаг к словам.</p>
      <p><b>Не требуйте повторить.</b> Хвалите любую попытку. Если слово сказано неправильно, просто повторите правильно, без «скажи правильно».</p>
      <p><b>Переносите в жизнь.</b> Увидели кошку на улице — «Смотри, кошка! Мяу!». Картинки нужны, чтобы узнавать настоящие вещи.</p>
      <h3>Если трудно удерживать внимание</h3>
      <p>Короткие раунды по 3–5 карточек, потом награда и пауза. Если не идёт — «Двигайся!» или «Пузыри», потом снова слова. В «Настройках» можно уменьшить раунд до 3 и включить спокойный режим.</p>
      <p>Экран до 3 лет — недолго и вместе со взрослым: 10–15 минут за раз. Таймер напомнит об отдыхе.</p>
      <p>Обсудите прогресс с логопедом и неврологом: игра помогает заниматься дома, но не заменяет специалиста.</p>`;
  }
  $("#sheet").innerHTML = `<h2>Для родителей</h2>${tabs}${body}<div class="srow" style="border:0;padding-top:14px"><button class="btn ghost" id="fsBtn">⛶ На весь экран</button><button class="btn" id="closeParent">Готово</button></div>`;
  $("#parentBox").hidden = false;
  $("#sheet").querySelectorAll("[data-tab]").forEach(b => b.onclick = () => openParent(b.dataset.tab));
  $("#sheet").querySelectorAll("[data-seg]").forEach(g => g.querySelectorAll("button").forEach(b => b.onclick = () => {
    const k = g.dataset.seg, raw = b.dataset.v;
    S.settings[k] = raw === "true" ? true : raw === "false" ? false : isNaN(+raw) ? raw : +raw;
    if (k === "calm") document.body.classList.toggle("calm", S.settings.calm);
    save(); openParent("set");
  }));
  const rb = $("#resetBtn");
  if (rb) rb.onclick = () => {
    $("#resetWrap").innerHTML = `<button class="btn warn" id="resetYes">Да, сбросить</button> <button class="btn ghost" id="resetNo">Нет</button>`;
    $("#resetYes").onclick = () => { const keep = S.settings; S = defaults(); S.settings = keep; save(); openParent("set"); };
    $("#resetNo").onclick = () => openParent("set");
  };
  const cd = $("#copyDict");
  if (cd) cd.onclick = () => {
    const txt = "Фразы: " + [...phrases.keys()].join(", ") + "\nСлова: " + [...words.keys()].join(", ");
    try { navigator.clipboard.writeText(txt).then(() => { $("#copyOk").textContent = "Скопировано"; }, () => { $("#copyOk").textContent = txt; }); } catch(e){ $("#copyOk").textContent = txt; }
  };
  $("#fsBtn").onclick = () => { try { const p = document.documentElement.requestFullscreen?.(); p && p.catch(() => {}); } catch(e){} };
  $("#closeParent").onclick = () => { $("#parentBox").hidden = true; sessionStart = Date.now(); renderLangs(); goHome(); };
}

document.addEventListener("contextmenu", e => { if (!e.target.closest(".sheet")) e.preventDefault(); });
document.addEventListener("gesturestart", e => e.preventDefault());
