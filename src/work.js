  /* ---------- рабочее место барбера ---------- */
  const P = { home: '<path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500V14h-5v6.500H5a1 1 0 0 1-1-1z"/>', ppl: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500c.6-3.700 3-5.500 6.500-5.500s5.900 1.800 6.500 5.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.500 3.500 5"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', calp: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4M12 12.500v5M9.500 15h5"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', ok: '<circle cx="12" cy="12" r="8.500"/><path d="M8.300 12.300l2.600 2.600 4.800-5.300"/>', chk: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>', go: '<path d="M9.500 5l6.500 7-6.500 7"/>', dots: '<circle cx="5" cy="12" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="19" cy="12" r="1.700"/>', bars: '<path d="M5 20v-7h3.500v7zM10.300 20V5h3.500v15zM15.500 20V9.500H19V20z"/>', scis: '<circle cx="6.500" cy="17.500" r="2.700"/><circle cx="17.500" cy="17.500" r="2.700"/><path d="M8.200 15.300L17 4M15.800 15.300L7 4"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.500l3.500 2"/>', pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500z"/>', card: '<rect x="3" y="5.500" width="18" height="13" rx="3"/><path d="M3 10h18"/>', plus: '<path d="M12 5v14M5 12h14"/>', out: '<path d="M14 4H5v16h9M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500"/>' };
  const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
  const TABS = [['home', 'Главная', 'home'], ['ppl', 'Клиенты', 'clients'], ['cal', 'Расписание', 'sched'], ['set', 'Настройки', 'settings']];
  const LOGO = document.querySelector('.card .logo').innerHTML;
  const W = { tab: 'home', day: '', bar: -1, q: '', all: false };
  const plural = (n, a, b, c) => { const x = n % 10, y = n % 100; return n + ' ' + (x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : c); };
  const som = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' сом';
  const ava = (n, img) => `<span class="av" aria-hidden="true">${img ? `<img src="${esc(img)}" alt="">` : esc((n || '?').trim()[0].toUpperCase())}</span>`;
  const real = () => S.books.filter(b => !b.block), past = b => { const n = now(); return b.date < n.date || b.date === n.date && b.end <= n.min; };
  const done = b => b.status === 'done' || !b.status && past(b); // прошло и не отмечено «не пришёл»: значит, подстригли
  const inChair = b => { const n = now(); return !b.status && b.date === n.date && b.start <= n.min && b.end > n.min; };
  const byTime = (a, b) => a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1;
  const who = b => (b.tel || '').replace(/\D/g, '').slice(-9) || b.name.trim().toLowerCase();
  const clients = () => { const m = new Map(); real().sort(byTime).forEach(b => { const c = m.get(who(b)) || { key: who(b), first: b.date, list: [] }; c.name = b.name; c.tel = b.tel || c.tel; c.list.push(b); m.set(c.key, c); }); return [...m.values()]; };
  const status = b => b.status === 'noshow' ? ['r', 'Не пришёл'] : done(b) ? ['g', 'Готово'] : inChair(b) ? ['w', 'В кресле'] : ['', 'Ожидает'];
  const pill = b => { const [c, t] = status(b); return `<span class="pill ${c}">${t}</span>`; };

  // наполненный пример: даты всегда считаются от сегодняшнего дня
  function sample() {
    const s = { ...fresh(), demo: now().date, in: true, hOk: true, week: [1, 1, 1, 1, 1, 1, 1], acc: { name: 'Ибрагим', tel: '0555 00 00 00', mail: 'primer@gmail.com' }, shop: { name: 'Barber Ibragim', addr: 'Кара-Суу, ул. Ленина, 24', mark: '' }, svc: SAMPLE.svc.map(x => ({ ...x })) };
    const N = ['Азамат', 'Данияр', 'Руслан', 'Бектур', 'Ислам', 'Тимур', 'Нурлан', 'Эрлан', 'Бекзат', 'Улан', 'Адилет', 'Санжар', 'Мирлан', 'Айбек', 'Темирлан', 'Самат', 'Кубат', 'Эмир'], V = [[['Мужская стрижка'], 500, 45], [['Мужская стрижка', 'Борода'], 800, 75], [['Детская стрижка'], 350, 30]];
    let k = 0; const put = (d, t, by) => { const v = V[[0, 1, 0, 0, 2][k % 5]], start = Core.toMin(t); s.books.push({ id: uid(), date: Core.addDays(s.demo, d), start, end: start + v[2], name: N[k * 7 % 18], tel: '07001122' + String(10 + k * 7 % 18), items: v[0], price: v[1], by, seen: !by }); k++; };
    [3, 4, 5, 4, 3, 5, 6, 4, 5].forEach((c, i) => ['09:30', '11:00', '14:00', '15:30', '17:00', '18:30'].slice(0, c).forEach(t => put(i - 9, t)));
    ['09:30', '11:00', '14:00', '15:30', '17:00', '18:30'].forEach((t, i) => put(0, t, i === 3 || i === 4 ? 'site' : ''));
    ['10:00', '12:00', '14:30'].forEach(t => put(1, t)); put(2, '11:00');
    s.rates = [5, 5, 5, 4, 5, 5, 5, 5, 5, 5]; return s;
  }

  const spark = a => { const mx = Math.max(...a), mn = Math.min(...a); if (mx === mn) return ''; const p = a.map((v, i) => [2 + i * 58 / (a.length - 1), 27 - (v - mn) / (mx - mn) * 24]); return `<svg class="sp" viewBox="0 0 62 30" aria-hidden="true"><path d="M${p[0]}${p.slice(1).map((q, i) => { const o = p[i], m = (o[0] + q[0]) / 2; return `C${m} ${o[1]} ${m} ${q[1]} ${q}`; }).join('')}"/></svg>`; };
  const last7 = f => Array.from({ length: 7 }, (_, i) => f(Core.addDays(now().date, i - 6)));
  const diff = n => n ? `<em class="${n < 0 ? 'dn' : ''}">${n > 0 ? '↑ +' : '↓ −'}${Math.abs(n)}</em>` : '<em></em>';
  const row = (b, d) => `<div class="rw">${ava(b.name)}<span><b>${esc(b.name)}</b><small><i>${d ? day(b.date) + ', ' : ''}${Core.toTime(b.start)}</i><br>${esc(b.items.join(' + '))}</small></span>${pill(b)}<button class="dots" data-b="${b.id}" aria-label="Действия: ${esc(b.name)}">${ic('dots')}</button></div>`;
  const line = (i, t, s, go) => `<button class="rw" data-sheet="${go}">${ic(i)}<span><b>${t}</b><small>${esc(s)}</small></span>${ic('go')}</button>`;

  const TAB = {
    home() {
      const t = now().date, y = Core.addDays(t, -1), r = real(), cl = clients(), on = d => r.filter(b => b.date === d).length, dn = d => r.filter(b => b.date === d && done(b)).length;
      const next = r.filter(b => !b.status && !past(b)).sort(byTime).slice(0, 3), prev = r.filter(done).sort(byTime).reverse().slice(0, 3);
      const mon = Core.addDays(t, -Core.weekday(t)), wk = WD.map((_, i) => r.filter(b => b.date === Core.addDays(mon, i) && b.status !== 'noshow')), mx = Math.max(1, ...wk.map(l => l.length)), td = Core.weekday(t); if (W.bar < 0) W.bar = td;
      const fresh_ = r.filter(b => b.by === 'site' && !b.seen).length, rate = S.rates.length ? (S.rates.reduce((a, n) => a + n, 0) / S.rates.length).toFixed(1) : '';
      const need = [!S.svc.some(s => s.on && s.price) && line('scis', 'Поставьте цены', 'Стрижка, борода и другое', 'svc'), !S.shop.addr && line('pin', 'Напишите адрес', 'Где вас найти', 'shop'), !S.hOk && line('clock', 'Проверьте дни и часы', `Сейчас стоит ${hoursText()}`, 'hours')].filter(Boolean);
      const stat = (i, n, t, d, sp, go) => `<button class="box stat" data-tab="${go}">${ic(i)}<b>${n}</b>${diff(d)}<small>${t}</small>${spark(sp)}</button>`;
      return `<div class="top"><img src="hall-phone.jpg" alt=""><div class="bar"><span class="logo">${LOGO}</span><span class="nm"><b>main</b> barber</span><button class="bell" data-sheet="news" aria-label="Новые записи: ${fresh_}">${ic('bell')}${fresh_ ? `<b>${fresh_}</b>` : ''}</button><button class="av" data-tab="settings" aria-label="Мои данные">${S.photo ? `<img src="${esc(S.photo)}" alt="">` : esc((S.acc.name || 'М')[0].toUpperCase())}</button></div><div class="hi"><h1>Привет${S.acc.name ? ', ' + esc(S.acc.name) : ''}!</h1><p>Хорошего рабочего дня</p></div></div>
${need.length ? `<div class="box list steps"><h2>Чтобы клиенты могли записаться</h2>${need.join('')}</div>` : ''}
<div class="stats">${stat('ppl', cl.length, 'Всего клиентов', cl.filter(c => c.first > Core.addDays(t, -7) && c.first <= t).length, last7(d => cl.filter(c => c.first <= d).length), 'clients')}${stat('cal', on(t), 'Сегодня записано', on(t) - on(y), last7(on), 'sched')}${stat('ok', dn(t), 'Сделано сегодня', 0, last7(dn), 'sched')}<div class="box stat">${ic('star')}<b>${rate || '–'}</b><em></em><small>${rate ? 'Рейтинг' : 'Оценок пока нет'}</small></div></div>
<button class="gold" data-sheet="add">${ic('calp')}Записать клиента<span class="ar">${ic('go')}</span></button>
<div class="cols"><div class="box list"><div class="hd">${ic('cal')}<h2>Ближайшие записи</h2><button class="more" data-tab="sched">Все записи →</button></div>${next.map(b => row(b, 1)).join('') || '<p class="empty">Здесь появятся ваши клиенты</p>'}</div>
<div class="two"><div class="box"><div class="hd"><h2>Статистика за неделю</h2></div><p class="wk">${WD[W.bar]}: ${plural(wk[W.bar].length, 'запись', 'записи', 'записей')}, ${som(sum(wk[W.bar], 'price'))}</p><div class="bars">${WD.map((d, i) => `<button data-bar="${i}" class="${i === td ? 'td' : ''}" aria-pressed="${i === W.bar}" aria-label="${d}: ${wk[i].length}"><i style="height:${Math.round(wk[i].length / mx * 92)}px"></i>${d}</button>`).join('')}</div></div>
<div class="box"><div class="hd"><h2>Последние клиенты</h2></div><div style="margin-top:6px">${prev.map(b => `<div class="mini">${ava(b.name)}<span><b>${esc(b.name)}</b><small>${b.date === t ? 'сегодня' : b.date === y ? 'вчера' : day(b.date)}, ${Core.toTime(b.start)}</small></span>${ic('chk')}</div>`).join('') || '<p class="empty" style="border:0">Пока никого</p>'}</div></div></div></div>`;
    },
    clients() {
      const q = W.q.trim().toLowerCase(), qd = q.replace(/\D/g, ''), all = clients(), l = all.filter(c => !q || c.name.toLowerCase().includes(q) || qd && (c.tel || '').replace(/\D/g, '').includes(qd)).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
      return `<div class="ph1"><h1>Клиенты</h1><span style="color:var(--mu)">${all.length}</span></div><div class="nar"><div class="fld" style="margin:0 0 12px"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg><input id="cq" placeholder="Имя или телефон" aria-label="Найти клиента" value="${esc(W.q)}"></div><div class="box list">${l.map(c => { const n = c.list.filter(done).length, nx = c.list.find(b => !b.status && !past(b)); return `<button class="rw" data-c="${esc(c.key)}">${ava(c.name)}<span><b>${esc(c.name)}</b><small>${n ? 'Был ' + plural(n, 'раз', 'раза', 'раз') : 'Ещё не был'}${nx ? `. Придёт ${day(nx.date).toLowerCase()} в ${Core.toTime(nx.start)}` : ''}</small></span>${ic('go')}</button>`; }).join('') || `<p class="empty" style="border:0">${q ? 'Никого не нашли' : 'Клиенты появятся после первой записи'}</p>`}</div></div>`;
    },
    sched() {
      const n = now(); if (!W.day || W.day < n.date) W.day = n.date;
      const on = S.week[Core.weekday(W.day)], L = S.books.filter(b => b.date === W.day).map(b => ({ ...b, k: b.block ? 'block' : 'b' }));
      if (on) { // свободные промежутки между записями
        if (S.bF && S.bT && !L.some(b => b.start < Core.toMin(S.bT) && b.end > Core.toMin(S.bF))) L.push({ k: 'lunch', start: Core.toMin(S.bF), end: Core.toMin(S.bT) });
        let c = Core.toMin(S.from); if (W.day === n.date) c = Math.max(c, Math.ceil(n.min / 15) * 15); const gaps = [];
        L.filter(b => b.status !== 'noshow').sort((a, b) => a.start - b.start).forEach(b => { if (b.start - c >= 30) gaps.push([c, b.start]); c = Math.max(c, b.end); });
        if (Core.toMin(S.to) - c >= 30) gaps.push([c, Core.toMin(S.to)]); gaps.forEach(([start, end]) => L.push({ k: 'free', start, end }));
      }
      L.sort((a, b) => a.start - b.start); const g = L.filter(b => b.k === 'b' && b.status !== 'noshow'), T = Core.toTime;
      return `<div class="ph1"><h1>Расписание</h1><button class="more" data-sheet="hours">Мои часы</button></div><div class="nar sch"><div class="days">${Array.from({ length: Core.DAYS_AHEAD }, (_, i) => Core.addDays(n.date, i)).map(d => { const c = real().filter(b => b.date === d && b.status !== 'noshow').length; return `<button data-day="${d}" aria-pressed="${d === W.day}">${d === n.date ? 'сегодня' : WD[Core.weekday(d)]}<b>${+d.slice(8)}</b>${c || (S.week[Core.weekday(d)] ? 'пусто' : 'вых.')}</button>`; }).join('')}</div>
<div class="hd"><h2>${day(W.day)}</h2><span style="color:var(--mu)">${plural(g.length, 'запись', 'записи', 'записей')}, ${som(sum(g, 'price'))}</span></div><div class="box list">${L.map(b => b.k === 'b' ? `<div class="rw ${done(b) || b.status ? 'past' : ''}"><time>${T(b.start)}</time><span><b>${esc(b.name)}</b><small>${esc(b.items.join(' + '))}, ${som(b.price)}</small></span>${pill(b)}<button class="dots" data-b="${b.id}" aria-label="Действия: ${esc(b.name)}">${ic('dots')}</button></div>` : b.k === 'free' ? `<button class="free" data-free="${b.start}"><time>${T(b.start)}</time><span>Свободно до ${T(b.end)}</span>${ic('plus')}</button>` : `<div class="rw hatch" style="min-height:50px"><time>${T(b.start)}</time><span style="color:var(--mu)">${b.k === 'lunch' ? 'Обед' : 'Закрыто'} до ${T(b.end)}</span>${b.k === 'block' ? `<button class="more" data-open="${b.id}">Открыть</button>` : ''}</div>`).join('') || `<p class="empty" style="border:0">${on ? 'На сегодня всё' : 'Выходной'}</p>`}</div>
<div class="bt2"><button class="ln" data-sheet="block">${ic('clock')}Закрыть время</button><button class="gold" data-sheet="add">${ic('plus')}Записать</button></div></div>`;
    },
    settings() {
      const p = S.svc.filter(s => s.on && s.price).map(s => `${s.name} ${s.price}`).join(', ');
      return `<div class="ph1"><h1>Настройки</h1></div><div class="nar"><div class="box me">${ava(S.acc.name, S.photo)}<div><b>${esc(S.acc.name)}</b><small>${esc(S.acc.mail)}</small><label><input type="file" id="ph" accept="image/*">${S.photo ? 'Поменять фото' : 'Поставить фото'}</label></div></div><div class="box list">${line('scis', 'Услуги и цены', p || 'Ещё не указаны', 'svc')}${line('clock', 'Дни и часы', hoursText(), 'hours')}${line('pin', 'Адрес и название', [S.shop.name, S.shop.addr].filter(Boolean).join(', ') || 'Ещё не указаны', 'shop')}${line('qr', 'Мой QR-код', 'Клиенты записываются по нему', 'ready')}${line('card', 'Подписка', 'Сейчас бесплатно', 'sub')}</div><button class="ln red" id="out" style="margin-top:12px">${ic('out')}Выйти</button></div>`;
    }
  };
  function hoursText() { const d = S.week.map((v, i) => v ? i : -1).filter(i => i >= 0); return (d.length === 7 ? 'Каждый день' : d.length > 2 && d[d.length - 1] - d[0] === d.length - 1 ? `${WD[d[0]]}–${WD[d[d.length - 1]]}` : d.map(i => WD[i]).join(', ')) + `, ${S.from}–${S.to}`; }

  function work(t, anim = true) {
    if (S.demo && S.demo !== now().date) { const k = S; S = sample(); S.photo = k.photo; save(); }
    view = 'work'; W.tab = t; $('work').hidden = false; document.body.classList.add('in-work'); document.body.classList.remove('deep'); document.body.dataset.view = 'work';
    const x = document.querySelector('#wv .days')?.scrollLeft; $('wv').innerHTML = `<div class="${anim ? 'wv' : ''}">${TAB[t]()}</div>`;
    const ds = document.querySelector('#wv .days'); if (ds && x) ds.scrollLeft = x;
    $('tb').querySelectorAll('button').forEach(b => b.remove());
    $('tb').insertAdjacentHTML('beforeend', TABS.map(([i, n, k]) => `<button data-tab="${k}" ${k === t ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join(''));
    if (anim) { scrollTo(0, 0); }
  }
  let tt; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };

  /* окна снизу */
  const A = { ids: [], date: '', start: null, kd: '' };
  const HEAD = { svc: 'Услуги и цены', hours: 'Дни и часы', shop: 'Адрес и название', ready: 'Мой QR-код', add: 'Записать клиента', block: 'Закрыть время', news: 'Новые записи', sub: 'Подписка' };
  const close = () => { $('dlg').close(); view = 'work'; };
  function sheet(id, html, title) {
    document.querySelectorAll('#dlg .sh').forEach(e => e.hidden = true);
    const k = html == null ? id : 'any'; if (html != null) $('any').innerHTML = html;
    $(k).hidden = false; view = k; $('dT').textContent = title || HEAD[id]; err(''); draw[id] && draw[id](); $('dlg').querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
    if (!$('dlg').open) $('dlg').showModal(); $('dlg').scrollTop = 0; $('dT').focus({ preventScroll: true });
  }
  const saved = t => { close(); work(W.tab, false); toast(t || 'Сохранено'); };
  const strip = (cur, f) => Array.from({ length: Core.DAYS_AHEAD }, (_, i) => Core.addDays(now().date, i)).map(d => `<button type="button" data-d="${d}" aria-pressed="${d === cur}" ${f && !f(d) ? 'disabled' : ''}>${d === now().date ? 'сегодня' : WD[Core.weekday(d)]}<b>${+d.slice(8)}</b>${MON[+d.slice(5, 7) - 1].slice(0, 3)}</button>`).join('');
  const aSvc = () => S.svc.filter(s => A.ids.includes(s.id));
  // барбер может записать и того, кто уже пришёл: время с ближайшего получаса
  const aSlots = d => { const n = now(); return Core.freeSlots({ ...cfg(S), step: 15 }, busy(S), d, sum(aSvc(), 'dur') || 30, { date: n.date, min: n.min - 45 }); };
  draw.add = () => {
    $('aS').innerHTML = S.svc.filter(s => s.on && s.price).map(s => `<button type="button" class="pick" data-id="${esc(s.id)}"><span class="ck" aria-pressed="${A.ids.includes(s.id)}"></span><span><b>${esc(s.name)}</b><small>${+s.dur} минут</small></span><em>${som(s.price)}</em></button>`).join('');
    const free = d => aSlots(d).length, ds = Array.from({ length: Core.DAYS_AHEAD }, (_, i) => Core.addDays(now().date, i)); if (!A.date || !free(A.date)) A.date = ds.find(free) || ds[0];
    const f = aSlots(A.date); if (!f.includes(A.start)) A.start = null; const x = $('aD').scrollLeft; $('aD').innerHTML = strip(A.date, free); $('aD').scrollLeft = x;
    $('aT').innerHTML = f.map(m => `<button type="button" data-m="${m}" aria-pressed="${m === A.start}">${Core.toTime(m)}</button>`).join('') || '<p class="hint">Свободного времени нет</p>';
  };
  draw.block = () => { A.kd = A.kd || now().date; $('kD').innerHTML = strip(A.kd); };
  const openAdd = (date, start, c) => { if (!S.svc.some(s => s.on && s.price)) { sheet('svc'); return err('Сначала поставьте цены, потом можно записывать'); } const f = S.svc.find(s => s.on && s.price); Object.assign(A, { ids: [f.id], date: date || '', start: start ?? null }); $('aName').value = c ? c.name : ''; $('aTel').value = c && c.tel || ''; sheet('add'); };
  $('aS').onclick = e => { const b = e.target.closest('.pick'); if (!b) return; const id = b.dataset.id; A.ids = A.ids.includes(id) ? A.ids.filter(x => x !== id) : [...A.ids, id]; draw.add(); err(''); };
  $('aD').onclick = e => { const b = e.target.closest('button'); if (b) { A.date = b.dataset.d; A.start = null; draw.add(); } };
  $('aT').onclick = e => { const b = e.target.closest('button'); if (b) { A.start = +b.dataset.m; draw.add(); err(''); } };
  $('kD').onclick = e => { const b = e.target.closest('button'); if (b) { A.kd = b.dataset.d; draw.block(); } };
  on('add', () => {
    if (!A.ids.length) return err('Выберите услугу'); if (A.start == null) return err('Выберите время');
    if (!check(['aName', v => v.trim().length > 1, 'Напишите имя клиента'], ['aTel', v => !v.trim() || phone(v), 'Проверьте номер телефона'])) return;
    if (!aSlots(A.date).includes(A.start)) { draw.add(); return err('Это время уже занято. Выберите другое'); }
    S.books.push({ id: uid(), date: A.date, start: A.start, end: A.start + sum(aSvc(), 'dur'), name: $('aName').value.trim(), tel: $('aTel').value.trim(), items: aSvc().map(s => s.name), price: sum(aSvc(), 'price'), seen: true });
    save(); saved(`${$('aName').value.trim()}: ${day(A.date).toLowerCase()} в ${Core.toTime(A.start)}`);
  });
  on('block', () => {
    const f = $('kF').value, t = $('kT').value; if (!f || !t || t <= f) return err('Конец должен быть позже начала');
    const a = Core.toMin(f), b = Core.toMin(t), x = busy(S).find(r => r.date === A.kd && a < r.end && b > r.start); if (x) return err(x.block ? 'Это время уже закрыто' : `В это время записан ${x.name}, ${Core.toTime(x.start)}`);
    S.books.push({ id: uid(), block: true, date: A.kd, start: a, end: b, name: 'Закрыто', items: [], price: 0 }); save(); W.day = A.kd; saved('Время закрыто');
  });
  const actions = b => { const call = b.tel ? `<a class="ln" style="color:inherit;text-decoration:none" href="tel:${esc(b.tel.replace(/[^\d+]/g, ''))}">Позвонить, ${esc(b.tel)}</a>` : '';
    sheet('act', `<p style="color:#cfc8c0">${day(b.date)}, ${Core.toTime(b.start)}–${Core.toTime(b.end)}<br>${esc(b.items.join(' + '))}, ${som(b.price)}</p>${b.status !== 'done' && !(done(b)) ? `<button class="go" data-st="done" data-id="${b.id}">Готово</button>` : ''}${b.status !== 'noshow' ? `<button class="ln" data-st="noshow" data-id="${b.id}">Не пришёл</button>` : `<button class="ln" data-st="" data-id="${b.id}">Вернуть запись</button>`}${call}${!done(b) ? `<button class="ln red" data-st="del" data-id="${b.id}">Отменить запись</button>` : ''}`, b.name); };
  const open2 = id => {
    if (id === 'add') return openAdd(W.tab === 'sched' ? W.day : '');
    if (id === 'block') { A.kd = W.tab === 'sched' ? W.day : ''; $('kF').value = $('kT').value = ''; }
    if (id === 'sub') return sheet(id, '<p style="color:#cfc8c0">Сейчас всё бесплатно. Когда пробное время закончится, здесь можно будет оплатить подписку.</p>');
    if (id === 'news') { const l = real().filter(b => b.by === 'site').sort(byTime).filter(b => !past(b)); sheet(id, l.map(b => row(b, 1)).join('') || '<p style="color:#cfc8c0;padding-bottom:8px">Здесь будут клиенты, которые записались сами по QR-коду</p>'); real().forEach(b => b.seen = true); save(); return work(W.tab, false), view = 'any'; }
    sheet(id);
  };
  $('dX').onclick = close; $('dlg').addEventListener('close', () => { if (!$('work').hidden) view = 'work'; });
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) close(); });
  document.addEventListener('click', e => {
    const q = a => e.target.closest(`#work [${a}],#dlg [${a}]`); let b;
    if (b = q('data-tab')) return work(b.dataset.tab);
    if (b = q('data-sheet')) return open2(b.dataset.sheet);
    if (b = q('data-bar')) { W.bar = +b.dataset.bar; return work('home', false); }
    if (b = q('data-day')) { W.day = b.dataset.day; return work('sched', false); }
    if (b = q('data-free')) return openAdd(W.day, +b.dataset.free);
    if (b = q('data-open')) { S.books = S.books.filter(x => x.id !== b.dataset.open); save(); work('sched', false); return toast('Время снова открыто'); }
    if (b = q('data-b')) return actions(S.books.find(x => x.id === b.dataset.b));
    if (b = q('data-c')) { const c = clients().find(x => x.key === b.dataset.c); return sheet('cl', `${c.list.slice().reverse().slice(0, 12).map(x => `<div class="rw"><span><b>${day(x.date)}, ${Core.toTime(x.start)}</b><small>${esc(x.items.join(' + '))}, ${som(x.price)}</small></span>${pill(x)}</div>`).join('')}<button class="go" data-again="${esc(c.key)}">Записать снова</button>${c.tel ? `<a class="ln" style="color:inherit;text-decoration:none" href="tel:${esc(c.tel.replace(/[^\d+]/g, ''))}">Позвонить, ${esc(c.tel)}</a>` : ''}`, c.name); }
    if (b = q('data-again')) { const c = clients().find(x => x.key === b.dataset.again); return openAdd('', null, c); }
    if (b = q('data-st')) {
      const x = S.books.find(x => x.id === b.dataset.id), st = b.dataset.st;
      if (st === 'del') { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Точно отменить?'; return; } S.books = S.books.filter(y => y !== x); }
      else if (!st && busy(S).some(y => y !== x && y.date === x.date && y.start < x.end && y.end > x.start)) return toast('Это время уже занято'), close();
      else x.status = st || undefined;
      save(); return saved(st === 'del' ? 'Запись отменена' : st === 'noshow' ? 'Отметили: не пришёл' : st ? 'Отметили: готово' : 'Запись вернулась');
    }
    if (e.target.closest('#out')) { S.in = false; if (S.demo) S = fresh(); save(); show('role'); }
  });
  $('work').addEventListener('input', e => { if (e.target.id === 'cq') { W.q = e.target.value; const p = e.target.selectionStart; work('clients', false); $('cq').focus(); $('cq').setSelectionRange(p, p); } });
  $('work').addEventListener('change', e => {
    const f = e.target.id === 'ph' && e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => { const c = document.createElement('canvas'), m = Math.min(i.width, i.height); c.width = c.height = 240; c.getContext('2d').drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, 240, 240); S.photo = c.toDataURL('image/jpeg', .85); URL.revokeObjectURL(u); save(); work('settings', false); };
    i.onerror = () => toast('Это фото не открылось. Выберите другое'); i.src = u;
  });
  $('sampleB').onclick = () => { S = sample(); save(); work('home'); };
  setInterval(() => { if (view === 'work' && W.tab !== 'clients' && !document.hidden) work(W.tab, false); }, 60000);
