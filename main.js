/* main barber: путь барбера и клиента. Просмотр: данные лежат в браузере, пароль не сохраняется */
{
  const $ = id => document.getElementById(id), all = s => document.querySelectorAll(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const WD = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'], MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], MONTH = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const KEY = 'main-barber-v1', uid = () => Math.random().toString(36).slice(2, 10);
  const fresh = () => ({
    acc: { name: '', tel: '', mail: '' }, done: false, shop: { name: '', addr: '', mark: '' },
    svc: [['Мужская стрижка', 45, 1], ['Борода', 30, 1], ['Детская стрижка', 30, 0], ['Бритьё', 30, 0]].map(([name, dur, on]) => ({ id: uid(), name, dur, on: !!on, price: '' })),
    week: [0, 1, 1, 1, 1, 1, 1], from: '09:00', to: '20:00', bF: '13:00', bT: '14:00', hOk: false, photo: '', rates: [], in: false, books: []
  });
  // барбер для примера, пока на этом устройстве никто не зарегистрирован
  const SAMPLE = { ...fresh(), acc: { name: 'Азиз', tel: '', mail: '' }, shop: { name: 'Barber Aziz', addr: 'Кара-Суу, ул. Ленина, 24', mark: 'для примера' }, svc: [['a', 'Стрижка', 45, 500], ['b', 'Борода', 30, 300], ['c', 'Детская стрижка', 30, 350]].map(([id, name, dur, price]) => ({ id, name, dur, price, on: true })) };
  let S = fresh(); try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
  const ready = s => s.svc.some(x => x.on && x.price) && !!s.shop.addr;
  let view = 'role', shop = null; // shop: барбер, к которому записывается клиент
  const B = { ids: [], date: '', start: null, last: null };
  const now = () => Core.nowIn('Asia/Bishkek');
  const day = d => d === now().date ? 'Сегодня' : d === Core.addDays(now().date, 1) ? 'Завтра' : `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`;
  const picked = () => shop.svc.filter(s => B.ids.includes(s.id)), sum = (l, k) => l.reduce((a, s) => a + +s[k], 0);
  const cfg = s => ({ week: s.week.map(on => ({ on: !!on, from: s.from, to: s.to })), breakFrom: s.bF, breakTo: s.bT, daysOff: s.off || [], step: 30 });
  const works = (s, d) => !!s.week[Core.weekday(d)] && !(s.off || []).includes(d); // рабочий ли день
  const busy = s => s.books.filter(b => b.status !== 'noshow');
  const slots = d => Core.freeSlots(cfg(shop), busy(shop).filter(b => b.id !== C.mv?.id), d, sum(picked(), 'dur') || 30, now());

  // экран: заголовок, подзаголовок, куда ведёт «Назад», номер шага
  const SCR = {
    role: () => ['Кто вы?', 'Выберите, чтобы продолжить'],
    login: () => ['Добро пожаловать!', 'Вход и регистрация одной кнопкой', 'role'],
    find: () => ['К кому записаться?', 'Регистрация не нужна', 'role']
  };
  /* отпуск: соседние закрытые дни считаем одним отпуском */
  const offRun = d => { const o = S.off || [], r = [d]; while (o.includes(Core.addDays(r[0], -1))) r.unshift(Core.addDays(r[0], -1)); while (o.includes(Core.addDays(r[r.length - 1], 1))) r.push(Core.addDays(r[r.length - 1], 1)); return r; };
  const dm = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`, span_ = (a, b) => a === b ? dm(a) : a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)}–${dm(b)}` : `${dm(a)} – ${dm(b)}`;
  const offBox = () => { const r = offRun(W.day), m = r.length > 1; return `<div class="offb"><i>${ic('calx')}</i><span><b>${m ? 'Вы закрыли ' + span_(r[0], r[r.length - 1]) : 'Этот день закрыт'}</b><small>Клиенты не могут записаться</small></span><div><button type="button" data-unoff="1">${m ? 'Открыть этот день' : 'Открыть день'}</button>${m ? '<button type="button" data-unoff="all">Открыть все</button>' : ''}</div></div>`; };
  const draw = {
    find() { const l = mineTk(); $('myTk').innerHTML = l.map((t, i) => `<button type="button" class="mtk" data-i="${i}"><span class="l"><b>${Core.toTime(t.b.start)}</b>${day(t.b.date).toLowerCase()}</span><span class="r"><small>Вы записаны</small><b>${esc(clName(t.s))}</b><small>${esc(said(t.b.items))}</small></span>${ic('go')}</button>`).join(''); $('myTk').onclick = e => { const b = e.target.closest('.mtk'); if (b) open(l[+b.dataset.i].s, { from: 'find', tk: l[+b.dataset.i].b.id }); }; },
    me() { $('uName').value = S.acc.name; $('uTel').value = S.acc.tel || ''; },
    shop() { $('sName').value = S.shop.name; $('sAddr').value = S.shop.addr; $('sMark').value = S.shop.mark; C.geo = S.shop.geo || null; geoT(); },
    svc() { // прайс-лист: нажал на услугу, открылись цена и время
      $('svs').innerHTML = `<div class="rcp tkt"><div class="pap"><span class="lg2">${ic('scis')}</span><h3>${esc(S.shop.name || 'Прайс-лист')}</h3><hr>${S.svc.map(s => `<button type="button" class="sr ${s.on ? '' : 'off'}" data-id="${esc(s.id)}" aria-label="Изменить: ${esc(s.name)}"><span><b>${esc(s.name)}</b><small>${s.on ? mins(s.dur) : 'клиенты не видят'}</small></span>${s.price ? `<strong>${som(s.price).replace(' сом', '&nbsp;сом')}</strong>` : '<em>цена?</em>'}<i>${ic('pen')}</i></button>`).join('')}</div><div class="zz"></div></div>`;
    },
    hours() {
      HW = [...S.week];
      $('dw').innerHTML = WD.map((d, i) => `<button type="button" data-d="${i}" aria-pressed="${!!S.week[i]}">${d}</button>`).join('');
      $('hF').value = S.from; $('hT2').value = S.to; $('hB').value = S.bF; $('hE').value = S.bT;
    }
  };
  const err = t => { const e = $(view).querySelector('.err'); if (e) e.textContent = t || ''; };

  function show(v, focus = true) {
    const [t, s, back] = SCR[v](); view = v; $('work').hidden = true; document.body.classList.remove('in-work');
    $('cl').hidden = true; document.body.classList.remove('in-cl', 'locked'); if (new URLSearchParams(location.search).has('b') || new URLSearchParams(location.search).has('q')) history.replaceState(null, '', location.pathname);
    document.body.dataset.view = v; if (!$('hI').dataset.s) $('hI').dataset.s = 'hall-phone.jpg?v=1d7aa5';
    for (const k in SCR) $(k).hidden = k !== v;
    $('hN').hidden = true; $('hT').textContent = t; $('hS').textContent = s; $('back').hidden = !back; $('back').dataset.go = back || '';
    err(''); draw[v] && draw[v](); tint(); scrollTo(0, 0); if (focus) $('hT').focus({ preventScroll: true });
  }
  const mail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()), phone = v => { const n = v.replace(/\D/g, '').length; return n >= 9 && n <= 15; };
  function check(...rules) { // первая ошибка: текст и курсор в это поле
    $(view).querySelectorAll('input').forEach(i => i.removeAttribute('aria-invalid'));
    const bad = rules.find(([id, ok]) => !ok($(id).value)); err(bad && bad[2]);
    if (bad) { $(bad[0]).setAttribute('aria-invalid', true); $(bad[0]).focus(); } return !bad;
  }
  const on = (id, f) => { $(id).onsubmit = e => { e.preventDefault(); f(); }; };

  /* ---------- вход через Google, как в main taxi ----------
     Google возвращает ключ в адресе страницы, Supabase его проверяет и даёт аккаунт.
     Оба ключа ниже открытые, их можно держать в коде сайта. Пока google пустой, работает только пример.
     Apple заработает, когда появится аккаунт разработчика Apple */
  const SB = { url: 'https://xtsspivtbwaukvranpjs.supabase.co', key: 'sb_publishable_bKphwR1a_CBl7fwiDc81aQ_CetUoKAD', google: '' }, AKEY = 'main-barber-auth', GKEY = 'main-barber-google';
  const FAIL = 'Не получилось войти через Google. Попробуйте ещё раз';
  const rnd = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
  const gBusy = on => { $('google').disabled = on; $('gT').textContent = on ? 'Входим…' : 'Продолжить с Google'; };
  addEventListener('pageshow', e => { if (e.persisted) gBusy(false); }); // вернулись кнопкой «Назад»
  $('google').onclick = async () => {
    if (!SB.google) return err('Вход через Google скоро включим. Пока откройте пример ниже');
    gBusy(true); err('');
    try {
      const state = rnd(), nonce = rnd(); localStorage.setItem(GKEY, JSON.stringify({ state, nonce }));
      location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: SB.google, redirect_uri: location.origin + location.pathname, response_type: 'id_token', scope: 'openid email profile', state, nonce: await sha(nonce), prompt: 'select_account' });
    } catch { gBusy(false); err(FAIL); }
  };
  $('apple').onclick = () => err('Вход через Apple ещё не подключён. Пока ' + (SB.google ? 'войдите через Google' : 'откройте пример ниже'));
  async function fromGoogle(h) { // вернулись от Google
    let g = {}; try { g = JSON.parse(localStorage.getItem(GKEY)) || {}; localStorage.removeItem(GKEY); } catch { }
    history.replaceState(null, '', location.pathname); $('splash')?.remove(); document.body.classList.add('go-now'); show('login', false);
    if (h.get('error')) return h.get('error') === 'access_denied' ? 0 : err(FAIL);
    if (!h.get('id_token') || !g.state || h.get('state') !== g.state) return err(FAIL);
    gBusy(true); const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try {
      const r = await fetch(`${SB.url}/auth/v1/token?grant_type=id_token`, { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', apikey: SB.key }, body: JSON.stringify({ provider: 'google', id_token: h.get('id_token'), nonce: g.nonce }) });
      if (!r.ok) return err(FAIL); entered(await r.json());
    } catch { err('Нет связи с сервером. Проверьте интернет и попробуйте снова'); } finally { clearTimeout(t); gBusy(false); }
  }
  const entered = d => { // вход выполнен: имя берём из Google
    const u = d.user || {}, m = u.user_metadata || {}, mail = (u.email || '').toLowerCase();
    try { localStorage.setItem(AKEY, JSON.stringify({ id: u.id, refresh: d.refresh_token })); } catch { }
    if (S.demo || (S.acc.mail || '').toLowerCase() !== mail) S = { ...fresh(), acc: { name: m.full_name || m.name || mail.split('@')[0], tel: '', mail } };
    S.in = true; save(); work('home');
  };
  const geoT = t => { $('geoB').classList.toggle('on', !!C.geo); $('geoS').innerHTML = t || (C.geo ? `<b>Место отмечено</b><small>Навигатор приведёт клиента точно к вам. Нажмите, чтобы отметить заново</small>` : `<b>Отметить место на карте</b><small>Нажмите, когда будете в барбершопе</small>`); $('geoL').hidden = !C.geo; if (C.geo) $('geoL').href = `https://www.google.com/maps/search/?api=1&query=${C.geo[0]},${C.geo[1]}`; };
  $('geoB').onclick = () => {
    if (!navigator.geolocation) return err('Телефон не даёт узнать место'); geoT('<b>Ищем вас…</b><small>Разрешите доступ к месту, если телефон спросит</small>');
    navigator.geolocation.getCurrentPosition(p => { const c = p.coords; if (c.accuracy > 150) { geoT(); return err('Место определилось неточно. Выйдите к входу и нажмите ещё раз'); } C.geo = [+c.latitude.toFixed(6), +c.longitude.toFixed(6)]; err(''); geoT(); },
      e => { geoT(); err(e.code === 1 ? 'Телефон не дал доступ к месту. Разрешите его в настройках телефона для браузера' : 'Не получилось узнать место. Попробуйте ещё раз'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };
  const pin_ = () => { if (ready(S) && !S.slug) S.slug = slug(S); }; // имя поменяли, а ссылка и QR-код остаются прежними
  on('me', () => {
    if (!check(['uName', v => v.trim().length > 1, 'Напишите имя'], ['uTel', v => !v.trim() || phone(v), 'Проверьте номер телефона'])) return;
    pin_(); S.acc.name = $('uName').value.trim(); S.acc.tel = $('uTel').value.trim(); save(); saved();
  });
  on('shop', () => {
    if (!check(['sName', v => v.trim().length > 1, 'Напишите название барбершопа'], ['sAddr', v => v.trim().length > 3, 'Напишите адрес, чтобы клиент вас нашёл'])) return;
    pin_(); S.shop = { name: $('sName').value.trim(), addr: $('sAddr').value.trim(), mark: $('sMark').value.trim(), ...(C.geo ? { geo: C.geo } : {}) }; save(); saved();
  });
  let HW = [];
  $('dw').onclick = e => { const b = e.target.closest('button'); if (!b) return; HW[b.dataset.d] = HW[b.dataset.d] ? 0 : 1; b.setAttribute('aria-pressed', !!HW[b.dataset.d]); err(''); };
  const calls = L => `<div class="crd">${L.sort(byTime).map(b => `<a class="mrow" ${b.tel ? `href="tel:${esc(b.tel.replace(/[^\d+]/g, ''))}"` : ''}><i class="av">${esc(b.name.trim()[0].toUpperCase())}</i><span><b>${esc(b.name)}</b><small>${day(b.date)}, ${Core.toTime(b.start)}</small></span>${b.tel ? `<i class="pn2">${ic('tel')}</i>` : ''}</a>`).join('')}</div>`; // кому позвонить
  on('hours', () => {
    const f = $('hF').value, t = $('hT2').value, a = $('hB').value, b = $('hE').value;
    if (!HW.some(Boolean)) return err('Отметьте хотя бы один рабочий день');
    if (!f || !t || t <= f) return err('Конец дня должен быть позже начала');
    if (!a !== !b || a && b <= a) return err('Проверьте время обеда');
    const hit = (w, f, t, a, b, x) => { const m = Core.toMin; return !w[Core.weekday(x.date)] || x.start < m(f) || x.end > m(t) || !!a && x.start < m(b) && x.end > m(a); }, n = now();
    const L = own().filter(x => x.status !== 'noshow' && !done(x) && !inChair(x) && (x.date > n.date || x.date === n.date && x.start > n.min) && hit(HW, f, t, a, b, x) && !hit(S.week, S.from, S.to, S.bF, S.bT, x)); // записаны на время, которое стало нерабочим
    Object.assign(S, { week: HW, from: f, to: t, bF: a, bT: b, hOk: true }); save(); saved();
    if (L.length) sheet('move', `<div class="stf"><p class="p">Часы сохранены. Но ${L.length > 1 ? 'эти люди уже записаны' : 'этот человек уже записан'} на время, когда вы теперь не работаете. Позвоните и договоритесь</p>${calls(L)}</div>`);
  });

  /* ---------- страница клиента: открывается по QR-коду или ссылке барбера, всё на одном листе ---------- */
  const MKEY = 'main-barber-me', C = { from: '', here: false, done: false, geo: null }; let ME = {}; try { ME = JSON.parse(localStorage.getItem(MKEY)) || {}; } catch { }
  let EX; const all_ = x => [x, ...(x.job ? [] : x.team || []).filter(t => t.state === 'ok').map(t => ({ ...t, acc: { name: t.name, tel: t.tel || '' }, job: 1, shut: shut(x), shop: x.shop }))];
  const people = () => { const ex = all_(EX ||= sample()); [...ex, SAMPLE].forEach(s => (ME.tk || []).forEach(t => { if (t.s === slug(s) && !s.books.some(b => b.id === t.b.id)) s.books.push(t.b); })); return [...(ready(S) ? all_(S) : []), ...(S.back ? all_(S.back) : []), ...ex, SAMPLE]; };
  const soon = b => { const n = now(); return b.date > n.date || b.date === n.date && b.end > n.min; };
  const mineTk = () => (ME.tk || []).filter(t => soon(t.b)).map(t => { const s = people().find(s => slug(s) === t.s); return { s, b: s?.books.find(b => b.id === t.b.id) }; }).filter(t => t.b).sort((a, b) => byTime(a.b, b.b));
  const keepMe = o => { Object.assign(ME, o); try { localStorage.setItem(MKEY, JSON.stringify(ME)); } catch { } };
  const open = (s, o = {}) => {
    shop = s; Object.assign(C, { from: '', here: false, done: false, mv: null }, o); Object.assign(B, { ids: [], date: '', start: null, last: null });
    const only = s.svc.filter(x => x.on && x.price); if (only.length === 1) B.ids = [only[0].id];
    const was = o.tk ? s.books.find(b => b.id === o.tk) : s.books.find(b => (ME.tk || []).some(t => t.b.id === b.id) && soon(b)); if (was) { B.last = was; C.done = true; C.again = true; } else C.again = false; // уже записан: сразу показываем его талон
    client();
  };
  // по QR-коду клиент уже стоит в барбершопе, поэтому ему можно записаться и на «сейчас»
  const nowSlot = () => { if (!C.here) return null; const n = now(), m = Math.ceil(n.min / 5) * 5, f = Core.freeSlots({ ...cfg(shop), step: 5 }, busy(shop).filter(b => b.id !== C.mv?.id), n.date, sum(picked(), 'dur') || 30, { date: n.date, min: n.min - 600 }); return f.includes(m) ? m : null; };
  const times = d => { const f = slots(d), m = d === now().date ? nowSlot() : null; return m == null ? f : [m, ...f.filter(x => x > m)]; };
  const clName = (s = shop) => s.acc.name || s.shop.name, place = () => [shop.shop.addr, shop.shop.mark].filter(Boolean).join(', ');
  function client() {
    view = 'cl'; $('work').hidden = true; $('cl').hidden = false; document.body.classList.remove('in-work'); document.body.classList.add('in-cl', 'go-now'); document.body.dataset.view = 'cl';
    const bk = C.mv ? `<button type="button" class="clb" id="mvX" aria-label="Не переносить">${ic('back')}</button>` : C.from ? `<button type="button" class="clb" data-go="${C.from}" aria-label="Назад">${ic('back')}</button>` : '', rs = shop.rates || [], rate = rs.length ? (rs.reduce((a, n) => a + n, 0) / rs.length).toFixed(1) : '';
    if (C.done) {
      const b = B.last, n0 = now(), early = !shut(shop) && (b.date > n0.date || b.start > n0.min); // перенести можно, пока стрижка не началась
      $('cl').innerHTML = `<div class="cld"><button type="button" class="clb clx" data-go="find" aria-label="Закрыть">${ic('x')}</button><div class="rcp tkt"><div class="pap"><span class="lg2 okg">${ic('chk')}</span><h1 tabindex="-1" id="clT">Вы записаны!</h1><p>${esc([shop.acc.name, shop.shop.name].filter(Boolean).join(', '))}</p><hr><p class="clt">${Core.toTime(b.start)}</p><p>${day(b.date)}, ${WDL[Core.weekday(b.date)]}</p><hr><p class="pl"><span>${esc(said(b.items))}</span><b>${som(+b.price || 0)}</b></p><p class="pl adr"><span>Адрес</span><b>${esc(place())}</b></p></div><div class="zz"></div></div><div class="clr${shop.acc.tel ? ' two2' : ''}"><button type="button" class="clg" id="way">${ic('pin')}Как доехать</button>${shop.acc.tel ? `<a class="clg clc" href="tel:${esc(shop.acc.tel.replace(/[^\d+]/g, ''))}">${ic('tel')}Позвонить</a>` : ''}</div><div class="clr${early ? ' two2' : ''}">${early ? '<button type="button" class="cltx" id="mv1">Перенести</button>' : ''}<button type="button" class="cltx" id="cancel">${early ? 'Отменить' : 'Отменить запись'}</button></div>${C.again ? '<button type="button" class="cltx" id="more1">Записаться ещё раз</button>' : ''}</div>`;
      if (early) $('mv1').onclick = moveMine; $('way').onclick = way; $('cancel').onclick = () => ask(B.last, clName(), () => { const i = shop.books.findIndex(x => x.id === B.last.id); if (i >= 0) shop.books.splice(i, 1); save(); keepMe({ tk: (ME.tk || []).filter(t => t.b.id !== B.last.id) }); fresh1(); toast('Запись отменена'); });
      if ($('more1')) $('more1').onclick = fresh1;
    } else if (shut(shop)) { // подписка не оплачена: услуги видны, записаться нельзя
      const tl = shop.acc.tel.replace(/[^\d+]/g, '');
      $('cl').innerHTML = `<div class="clh">${bk}<div class="clw">${ava(clName(), shop.photo)}<div><h1 tabindex="-1" id="clT">${esc(clName())}</h1><p>${rate ? `${ic('star')}${rate} · ` : ''}${esc(shop.shop.name)}</p><button type="button" id="way">${ic('pin')}<span>${esc(place())}</span></button></div>${shop.acc.tel ? `<a class="cll" href="tel:${esc(shop.acc.tel.replace(/[^\d+]/g, ''))}" aria-label="Позвонить барберу">${ic('tel')}</a>` : ''}</div></div><div class="clf shc"><div class="shn"><i>${ic('lock')}</i><p><b>Онлайн-запись у этого барбершопа временно недоступна</b>${tl ? 'Записаться можно по телефону' : 'Записаться можно прямо в барбершопе'}</p></div><h2>Услуги и цены</h2><div class="shl">${shop.svc.filter(s => s.on && s.price).map(s => `<div class="ctk"><span class="l"><b>${som(s.price).replace(' сом', '')}</b>сом</span><span class="r"><b>${esc(s.name)}</b><small>${mins(s.dur)}</small></span></div>`).join('')}</div>${tl ? `<a class="clg" href="tel:${esc(tl)}">${ic('tel')}Позвонить</a>` : ''}</div>`;
      $('way').onclick = way;
    } else {
      $('cl').innerHTML = `<div class="clh">${bk}<div class="clw">${ava(clName(), shop.photo)}<div><h1 tabindex="-1" id="clT">${esc(clName())}</h1><p>${rate ? `${ic('star')}${rate} · ` : ''}${esc(shop.shop.name)}</p><button type="button" id="way">${ic('pin')}<span>${esc(place())}</span></button></div>${shop.acc.tel ? `<a class="cll" href="tel:${esc(shop.acc.tel.replace(/[^\d+]/g, ''))}" aria-label="Позвонить барберу">${ic('tel')}</a>` : ''}</div></div>
<form class="clf" id="clF" novalidate>${C.mv ? `<p class="mvn">${ic('mv')}<span>Переносим запись<b>${day(C.mv.date)}, ${Core.toTime(C.mv.start)}</b></span></p>` : ''}<section id="c1"><h2><i>1</i>Что делаем?</h2><div id="pk"></div></section><section id="c2"><h2><i>2</i>Когда?</h2><div class="cdays" id="days"></div><p class="cday" id="cDay"></p><div class="ctimes" id="times"></div></section>
<section id="c3"><h2><i>3</i>Кого записать?</h2><label class="rl" for="cName">Ваше имя</label><div class="rf">${ic('ppl1')}<input id="cName" type="text" autocomplete="name" maxlength="40" placeholder="Например, Тимур"></div><label class="rl" for="cTel">Телефон</label><div class="rf">${ic('tel')}<input id="cTel" type="tel" autocomplete="tel" maxlength="24" placeholder="0700 00 00 00"></div></section>
<p class="demo3">Просмотр: данные остаются на этом устройстве</p><div class="clp"><p class="err" role="alert"></p><div><span id="cSum"></span><button class="clg">${C.mv ? 'Перенести' : 'Записаться'}</button></div></div></form>`;
      if (C.mv) $('mvX').onclick = () => { B.last = C.mv; C.mv = null; C.done = true; client(); };
      $('cName').value = ME.name || ''; $('cTel').value = ME.tel || ''; $('way').onclick = way;
      $('pk').innerHTML = shop.svc.filter(s => s.on && s.price).map(s => `<button type="button" class="ctk" data-id="${esc(s.id)}"><span class="l"><b>${som(s.price).replace(' сом', '')}</b>сом</span><span class="r"><b>${esc(s.name)}</b><small>${mins(s.dur)}</small></span><i>${ic('chk')}</i></button>`).join('');
      $('pk').onclick = e => { const b = e.target.closest('.ctk'); if (!b) return; const id = b.dataset.id, one = $('pk').children.length === 1; B.ids = one ? [id] : B.ids.includes(id) ? B.ids.filter(x => x !== id) : [...B.ids, id]; err(''); pick1(); };
      $('days').onclick = e => { const b = e.target.closest('button'); if (b) { B.date = b.dataset.d; B.start = null; err(''); pick1(); } };
      $('times').onclick = e => { const b = e.target.closest('button'); if (b) { B.start = +b.dataset.m; err(''); pick1(); } };
      on('clF', bookIt); pick1();
    }
    tint(); scrollTo(0, 0); $('clT').focus({ preventScroll: true });
  }
  const WDL = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'];
  const fresh1 = () => { Object.assign(B, { ids: [], date: '', start: null, last: null }); C.done = C.again = false; C.mv = null; client(); };
  const moveMine = () => { const b = B.last, now_ = shop.svc.filter(s => s.on && s.price && b.items.includes(s.name)).map(s => s.id); Object.assign(B, { ids: now_, date: b.date, start: null }); C.mv = b; C.done = false; client(); };
  function pick1() { // обновляем отметки, дни и время, поля с именем не трогаем
    const list = Array.from({ length: Core.DAYS_AHEAD }, (_, i) => Core.addDays(now().date, i)).map(d => [d, times(d)]);
    if (!list.some(([d, f]) => d === B.date && f.length)) { B.date = (list.find(([, f]) => f.length) || [''])[0]; B.start = null; }
    const f = (list.find(([d]) => d === B.date) || [0, []])[1], m0 = B.date === now().date ? nowSlot() : null; if (!f.includes(B.start)) B.start = null;
    $('pk').querySelectorAll('.ctk').forEach(b => b.setAttribute('aria-pressed', B.ids.includes(b.dataset.id)));
    const x = $('days').scrollLeft; $('days').innerHTML = list.map(([d, f]) => `<button type="button" data-d="${d}" aria-pressed="${d === B.date}" aria-label="${day(d)}, ${WDL[Core.weekday(d)]}" ${f.length ? '' : 'disabled'}>${WD[Core.weekday(d)]}<b>${+d.slice(8)}</b></button>`).join(''); $('days').scrollLeft = x;
    $('cDay').textContent = B.date ? `${day(B.date)}, ${WDL[Core.weekday(B.date)]}` : '';
    $('times').innerHTML = f.map(m => `<button type="button" data-m="${m}" aria-pressed="${m === B.start}" ${m === m0 ? 'class="rn"' : ''}>${m === m0 ? 'Сейчас' : Core.toTime(m)}</button>`).join('') || '<p class="hint">Свободного времени нет. Выберите меньше услуг</p>';
    const l = picked(); $('cSum').innerHTML = `<b>${l.length ? som(sum(l, 'price')) : 'Выберите услугу'}</b>${B.start != null ? `${day(B.date)}, ${B.start === m0 ? 'сейчас' : Core.toTime(B.start)}` : l.length ? 'Теперь выберите время' : ''}`;
  }
  function bookIt() {
    if (shut(shop)) return client();
    const go = (id, t) => { err(t); $(id).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); };
    if (!B.ids.length) return go('c1', 'Выберите услугу');
    if (B.start != null && !times(B.date).includes(B.start)) { pick1(); return go('c2', 'Это время уже занято. Выберите другое'); }
    if (B.start == null) return go('c2', 'Выберите время');
    if (!check(['cName', v => v.trim().length > 1, 'Напишите имя'], ['cTel', phone, 'Проверьте номер телефона'])) return;
    B.last = { id: uid(), by: 'site', seen: false, at: Date.now(), date: B.date, start: B.start, end: B.start + sum(picked(), 'dur'), name: $('cName').value.trim(), tel: $('cTel').value.trim(), items: picked().map(s => s.name), price: sum(picked(), 'price') };
    const old = C.mv; if (old) { const i = shop.books.findIndex(x => x.id === old.id); if (i >= 0) shop.books.splice(i, 1); B.last.was = { date: old.date, start: old.start }; C.mv = null; }
    shop.books.push(B.last); save(); keepMe({ name: B.last.name, tel: B.last.tel, tk: [...(ME.tk || []).filter(t => soon(t.b) && t.b.id !== old?.id), { s: slug(shop), b: B.last }].slice(-20) }); C.done = true; C.again = false; client();
  }
  /* навигатор: если барбер отметил место, маршрут ведёт точно к двери, иначе карта ищет адрес */
  const roads = s => { const g = s.geo, a = encodeURIComponent([s.addr, 'Кыргызстан'].join(', ')), p = g ? `${g[0]},${g[1]}` : a;
    return [['2ГИС', 'bld', 'Подробно по домам', g ? `https://2gis.kg/directions/points/%7C${g[1]}%2C${g[0]}` : `https://2gis.kg/search/${encodeURIComponent(s.addr)}`], ['Яндекс Карты', 'nav', 'Маршрут и пробки', `https://yandex.ru/maps/?rtext=~${p}&rtt=auto`], ['Google Карты', 'glb', 'Маршрут на машине и пешком', `https://www.google.com/maps/dir/?api=1&destination=${p}`], ...(/iPhone|iPad|Mac/.test(navigator.userAgent) ? [['Apple Карты', 'cmp', 'Уже есть в айфоне', `https://maps.apple.com/?daddr=${p}`]] : [])]; };
  const way = () => sheet('way', `<div class="stf"><p class="p wya">${esc(place())}</p><div class="crd">${roads(shop.shop).map(([n, i, t, u]) => `<a class="wy" href="${u}" target="_blank" rel="noopener"><i>${ic(i)}</i><span><b>${n}</b><small>${t}</small></span>${ic('go')}</a>`).join('')}</div></div>`);
  const mine = () => ready(S) ? S : SAMPLE;
  $('scan').onclick = () => open(mine(), { from: 'find', here: true }); // камеры в просмотре нет: сразу открываем барбера
  /* ссылка барбера: по ней и по QR-коду клиент попадает сразу к нему */
  const BASE = 'https://ssiziw99-commits.github.io/main-barber/';
  const slug = s => { const t = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', ң: 'n', о: 'o', ө: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ү: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
    if (s.slug) return s.slug; const w = ((s.job ? s.acc.name : s.shop.name) || s.acc.name || 'barber').toLowerCase().replace(/[а-яёңөү]/g, c => t[c] ?? '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return w.replace(/^barber-(?=.)/, '').slice(0, 30) || 'barber'; };
  const urlOf = s => BASE + '?b=' + slug(s), qrOf = s => BASE + '?q=' + slug(s); // q: клиент навёл камеру в барбершопе
  const byLink = (b, here) => { const s = people().find(s => slug(s) === b); if (s) return open(s, { here }); show('find', false); err('Запись по этой ссылке скоро заработает'); };
  on('find', () => {
    const q = $('qName').value.trim().toLowerCase(); if (q.length < 2) { err('Напишите имя барбера или название'); return $('qName').focus(); }
    const s = [ready(S) && S, SAMPLE].filter(Boolean).find(s => (s.shop.name + ' ' + s.acc.name).toLowerCase().includes(q));
    s ? open(s, { from: 'find' }) : err(`Не нашли. В просмотре есть: ${mine().shop.name}`);
  });
  document.addEventListener('input', e => { if (e.target.closest('.card,dialog,.cl')) { err(''); e.target.removeAttribute('aria-invalid'); } });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g && g.dataset.go) show(g.dataset.go);
  });
  $('splash').onclick = () => { $('splash').remove(); document.body.classList.add('go-now'); }; // нажатие пропускает заставку
  /* ---------- рабочее место барбера ---------- */
  const P = { chd: '<path d="M5 9l7 7 7-7"/>', calx: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4M9.500 13l5 5M14.500 13l-5 5"/>', mv: '<path d="M4 9h15l-4.500-4.500M20 15H5l4.500 4.500"/>', hlp: '<path d="M4 20l1.300-4A8.200 8.200 0 1 1 8.300 19z"/><path d="M8.500 10.500h7M8.500 14h4.500"/>', bld: '<path d="M4 20.500V9.500l6-3v14M10 20.500V4l10 4v12.500M2.500 20.500h19M14 10.500v.01M14 14v.01M17 11.500v.01M17 15v.01"/>', nav: '<path d="M20.500 3.500L3.500 10.800l7.400 2.300 2.300 7.400z"/>', glb: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', cmp: '<circle cx="12" cy="12" r="8.500"/><path d="M15.800 8.200l-2.300 5.300-5.300 2.300 2.300-5.300z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ppl1: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4.300 3.600-6.500 7.500-6.500s6.900 2.200 7.500 6.500"/>', back: '<path d="M14.500 5L8 12l6.500 7"/>', beard: '<path d="M5 5v7c0 5 3 8.500 7 8.500s7-3.500 7-8.500V5"/><path d="M5 11c2-1.500 4-2 7-2s5 .5 7 2"/><path d="M9.500 13.800c1.600-1 3.400-1 5 0"/>', kid: '<circle cx="12" cy="12.500" r="7.500"/><path d="M12 5c0-1.500 1-2.300 2.300-2M9.300 12h.01M14.700 12h.01M9.500 15.500c1.500 1.300 3.500 1.300 5 0"/>', home: '<path d="M4 11l8-7 8 7v8.500a1 1 0 0 1-1 1h-4.500V14h-5v6.500H5a1 1 0 0 1-1-1z"/>', ppl: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 19.500c.6-3.700 3-5.500 6.500-5.500s5.900 1.800 6.500 5.500M15.500 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.500 3.500 5"/>', cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>', calp: '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4M12 12.500v5M9.500 15h5"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>', ok: '<circle cx="12" cy="12" r="8.500"/><path d="M8.300 12.300l2.600 2.600 4.800-5.300"/>', chk: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>', moon: '<path d="M20 14.500A8.300 8.300 0 0 1 9.500 4a8.300 8.300 0 1 0 10.500 10.500z"/>', phone: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>', brush: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.600-2.200-.5-1.500.4-2.800 2-2.800h2c1.800 0 2.900-1.200 2.900-3.200 0-5-3.800-8.800-8.500-8.800z"/><path d="M8 11h.01M11 7.800h.01M15.200 8.500h.01" stroke-width="2.600"/>', star: '<path d="M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>', go: '<path d="M9.500 5l6.500 7-6.500 7"/>', dots: '<circle cx="5" cy="12" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="19" cy="12" r="1.700"/>', bars: '<path d="M5 20v-7h3.500v7zM10.300 20V5h3.500v15zM15.500 20V9.500H19V20z"/>', tel: '<path d="M6 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 6 6l1.500-2 4.500 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4 5.700 2 2 0 0 1 6 3.500z"/>', pen: '<path d="M4.500 19.500l1-4.200L16 4.800a1.800 1.800 0 0 1 2.500 0l.7.700a1.800 1.800 0 0 1 0 2.500L8.700 18.500z"/><path d="M14 7l3 3"/>', down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>', up: '<path d="M12 15V4M8 7.500L12 3.500l4 4M7 11H5.500v9.500h13V11H17"/>', link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1"/>', copy: '<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6.500A2.500 2.500 0 0 0 4 6v6.500A2.500 2.500 0 0 0 6.500 15h2"/>', wa: '<path d="M4 20l1.200-4A8.300 8.300 0 1 1 8.300 19z"/><path d="M9 8.700c0 3.400 2.900 6.300 6.300 6.300l.7-1.700-2-1-1 .8a5 5 0 0 1-2.100-2.100l.8-1-1-2z"/>', tg: '<path d="M3.500 11.500L20.500 4.500 17.500 19.500l-5.500-4-3 3-.5-5z"/><path d="M8.500 13.500l8-6"/>', ig: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.700"/><path d="M16.700 7.300v.01"/>', team: '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>', eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>', scis: '<circle cx="6.500" cy="17.500" r="2.700"/><circle cx="17.500" cy="17.500" r="2.700"/><path d="M8.200 15.300L17 4M15.800 15.300L7 4"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.500l3.500 2"/>', pin: '<path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM17.500 17.500H20V20h-2.500z"/>', card: '<rect x="3" y="5.500" width="18" height="13" rx="3"/><path d="M3 10h18"/>', plus: '<path d="M12 5v14M5 12h14"/>', out: '<path d="M14 4H5v16h9M10 12h10.500M17 8.500l3.500 3.500-3.500 3.500"/>' };
  const ic = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
  const TABS = [['home', 'Главная', 'home'], ['cal', 'Расписание', 'sched'], ['set', 'Настройки', 'settings']];
  // вывеска в зале: название барбершопа этого барбера, а не приложения
  const sign = t => {
    t = (t || '').trim(); if (!t) return ''; const w = t.split(/\s+/); let l = [t];
    if (t.length > 11 && w.length > 1) { let best = 99; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; l = [a, b]; } } }
    return `<div class="sign" style="font-size:${Math.min(4.6, 33 / Math.max(...l.map(x => x.length))).toFixed(2)}cqw">${ic('scis')}${l.map(x => `<b>${esc(x)}</b>`).join('')}</div>`;
  };
  const W = { tab: 'home', day: '', all: false, st: { p: 'w', o: 0, k: -1 }, days: 14 };
  const plural = (n, a, b, c) => { const x = n % 10, y = n % 100; return n + ' ' + (x === 1 && y !== 11 ? a : x > 1 && x < 5 && (y < 12 || y > 14) ? b : c); };
  const som = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' сом';
  const ava = (n, img) => `<span class="av" aria-hidden="true">${img ? `<img src="${esc(img)}" alt="">` : esc((n || '?').trim()[0].toUpperCase())}</span>`;
  const mins = n => +n === 60 ? '1 час' : +n === 90 ? '1,5 часа' : +n === 120 ? '2 часа' : `${+n} минут`;
  const said = l => l.map((t, i) => i ? t[0].toLowerCase() + t.slice(1) : t).join(', ').replace(/, ([^,]*)$/, ' и $1'); // «Стрижка и борода»
  const selfs = () => own().filter(b => b.by === 'site' && !b.status && !past(b)); // записались сами и ещё не пришли
  /* сотрудники. S.team: барберы главного; log: с какого момента какой процент идёт главному. Старые стрижки не пересчитываются */
  const pad4 = n => String(n).padStart(4, '0'), stamp = b => `${b.date} ${pad4(b.start)}`, nowT = () => { const n = now(); return `${n.date} ${pad4(n.min)}`; };
  const pctAt = (log, b) => (log || []).reduce((p, x) => x.t <= stamp(b) ? x.p : p, 0), cut = (log, b) => Math.round((+b.price || 0) * pctAt(log, b) / 100);
  const val = b => b.m ? cut(b.m.log, b) : (+b.price || 0) - cut(S.log, b); // сколько с этой записи получает тот, кто смотрит
  const eff = (L, log, p) => { const u = [...new Set(L.map(b => pctAt(log, b)))]; return u.length > 1 ? '' : `${u.length ? u[0] : p}% `; }; // если за день было два процента, число не пишем
  const mates = () => S.job ? [] : S.team || [], team = () => mates().filter(t => t.state === 'ok'), who = () => team().length ? team().some(t => t.id === W.who) || W.who === 'me' ? W.who : 'all' : mates().some(t => t.state === 'gone') ? 'all' : 'me';
  const own = () => S.books.filter(b => !b.block), ofMate = t => !t.log?.length ? [] : t.books.filter(b => !b.block && stamp(b) >= t.log[0].t && (!t.end || stamp(b) < t.end)).map(b => ({ ...b, m: t }));
  const real = (w = who()) => w === 'me' ? own() : w === 'all' ? [...own(), ...mates().filter(t => t.state === 'ok' || t.state === 'gone').flatMap(ofMate)] : ofMate(S.team.find(t => t.id === w));
  const find = id => S.books.find(b => b.id === id) || mates().flatMap(ofMate).find(b => b.id === id);
  const dat = n => /[бвгджзклмнпрстфхцчшщ]$/i.test(n) ? n + 'у' : /й$/.test(n) ? n.slice(0, -1) + 'ю' : /[ая]$/.test(n) ? n.slice(0, -1) + 'е' : n, gen = n => /[бвгджзклмнпрстфхцчшщ]$/i.test(n) ? n + 'а' : /й$/.test(n) ? n.slice(0, -1) + 'я' : /[гкхжшчщ]а$/.test(n) ? n.slice(0, -1) + 'и' : /а$/.test(n) ? n.slice(0, -1) + 'ы' : /я$/.test(n) ? n.slice(0, -1) + 'и' : n;
  const circles = () => { const l = team(), w = who(); if (!l.length) return ''; const c = (k, i, n) => `<button type="button" data-who="${k}" aria-pressed="${w === k}"><i>${i}</i>${esc(n)}</button>`, f = (n, img) => img ? `<img src="${esc(img)}" alt="">` : esc(n.trim()[0].toUpperCase());
    return `<div class="box circ" role="group" aria-label="Чьи записи показать">${c('all', ic('team'), 'Все')}${c('me', f(S.acc.name || 'Вы', S.photo), 'Вы')}${l.map(t => c(t.id, f(t.name, t.photo), t.name)).join('')}</div>`; };
  const onlySee = () => `<p class="osee">${ic('eye')}Записи ${esc(gen(S.team.find(t => t.id === who()).name))}, только смотреть</p>`, mateOn = () => { const w = who(); return w === 'all' || w === 'me' ? null : S.team.find(t => t.id === w); };
  const past = b => { const n = now(); return b.date < n.date || b.date === n.date && b.end <= n.min; };
  const done = b => b.status === 'done' || !b.status && past(b); // прошло и не отмечено «не пришёл»: значит, подстригли
  const inChair = b => { const n = now(); return !b.status && b.date === n.date && b.start <= n.min && b.end > n.min; };
  const byTime = (a, b) => a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1;
  const status = b => b.status === 'noshow' ? ['r', 'Не пришёл'] : done(b) ? ['g', 'Готово'] : inChair(b) ? ['w', 'В кресле'] : ['', 'Ожидает'];
  const pay = l => l.reduce((a, b) => a + val(b), 0);
  const pill = b => { const [c, t] = status(b); return `<span class="pill ${c}">${t}</span>`; };

  // наполненный пример: даты всегда считаются от сегодняшнего дня
  function sample(solo) {
    const d0 = now().date, s = { ...fresh(), v: 2, demo: d0, since: Core.addDays(d0, -3), plan: solo ? undefined : 1, in: true, hOk: true, week: [1, 1, 1, 1, 1, 1, 1], acc: { name: 'Ибрагим', tel: '0555 00 00 00', mail: 'primer@gmail.com' }, shop: { name: 'Barber Ibragim', addr: 'Кара-Суу, ул. Ленина, 24', mark: '' }, svc: SAMPLE.svc.map(x => ({ ...x })) };
    const N = ['Азамат', 'Данияр', 'Руслан', 'Бектур', 'Ислам', 'Тимур', 'Нурлан', 'Эрлан', 'Бекзат', 'Улан', 'Адилет', 'Санжар', 'Мирлан', 'Айбек', 'Темирлан', 'Самат', 'Кубат', 'Эмир'], V = [[['Стрижка'], 500, 45], [['Стрижка', 'Борода'], 800, 75], [['Детская стрижка'], 350, 30]];
    let k = 0; const put = (d, t, ago, seen) => { const v = V[[0, 1, 0, 0, 2][k % 5]], start = Core.toMin(t), w = k * 7 % Math.min(18, 9 + (k >> 2)); s.books.push({ id: uid(), date: Core.addDays(s.demo, d), start, end: start + v[2], name: N[w], tel: '07001122' + String(10 + w), items: v[0], price: v[1], ...(ago ? { by: 'site', at: Date.now() - ago * 6e4, seen: !!seen } : { seen: true }) }); k++; }; // ago: сколько минут назад клиент записался сам
    [3, 4, 5, 4, 3, 5, 6, 4, 5].forEach((c, i) => ['09:30', '11:00', '14:00', '15:30', '17:00', '18:30'].slice(0, c).forEach(t => put(i - 9, t)));
    ['09:30', '11:00', '14:00', '15:30', '17:00', '18:30'].forEach((t, i) => put(0, t, i === 4 ? 65 : 0));
    ['10:00', '12:00', '14:30'].forEach((t, i) => put(1, t, i === 1 ? 5 : 0)); put(2, '11:00', 1500, true);
    s.rates = [5, 5, 5, 4, 5, 5, 5, 5, 5, 5];
    const mate = (name, pct, cost, from, to, H, M) => { // сотрудник со своими ценами и часами
      const svc = [['Стрижка', 45, cost[0]], ['Борода', 30, cost[1]]].map(([name, dur, price]) => ({ id: uid(), name, dur, price, on: true })), books = [];
      for (let d = -9; d < 2; d++) H.slice(0, d ? 2 + (d + 9) % 3 : H.length).forEach((t, i) => { const two = (i + d + 9) % 4 === 1, start = Core.toMin(t); books.push({ id: uid(), date: Core.addDays(d0, d), start, end: start + (two ? 75 : 45), name: M[(i * 3 + d + 9) % M.length], tel: '07005544' + String(10 + i), items: two ? ['Стрижка', 'Борода'] : ['Стрижка'], price: cost[0] + (two ? cost[1] : 0), seen: true }); });
      return { id: uid(), name, pct, state: 'ok', log: [{ t: Core.addDays(d0, -30) + ' 0000', p: pct }], svc, books, week: [1, 1, 1, 1, 1, 1, 1], from, to, bF: '13:00', bT: '14:00', hOk: true, rates: [5, 5, 4, 5, 5], photo: '' };
    };
    s.team = solo ? [] : [mate('Бакыт', 50, [500, 300], '09:00', '20:00', ['10:00', '12:00', '15:00', '17:30'], ['Тимур', 'Эмир', 'Санжар', 'Азат', 'Белек']), mate('Нурсултан', 40, [400, 250], '10:00', '19:00', ['10:30', '14:15', '16:00', '18:00'], ['Самат', 'Исмаил', 'Женишбек', 'Айдар'])];
    s.team.forEach((t, i) => t.tel = '0555 00 00 0' + (i + 1));
    return s;
  }

  const spark = a => { const mx = Math.max(...a), mn = Math.min(...a); if (mx === mn) return ''; const p = a.map((v, i) => [2 + i * 58 / (a.length - 1), 27 - (v - mn) / (mx - mn) * 24]); return `<svg class="sp" viewBox="0 0 62 30" aria-hidden="true"><path d="M${p[0]}${p.slice(1).map((q, i) => { const o = p[i], m = (o[0] + q[0]) / 2; return `C${m} ${o[1]} ${m} ${q[1]} ${q}`; }).join('')}"/></svg>`; };
  const last7 = f => Array.from({ length: 7 }, (_, i) => f(Core.addDays(now().date, i - 6)));
  const diff = n => n ? `<em class="${n < 0 ? 'dn' : ''}">${n > 0 ? '↑ +' : '↓ −'}${Math.abs(n)}</em>` : '<em></em>';
  const row = b => `<div class="rw nx ${inChair(b) ? 'now' : ''}">${ava(b.name)}<span><b>${esc(b.name)}</b><small>${esc(said(b.items))}${who() === 'all' && team().length ? `, к ${b.m ? esc(dat(b.m.name)) : 'вам'}` : ''}</small></span><span class="whn"><b>${Core.toTime(b.start)}</b>${inChair(b) ? 'В кресле' : day(b.date)}</span>${b.m ? '<span class="nod"></span>' : `<button class="dots" data-b="${b.id}" aria-label="Действия: ${esc(b.name)}">${ic('dots')}</button>`}</div>`;
  const line = (i, t, s, go) => `<button class="rw" data-sheet="${go}">${ic(i)}<span><b>${t}</b><small>${esc(s)}</small></span>${ic('go')}</button>`;

  const TAB = {
    // статистика: неделя, месяц или год, считаем только готовые стрижки
    stats() {
      const t = now().date, { p, o } = W.st, D = real().filter(done), two = n => String(n).padStart(2, '0');
      const span = o => { // границы периода и его столбики
        if (p === 'w') { const m = Core.addDays(t, 7 * o - Core.weekday(t)), f = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`; return { t: `${f(m)} – ${f(Core.addDays(m, 6))}`, c: WD.map((n, i) => { const d = Core.addDays(m, i); return { n, a: d, b: d, l: `${n}, ${f(d)}` }; }) }; }
        const k = +t.slice(0, 4) * 12 + +t.slice(5, 7) - 1 + o * (p === 'y' ? 12 : 1), Y = Math.floor(k / 12), M = k % 12, end = (y, m) => Core.addDays(m === 11 ? `${y + 1}-01-01` : `${y}-${two(m + 2)}-01`, -1);
        if (p === 'y') return { t: `${Y} год`, c: MONTH.map((n, i) => ({ n: n.slice(0, 3).toLowerCase(), a: `${Y}-${two(i + 1)}-01`, b: end(Y, i), l: `${n} ${Y}` })) };
        const last = +end(Y, M).slice(8); return { t: `${MONTH[M]} ${Y}`, c: [1, 8, 15, 22, 29].filter(d => d <= last).map(d => { const z = d === 29 ? last : d + 6, n = d === z ? `${d}` : `${d}–${z}`; return { n, a: `${Y}-${two(M + 1)}-${two(d)}`, b: `${Y}-${two(M + 1)}-${two(z)}`, l: `${n} ${MON[M]}` }; }) };
      };
      const of = s => s.c.map(c => D.filter(b => b.date >= c.a && b.date <= c.b)), S1 = span(o), L1 = of(S1), all = L1.flat(), sum1 = pay(all), was = pay(of(span(o - 1)).flat()), mx = Math.max(1, ...L1.map(pay)), cur = S1.c.findIndex(c => t >= c.a && t <= c.b), pick = W.st.k;
      const than = { w: ['прошлой недели', 'предыдущей недели'], m: ['прошлого месяца', 'предыдущего месяца'], y: ['прошлого года', 'предыдущего года'] }[p][o ? 1 : 0], dif = sum1 - was;
      const by = {}; all.forEach(b => { const n = said(b.items); (by[n] = by[n] || []).push(b); });
      const svc = Object.entries(by).sort((a, b) => pay(b[1]) - pay(a[1])), icon = n => /дет|ребен|ребён/i.test(n) ? 'kid' : /бород|усы/i.test(n) ? 'beard' : 'scis';
      return `<div class="hall2"><div class="ph2"><button class="bk2" data-tab="home" aria-label="Назад">${ic('back')}</button><h1>Статистика</h1></div><div class="per">${[['w', 'Неделя'], ['m', 'Месяц'], ['y', 'Год']].map(([k, n]) => `<button data-per="${k}" aria-pressed="${k === p}">${n}</button>`).join('')}</div>
<div class="rng"><button data-off="-1" aria-label="Раньше">${ic('back')}</button><span>${S1.t}</span><button data-off="1" aria-label="Позже" ${o ? '' : 'disabled'}>${ic('go')}</button></div><p class="sum2">${som(sum1).replace(' сом', ' <i>сом</i>')}</p><p class="sub2">${plural(all.length, 'клиент', 'клиента', 'клиентов')}${was && dif && (o || dif > 0) ? `, на ${som(Math.abs(dif))} ${dif > 0 ? 'больше' : 'меньше'} ${than}` : ''}</p></div>
<div class="under nar">${circles()}<div class="box chart"><div class="cb ${p}">${S1.c.map((c, i) => { const v = pay(L1[i]); return `<button data-col="${i}" class="${i === (pick < 0 ? cur : pick) ? 'td' : ''}" aria-pressed="${i === pick}" aria-label="${c.l}: ${som(v)}">${p !== 'y' && v ? `<b>${som(v).replace(' сом', '')}</b>` : ''}<i style="height:${Math.round(v / mx * 120)}px"></i>${c.n}</button>`; }).join('')}</div><p class="say">${pick < 0 ? 'Нажмите на столбик, чтобы узнать подробнее' : `<b>${S1.c[pick].l}</b>${som(pay(L1[pick]))}, ${plural(L1[pick].length, 'клиент', 'клиента', 'клиентов')}`}</p></div>
<div class="box list">${svc.map(([n, l]) => `<div class="rw"><span class="av" aria-hidden="true">${ic(icon(n))}</span><span><b>${esc(n)}</b><small>${plural(l.length, 'раз', 'раза', 'раз')}</small></span><strong>${som(pay(l))}</strong></div>`).join('') || '<p class="empty">За это время готовых стрижек нет</p>'}</div></div>`;
    },
    // история: все, кто был, по дням, со временем; по нажатию открывается чек
    hist() {
      const t = now().date, y = Core.addDays(t, -1), G = new Map(); real().filter(b => done(b) || b.status === 'noshow').sort(byTime).reverse().forEach(b => G.has(b.date) ? G.get(b.date).push(b) : G.set(b.date, [b]));
      const days = [...G], T = Core.toTime;
      return `<div class="hall2 sm2"><div class="ph2"><button class="bk2" data-tab="home" aria-label="Назад">${ic('back')}</button><h1>История</h1></div><p class="sub2">${mateOn() ? `Клиенты ${esc(gen(mateOn().name))} по дням` : 'Все, кто у вас был, по дням'}</p></div>
<div class="under nar">${circles()}${days.slice(0, W.days).map(([d, l]) => `<div class="box list"><div class="hd"><h2>${d === t ? 'Сегодня' : d === y ? 'Вчера' : `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}${d.slice(0, 4) === t.slice(0, 4) ? '' : ' ' + d.slice(0, 4)}`} <small>${WD[Core.weekday(d)]}</small></h2><span class="tt2">${som(pay(l.filter(done)))}</span></div>${l.map(b => `<button class="rw ${b.status === 'noshow' ? 'nos' : ''}" data-${b.status === 'noshow' ? 'b' : 'chk'}="${b.id}">${ava(b.name)}<span><b>${esc(b.name)}</b><small><i>${T(b.start)}–${T(b.end)}</i><br>${esc(said(b.items))}${b.m && who() === 'all' ? `, у ${esc(gen(b.m.name))}` : ''}</small></span><strong>${b.status === 'noshow' ? 'Не пришёл' : som(val(b)) + (val(b) !== +b.price ? `<small>из ${som(b.price).replace(' сом', '')}</small>` : '')}</strong></button>`).join('')}</div>`).join('') || '<div class="box list"><p class="empty">Здесь появятся все, кого вы подстригли</p></div>'}${days.length > W.days ? '<button class="ln" data-more="1">Показать раньше</button>' : ''}</div>`;
    },
    home() {
      const t = now().date, y = Core.addDays(t, -1), r = real(), on = d => r.filter(b => b.date === d).length, dn = d => r.filter(b => b.date === d && done(b)).length;
      const next = r.filter(b => !b.status && !past(b)).sort(byTime).slice(0, 3), prev = r.filter(done).sort(byTime).reverse();
      const mon = Core.addDays(t, -Core.weekday(t)), wk = WD.map((_, i) => prev.filter(b => b.date === Core.addDays(mon, i))), mx = Math.max(1, ...wk.map(pay)), td = Core.weekday(t), got = pay(wk.flat()), cnt = wk.flat().length;
      const fresh_ = selfs().filter(b => !b.seen).length, rs = (mateOn() || S).rates || [], rate = rs.length ? (rs.reduce((a, n) => a + n, 0) / rs.length).toFixed(1) : '', mt = mateOn();
      const need = [!S.svc.some(s => s.on && s.price) && line('scis', 'Поставьте цены', 'Стрижка, борода и другое', 'svc'), !S.job && (!S.shop.name || !S.shop.addr) && line('pin', 'Название и адрес', 'Как называется ваш барбершоп и где он', 'shop'), !S.hOk && line('clock', 'Проверьте дни и часы', `Сейчас стоит ${hoursText()}`, 'hours'), !S.acc.tel && line('tel', 'Ваш телефон', 'Чтобы клиент мог вам позвонить', 'me')].filter(Boolean);
      const ed = r.filter(b => b.date === t && done(b)), earn = pay(ed), full = ed.reduce((a, b) => a + (+b.price || 0), 0); // только готовые, без «не пришёл»
      const eT = mt ? `Вам, ${eff(ed, mt.log, mt.pct)}с ${som(full).replace(' сом', '')}` : S.job || who() === 'all' ? 'Ваши деньги сегодня' : team().length ? 'Вы подстригли сами' : 'Заработано сегодня';
      const stat = (i, n, t, d, sp, go) => `<button class="box stat" data-sheet="${go}">${ic(i)}<b>${n}</b>${diff(d)}<small>${t}</small>${spark(sp)}</button>`;
      return `<div class="top"><div class="wall" aria-hidden="true"><img src="hall-phone-clean.jpg?v=7d92b5" alt="">${sign(S.shop.name || S.acc.name)}</div><div class="bar">${S.shop.name ? `<span class="nm">${esc(S.shop.name)}</span>` : '<button class="nm nn" data-sheet="shop">Назвать барбершоп</button>'}<button class="bell" data-sheet="news" aria-label="Новые записи: ${fresh_}">${ic('bell')}${fresh_ ? `<b>${fresh_}</b>` : ''}</button><button class="av" data-tab="settings" aria-label="Мои данные">${S.photo ? `<img src="${esc(S.photo)}" alt="">` : esc((S.acc.name || 'М')[0].toUpperCase())}</button></div><div class="hi"><h1>Привет${S.acc.name ? ', ' + esc(S.acc.name) : ''}!</h1><p>Хорошего рабочего дня</p></div></div>
${shutBox()}${need.length ? `<div class="box list steps"><h2>Чтобы клиенты могли записаться</h2>${need.join('')}</div>` : ''}
<div class="stats">${stat('cal', on(t), 'Сегодня записано', on(t) - on(y), last7(on), 'tOn')}${stat('ok', dn(t), 'Сделано сегодня', 0, last7(dn), 'tDone')}<button class="box stat" data-sheet="rate">${ic('star')}<b>${rate || '–'}</b><em></em><small>${rate ? 'Рейтинг' : 'Оценок пока нет'}</small></button><button class="box stat mon" data-sheet="tEarn">${ic('card')}<b>${som(earn).replace(' сом', '<i>сом</i>')}</b><small>${eT}</small></button></div>
${circles()}${mt ? onlySee() : `<button class="gold" data-sheet="add">${ic('calp')}Записать клиента<span class="ar">${ic('go')}</span></button>`}
<div class="cols"><div class="box list"><div class="hd">${ic('cal')}<h2>Ближайшие записи</h2><button class="more" data-tab="sched">Все записи →</button></div>${next.map(b => row(b)).join('') || '<p class="empty">Здесь появятся ваши клиенты</p>'}</div>
<div class="two duo"><button class="box" data-tab="stats"><span class="hd"><h2>Статистика</h2>${ic('go')}</span><small>За неделю</small><strong>${som(got).replace(' сом', ' <i>сом</i>')}</strong><span class="mb" aria-hidden="true">${wk.map((l, i) => `<span class="${i === td ? 'td' : ''}"><i style="height:${Math.round(pay(l) / mx * 52)}px"></i>${WD[i]}</span>`).join('')}</span></button>
<button class="box" data-tab="hist"><span class="hd"><h2>История</h2>${ic('go')}</span><small>За неделю</small><strong>${cnt} <i>${plural(cnt, 'клиент', 'клиента', 'клиентов').replace(/^\d+ /, '')}</i></strong>${prev.length ? `<span class="pile" aria-hidden="true">${prev.slice(0, 3).map(b => ava(b.name)).join('')}${cnt > 3 ? `<span class="av mr">+${cnt - 3}</span>` : ''}</span><small>Последний: ${esc(prev[0].name)},<br>${prev[0].date === t ? 'сегодня' : prev[0].date === y ? 'вчера' : day(prev[0].date)} в ${Core.toTime(prev[0].start)}</small>` : '<small style="margin-top:12px">Здесь будут все, кого вы подстригли</small>'}</button></div></div>`;
    },
    sched() {
      const n = now(); if (!W.day || W.day < n.date) W.day = n.date;
      const mt = mateOn(), P = mt || S, all_ = who() === 'all' && !!team().length, on = works(P, W.day), L = (mt ? [...ofMate(mt), ...mt.books.filter(b => b.block)] : all_ ? [...real('all'), ...S.books.filter(b => b.block)] : S.books).filter(b => b.date === W.day).map(b => ({ ...b, k: b.block ? 'block' : 'b' }));
      if (on && !all_) { // свободные промежутки между записями
        if (P.bF && P.bT && !L.some(b => b.start < Core.toMin(P.bT) && b.end > Core.toMin(P.bF))) L.push({ k: 'lunch', start: Core.toMin(P.bF), end: Core.toMin(P.bT) });
        let c = Core.toMin(P.from); if (W.day === n.date) c = Math.max(c, Math.ceil(n.min / 15) * 15); const gaps = [];
        L.filter(b => b.status !== 'noshow').sort((a, b) => a.start - b.start).forEach(b => { if (b.start - c >= 30) gaps.push([c, b.start]); c = Math.max(c, b.end); });
        if (Core.toMin(P.to) - c >= 30) gaps.push([c, Core.toMin(P.to)]); gaps.forEach(([start, end]) => L.push({ k: 'free', start, end }));
      }
      L.sort((a, b) => a.start - b.start); const g = L.filter(b => b.k === 'b' && b.status !== 'noshow'), T = Core.toTime;
      const item = b => b.k === 'b' ? `<div class="rw ${inChair(b) ? 'sit' : done(b) || b.status ? 'past' : ''}"><time>${T(b.start)}</time><span><b>${esc(b.name)}</b><small>${esc(said(b.items))}, ${all_ && team().length ? (b.m ? 'к ' + esc(dat(b.m.name)) : 'к вам') : som(b.price).replace(' сом', '&nbsp;сом')}</small></span>${inChair(b) ? '<span class="stt">В кресле</span>' : b.status === 'noshow' ? '<span class="stt no">Не пришёл</span>' : done(b) ? `<span class="stt ok">${ic('chk')}Готово</span>` : ''}${b.m ? '<span class="nod"></span>' : `<button class="dots" data-b="${b.id}" aria-label="Действия: ${esc(b.name)}">${ic('dots')}</button>`}</div>` : b.k === 'free' ? mt ? `<div class="free"><time>${T(b.start)}</time><span>Свободно до ${T(b.end)}</span></div>` : `<button class="free" data-free="${b.start}"><time>${T(b.start)}</time><span>Свободно до ${T(b.end)}</span>${ic('plus')}</button>` : `<div class="rw hatch" style="min-height:50px"><time>${T(b.start)}</time><span style="color:var(--mu)">${b.k === 'lunch' ? 'Обед' : 'Закрыто'} до ${T(b.end)}</span>${b.k === 'block' && !mt ? `<button class="more" data-open="${b.id}">Открыть</button>` : ''}</div>`;
      // длинный день не листаем: прошедшие свёрнуты в строку, дальше видно пять ближайших
      const gone = W.day === n.date ? L.filter(b => b.k === 'b' ? done(b) || b.status === 'noshow' && b.end <= n.min : b.end <= n.min) : [], hideG = gone.length > 1, rest = hideG ? L.filter(b => !gone.includes(b)) : L, cut5 = rest.length > 6, ppl = gone.filter(b => b.k === 'b').length;
      const fbtn = (k, o, t) => `<button type="button" class="fbt" data-fold="${k}" aria-expanded="${!!o}"><span>${t}</span>${ic('chd')}</button>`;
      const fold = (hideG ? fbtn('g', W.fg, ppl ? `Уже прошли: ${plural(ppl, 'человек', 'человека', 'человек')}` : 'Уже прошло') + (W.fg ? gone.map(item).join('') : '') : '') + (cut5 && !W.fm ? rest.slice(0, 5) : rest).map(item).join('') + (cut5 ? fbtn('m', W.fm, W.fm ? 'Свернуть' : `Показать ещё ${rest.length - 5}`) : '');
      return `<div class="ph1"><h1>Расписание</h1>${mt ? `<span class="more2">${P.from}–${P.to}</span>` : '<button class="more" data-sheet="hours">Мои часы</button>'}</div><div class="nar sch">${circles()}<div class="days">${Array.from({ length: Core.DAYS_AHEAD }, (_, i) => Core.addDays(n.date, i)).map(d => { const c = real().filter(b => b.date === d && b.status !== 'noshow').length; return `<button data-day="${d}" aria-pressed="${d === W.day}">${d === n.date ? 'сегодня' : WD[Core.weekday(d)]}<b>${+d.slice(8)}</b>${c || (works(P, d) ? 'пусто' : 'вых.')}</button>`; }).join('')}</div>
<div class="hd"><h2>${day(W.day)}</h2><span style="color:var(--mu)">${plural(g.length, 'запись', 'записи', 'записей')}, ${som(pay(g))}</span></div>${!mt && (S.off || []).includes(W.day) ? offBox() : ''}<div class="box list fold">${fold || `<p class="empty" style="border:0">${all_ ? 'Записей нет' : on ? 'На сегодня всё' : 'Выходной'}</p>`}</div>
${mt ? onlySee() : `<div class="bt2"><button class="ln" data-sheet="block">${ic('lock')}Закрыть время</button><button class="gold" data-sheet="add">${ic('plus')}Записать</button></div>`}</div>`;
    },
    settings() {
      const p = said(S.svc.filter(s => s.on && s.price).map(s => s.name));
      return `<div class="ph1"><h1>Настройки</h1></div><div class="nar"><div class="box me">${ava(S.acc.name, S.photo)}<div><b>${esc(S.acc.name)}</b><small>${esc(S.acc.mail)}</small>${S.acc.tel ? `<small>${esc(S.acc.tel)}</small>` : ''}<label><input type="file" id="ph" accept="image/*">${S.photo ? 'Поменять фото' : 'Поставить фото'}</label></div><button type="button" class="pn2" data-sheet="me" aria-label="Изменить имя и телефон">${ic('pen')}</button></div><div class="opts"><div class="box list">${line('scis', 'Услуги и цены', p || 'Ещё не указаны', 'svc')}${line('clock', 'Дни и часы', hoursText(), 'hours')}${S.job ? line('team', 'Где работаю', `${S.shop.name}, ${S.job.boss} берёт ${S.job.pct}%`, 'job') : line('pin', 'Название и адрес', S.shop.addr || S.shop.name || 'Ещё не указаны', 'shop') + line('team', 'Сотрудники', teamText(), 'staff')}${S.invite ? line('bell', 'Приглашение', `${S.invite.boss} зовёт вас в ${S.invite.shop.name}`, 'invite') : ''}</div><h3>Для клиентов</h3><div class="box list">${line('qr', 'Мой QR-код', 'Клиенты записываются по нему', 'ready')}</div><h3>Приложение</h3><div class="box list">${line('brush', 'Оформление', `${MODES.find(m => m[0] === L.mode)[2]}, ${ACC.find(a => a[0] === L.ac)[1].toLowerCase()}`, 'look')}${S.job ? '' : line('card', 'Подписка', freeTxt(), 'sub')}${line('hlp', 'Помощь', 'Напишите или позвоните нам', 'help')}</div></div><button class="ln" id="out">${ic('out')}Выйти</button></div>`;
    }
  };
  function hoursText() { const d = S.week.map((v, i) => v ? i : -1).filter(i => i >= 0); return (d.length === 7 ? 'Каждый день' : d.length > 2 && d[d.length - 1] - d[0] === d.length - 1 ? `${WD[d[0]]}–${WD[d[d.length - 1]]}` : d.map(i => WD[i]).join(', ')) + `, ${S.from}–${S.to}`; }

  function work(t, anim = true) {
    if (S.demo && !S.back && (S.demo !== now().date || S.v !== 2)) { const k = S; S = sample(); S.photo = k.photo; save(); }
    const lock = shut(S); if (lock) t = 'home'; document.body.classList.toggle('locked', lock);
    view = 'work'; W.tab = t; $('work').hidden = false; $('cl').hidden = true; document.body.classList.remove('in-cl'); document.body.classList.add('in-work', 'go-now'); /* go-now: после выхода форма не ждёт заставку */ document.body.classList.remove('deep'); document.body.dataset.view = 'work';
    const x = document.querySelector('#wv .days')?.scrollLeft; $('wv').innerHTML = `${S.back ? `<button type="button" class="eyeb" data-eye="0">${ic('eye')}<span>Так видит ${esc(S.acc.name)}</span><b>Вернуться</b></button>` : ''}<div class="${anim ? 'wv' : ''}">${lock ? lockHtml() : TAB[t]()}</div>`;
    const ds = document.querySelector('#wv .days'); if (ds && x) ds.scrollLeft = x;
    $('lg').textContent = S.shop.name || S.acc.name; $('tb').querySelectorAll('button').forEach(b => b.remove());
    $('tb').insertAdjacentHTML('beforeend', TABS.map(([i, n, k]) => `<button data-tab="${k}" ${k === t || k === 'home' && (t === 'stats' || t === 'hist') ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join(''));
    tint(); if (anim) scrollTo(0, 0); if (anim && t === 'home') offers();
  }
  let tt; const toast = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };

  /* оформление: тема, фон и цвет кнопок. Хранится на этом устройстве, как в main taxi */
  const MODES = [['light', 'sun', 'Светлая'], ['dark', 'moon', 'Тёмная'], ['system', 'phone', 'Как в телефоне']];
  const ACC = [['pink', 'Розовый', '#c2185b'], ['gold', 'Золотой', '#e6c08a'], ['mono', 'Строгий', ''], ['red', 'Красный', '#c9302c'], ['blue', 'Синий', '#1e5bb8'], ['teal', 'Бирюзовый', '#0c7480'], ['green', 'Зелёный', '#2e7d32'], ['violet', 'Фиолетовый', '#6a3fb5']];
  // фон: ключ, название, фон, подсветка, карточка
  const BGS = [[['white', 'Белый', '#ffffff', '#ffffff', '#ffffff'], ['cream', 'Кремовый', '#f6efe4', '#faf5ec', '#fffdf9'], ['grey', 'Серый', '#eceff2', '#f2f4f6', '#ffffff']], [['black', 'Чёрный', '#0a0908', '#1b1512', '#14110f'], ['navy', 'Ночной синий', '#0a1122', '#14203c', '#121b32'], ['graph', 'Графит', '#1a1c20', '#24272c', '#25282e']]];
  const LKEY = 'main-barber-look-2', mq = matchMedia('(prefers-color-scheme: dark)');
  const L = { mode: 'light', bg: ['white', 'black'], ac: 'pink' };
  try { const o = JSON.parse(localStorage.getItem(LKEY)) || {}; if (MODES.some(m => m[0] === o.mode)) L.mode = o.mode; if (ACC.some(a => a[0] === o.ac)) L.ac = o.ac; [0, 1].forEach(i => { if (BGS[i].some(b => b[0] === o.bg?.[i])) L.bg[i] = o.bg[i]; }); } catch { }
  const saveLook = () => { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch { } };
  const dark = () => L.mode === 'dark' || L.mode === 'system' && mq.matches;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
  const lum = h => rgb(h).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  const con = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const readable = (c, on, to) => { let t = 0, v = c; while (t < 1 && on.some(u => con(v, u) < 4.6)) v = mix(c, to, t = Math.min(1, t + .04)); return v; }; // надписи цвета кнопок всегда читаются
  const accent = (k, d) => ACC.find(a => a[0] === k)[2] || (d ? '#f3f1ee' : '#1b1816'), onAcc = c => con(c, '#ffffff') > 4.5 ? '#ffffff' : '#17110a';
  function paint() {
    const d = dark(), [, , b, b2, card] = BGS[d ? 1 : 0].find(x => x[0] === L.bg[d ? 1 : 0]), ac = accent(L.ac, d), on = onAcc(ac), ink = d ? '#f6f3ef' : '#1a1613', el = d ? mix(card, '#ffffff', .07) : mix(b, '#1a1613', .04), soft = mix(card, ac, d ? .2 : .12);
    const v = { b, b2, card, sh: d ? mix(card, '#ffffff', .02) : card, ink, i2: mix(ink, b, d ? .18 : .25), mu: mix(ink, b, d ? .34 : .36), el, ln: d ? '#ffffff1c' : '#1a161317', ln2: d ? '#ffffff33' : '#1a161333', br: mix(ink, b, d ? .66 : .74),
      ac, ac1: mix(ac, '#ffffff', on === '#ffffff' ? 0 : .2), ac3: on === '#ffffff' ? mix(ac, '#000000', .2) : ac, ac2: L.ac === 'gold' ? mix(ac, '#8a5a1e', .12) : ac, on, at: readable(ac, [b, card, el, soft], d ? '#ffffff' : L.ac === 'gold' ? '#6e3f00' : '#000000'), atd: readable(accent(L.ac, true), ['#0c0a09', '#2c2622'], '#ffffff'), soft, soft2: ac + (d ? '40' : '4d'), edge: con(ac, b) < 1.9 ? '#ffffff26' : '#0000',
      ok: d ? '#6fd898' : '#1f7a3d', okb: d ? '#5fd38a24' : '#1f7a3d1c', rd: d ? '#f5a79b' : '#b3261e', rdb: d ? '#e4604f2b' : '#b3261e17', nav: b + 'f2', cs: d ? 'dark' : 'light', shd: d ? 'none' : '0 1px 2px #1a16130a,0 6px 20px #1a16130d', safe: d ? '#0000' : '#0c0a09' };
    const r = document.documentElement; r.dataset.th = d ? 'dark' : 'light'; for (const k in v) r.style.setProperty('--' + k, v[k]); tint();
  }
  const tint = () => { document.querySelector('meta[name=theme-color]').content = !$('cl').hidden || $('work').hidden || ['home', 'stats', 'hist'].includes(W.tab) && !dark() ? '#0c0a09' : document.documentElement.style.getPropertyValue('--b'); };
  mq.addEventListener('change', () => { if (L.mode === 'system') paint(); });
  const lookHtml = () => { const d = dark(), n = d ? 1 : 0, ac = accent(L.ac, d); return `<div class="look"><h3>Тема</h3><div class="g3">${MODES.map(([k, i, t]) => `<button data-look="mode:${k}" aria-pressed="${k === L.mode}">${ic(i)}${t}</button>`).join('')}</div><h3>Фон</h3><div class="g3">${BGS[n].map(([k, t, b]) => `<button data-look="bg:${k}" aria-pressed="${k === L.bg[n]}"><span class="sw" style="background:${b}"><i style="background:${mix(b, d ? '#ffffff' : '#1a1613', .14)}"></i><i style="background:${ac}"></i></span>${t}</button>`).join('')}</div><h3>Цвет кнопок</h3><div class="g4">${ACC.map(([k, t]) => { const c = accent(k, d); return `<button data-look="ac:${k}" aria-pressed="${k === L.ac}"><i style="background:${c};color:${onAcc(c)}">${k === L.ac ? ic('chk') : ''}</i>${t}</button>`; }).join('')}</div><div class="gold demo2" aria-hidden="true">${ic('calp')}Так выглядит кнопка</div></div>`; };
  paint();

  /* окна снизу */
  const A = { ids: [], date: '', start: null, kd: '' };
  const HEAD = { pay: 'Оплата', me: 'Имя и телефон', help: 'Помощь', way: 'Как доехать', svc: 'Услуги и цены', hours: 'Дни и часы', shop: 'Название и адрес', ready: 'Мой QR-код', add: 'Записать клиента', block: 'Закрыть время', news: 'Новые записи', sub: 'Подписка', look: 'Оформление', rate: 'Рейтинг', share: 'Поделиться', staff: 'Сотрудники', mate: 'Новый сотрудник', send: 'Отправьте ссылку', job: 'Где работаю', move: 'Предупредите клиентов', insta: 'Ссылка в Instagram', tOn: 'Сегодня записано', tDone: 'Сделано сегодня', tEarn: 'Заработано сегодня' };
  const close = () => { $('dlg').close(); view = $('cl').hidden ? 'work' : 'cl'; };
  function sheet(id, html, title) {
    document.querySelectorAll('#dlg .sh').forEach(e => e.hidden = true);
    const k = html == null ? id : 'any'; $('any').innerHTML = html ?? ''; // старое окно стираем: его вид не должен влиять на новое
    $(k).hidden = false; view = k; $('dT').textContent = title || HEAD[id]; err(''); draw[id] && draw[id](); $('dlg').querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
    if (!$('dlg').open) $('dlg').showModal(); if (id === 'add') { spin($('aD'), A.date); spin($('aT'), A.start); } $('dlg').scrollTop = 0; $('dT').focus({ preventScroll: true });
  }
  const saved = t => { close(); work(W.tab, false); toast(t || 'Сохранено'); };
  const strip = (cur, f) => Array.from({ length: Core.DAYS_AHEAD }, (_, i) => Core.addDays(now().date, i)).map(d => `<button type="button" data-d="${d}" aria-pressed="${d === cur}" ${f && !f(d) ? 'disabled' : ''}>${d === now().date ? 'сегодня' : WD[Core.weekday(d)]}<b>${+d.slice(8)}</b>${MON[+d.slice(5, 7) - 1].slice(0, 3)}</button>`).join('');
  const aSvc = () => S.svc.filter(s => A.ids.includes(s.id));
  // барбер может записать и того, кто уже пришёл: время с ближайшего получаса
  const aSlots = d => { const n = now(); return Core.freeSlots({ ...cfg(S), step: 15 }, busy(S).filter(b => b !== A.mv), d, A.mv ? A.mv.end - A.mv.start : sum(aSvc(), 'dur') || 30, { date: n.date, min: n.min - 45 }); };
  /* барабан дня и времени, как в айфоне: крутится пальцем, колесом или стрелками, занятого времени в нём нет */
  const ROW = 38, at = c => Math.max(0, Math.min(c.children.length - 1, Math.round(c.scrollTop / ROW)));
  const shade = c => { const k = at(c); [...c.children].forEach((e, i) => { e.dataset.k = Math.min(3, Math.abs(i - k)); e.setAttribute('aria-selected', i === k); }); if (c.children[k]?.id) c.setAttribute('aria-activedescendant', c.children[k].id); };
  const spin = (c, v, smooth) => { const i = [...c.children].findIndex(e => e.dataset.v === String(v)); if (i < 0) return; c.scrollTo({ top: i * ROW, behavior: smooth ? 'smooth' : 'instant' }); if (!smooth) shade(c); };
  function hours_() { // свободное время выбранного дня; если прежнее не подходит, берём ближайшее
    const f = aSlots(A.date), n = now(), want = A.start ?? (A.date === n.date ? n.min : 0);
    A.start = f.includes(A.start) ? A.start : f.find(m => m >= want) ?? f[f.length - 1] ?? null;
    $('aT').innerHTML = f.map(m => `<div role="option" id="t${m}" data-v="${m}">${Core.toTime(m)}</div>`).join('') || `<div class="off">${works(S, A.date) ? 'нет мест' : 'выходной'}</div>`;
    A.start == null ? ($('aT').scrollTop = 0, shade($('aT'))) : spin($('aT'), A.start);
  }
  function settle(c) { // барабан остановился: запоминаем, что под полоской
    const v = c.children[at(c)]?.dataset.v; if (!v || !$('dlg').open) return; err('');
    if (c === $('mP')) { M.pct = +v; mSay(); } else if (c === $('oP')) O.price = +v; else if (c === $('oM')) O.dur = +v;
    else if (c === $('aT')) A.start = +v; else if (v !== A.date) { A.date = v; hours_(); }
  }
  for (const c of [$('aD'), $('aT'), $('oP'), $('oM'), $('mP')]) {
    let t; c.onscroll = () => { shade(c); clearTimeout(t); t = setTimeout(() => settle(c), 110); };
    c.onclick = e => { const o = e.target.closest('[data-v]'); if (o && c === $('oP') && o.dataset.k === '0') typing(true); else if (o) spin(c, o.dataset.v, true); };
    c.onkeydown = e => { const k = { ArrowDown: 1, ArrowUp: -1, PageDown: 4, PageUp: -4 }[e.key]; if (!k) return; e.preventDefault(); const o = c.children[Math.max(0, Math.min(c.children.length - 1, at(c) + k))]; if (o?.dataset.v) { spin(c, o.dataset.v); settle(c); } };
  }
  /* мой QR-код: картинка, ссылка, «Поделиться» */
  let pic = null; const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1;
  const sign_ = () => S.job ? `${S.acc.name}, ${S.shop.name}` : S.shop.name || S.acc.name || 'Барбер';
  const cells = t => { const q = QRlib(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return [n, d]; };
  const linkRow = (u = '') => `<div class="lnk">${ic('link')}<span>${esc((u || urlOf(S)).replace(/^https:\/\/[^/]+\//, ''))}</span><button type="button" data-q="copy" data-u="${esc(u)}">${ic('copy')}<b>Копировать</b></button></div>`;
  async function poster() { // картинка, которую барбер сохранит или распечатает
    const c = document.createElement('canvas'), g = c.getContext('2d'), W_ = c.width = 1080, H = c.height = 1440, css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim(), F = s => `${s}px Manrope, sans-serif`;
    try { await Promise.all([document.fonts.load('800 ' + F(80), 'Бa'), document.fonts.load('600 ' + F(40), 'Бa')]); } catch { }
    const grad = (x, y, r) => { const l = g.createLinearGradient(x, y, x + r, y + r); l.addColorStop(0, v('--ac') || '#c2185b'); l.addColorStop(1, v('--ac3') || v('--ac') || '#a8124e'); return l; };
    g.fillStyle = '#f4f1ef'; g.fillRect(0, 0, W_, H); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(80, 170, 920, 1090, [64, 64, 0, 0]); g.fill();
    g.beginPath(); for (let x = 80; x < 1000; x += 46) { g.moveTo(x, 1259); g.lineTo(x + 23, 1284); g.lineTo(x + 46, 1259); } g.fill();
    g.fillStyle = '#f4f1ef'; g.beginPath(); g.arc(540, 176, 104, 0, 7); g.fill(); g.fillStyle = grad(454, 90, 172); g.beginPath(); g.arc(540, 176, 86, 0, 7); g.fill();
    g.save(); g.translate(540 - 48, 176 - 48); g.scale(4, 4); g.strokeStyle = v('--on') || '#fff'; g.lineWidth = 1.7; g.lineCap = 'round'; g.stroke(new Path2D('M9.200 17.500a2.700 2.700 0 1 1-5.400 0 2.700 2.700 0 1 1 5.400 0M20.200 17.500a2.700 2.700 0 1 1-5.400 0 2.700 2.700 0 1 1 5.400 0M8.200 15.300L17 4M15.800 15.300L7 4')); g.restore();
    g.textAlign = 'center'; const fit = (t, y, size, w, col) => { do g.font = `${w} ${F(size)}`; while (g.measureText(t).width > 800 && (size -= 2) > 20); g.fillStyle = col; g.fillText(t, 540, y); };
    fit(sign_(), 372, 84, 800, '#1a1613'); fit('Наведите камеру и запишитесь', 438, 42, 600, '#53504e');
    g.strokeStyle = '#ddd6d0'; g.lineWidth = 5; g.setLineDash([18, 14]); g.beginPath(); g.moveTo(80, 492); g.lineTo(1000, 492); g.stroke();
    const [n, d] = cells(qrOf(S)), k = Math.floor(660 / n); g.save(); g.translate(540 - n * k / 2, 870 - n * k / 2); g.scale(k, k); g.fillStyle = '#0f0d0c'; g.fill(new Path2D(d)); g.restore();
    if (S.shop.addr) fit([S.shop.addr, S.shop.mark].filter(Boolean).join(', '), 1372, 40, 600, '#53504e');
    return new Promise(r => c.toBlob(r, 'image/png'));
  }
  draw.ready = () => {
    const [n, d] = cells(qrOf(S));
    const need1 = !S.svc.some(x => x.on && x.price) ? ['svc', 'Поставить цены'] : !S.shop.addr ? ['shop', 'Указать адрес'] : null; $('ready').querySelector(':scope>.hint').hidden = !!need1;
    if (need1) { $('qrs').innerHTML = `<div class="emp2"><i>${ic('qr')}</i><b>Код почти готов</b><p>Поставьте цены и укажите адрес. Без них клиент не сможет записаться</p></div><button type="button" class="go" data-sheet="${need1[0]}">${need1[1]}</button>`; return; }
    $('qrs').innerHTML = `<div class="rcp tkt"><div class="pap"><span class="lg2">${ic('scis')}</span><h3>${esc(sign_())}</h3><p>Наведите камеру и запишитесь</p><hr><div class="qr2"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="QR-код: ${esc(sign_())}" shape-rendering="crispEdges"><path d="${d}"/></svg></div></div><div class="zz"></div></div>${linkRow()}<div class="acts2"><button type="button" class="ln" data-q="save">${ic('down')}<span>Сохранить</span></button><button type="button" class="go" data-q="share">${ic('up')}Поделиться</button></div>`;
    pic = null; poster().then(b => pic = b, () => { });
  };
  const copied = async b => { // «Копировать»: старым телефонам запасной способ
    const u = b?.dataset.u || urlOf(S); let ok = false; try { await navigator.clipboard.writeText(u); ok = true; } catch { const t = document.createElement('textarea'); t.value = u; t.style.cssText = 'position:fixed;opacity:0'; $('dlg').append(t); t.select(); try { ok = document.execCommand('copy'); } catch { } t.remove(); }
    if (b && b.querySelector('b')) { const t = b.querySelector('b'); t.textContent = ok ? 'Готово' : 'Не вышло'; b.classList.toggle('yes', ok); setTimeout(() => { t.textContent = 'Копировать'; b.classList.remove('yes'); }, 2200); } return ok;
  };
  const shareTxt = () => `Запишитесь ко мне на стрижку: ${sign_()}`;
  $('dlg').addEventListener('click', async e => {
    const b = e.target.closest('[data-q]'); if (!b) return; const q = b.dataset.q;
    if (q === 'copy') return copied(b);
    if (q === 'share') { const u = encodeURIComponent(urlOf(S)), t = encodeURIComponent(shareTxt());
      return sheet('share', `<div class="shr"><div class="apps"><a href="https://wa.me/?text=${t}%0A${u}" target="_blank" rel="noopener"><i style="background:#25a65a">${ic('wa')}</i>WhatsApp</a><a href="https://t.me/share/url?url=${u}&text=${t}" target="_blank" rel="noopener"><i style="background:#2f9fdc">${ic('tg')}</i>Telegram</a><button type="button" data-q="insta"><i style="background:linear-gradient(45deg,#f0902f,#d52d72 55%,#7b3fc4)">${ic('ig')}</i>Instagram</button>${navigator.share ? `<button type="button" data-q="more"><i style="background:#77716d" class="dt3">${ic('dots')}</i>Ещё</button>` : ''}</div><p class="p">Клиент откроет ссылку и запишется сам</p>${linkRow()}</div>`); }
    if (q === 'more') { try { await navigator.share({ title: sign_(), text: shareTxt(), url: urlOf(S) }); } catch { } return; }
    if (q === 'insta') { const ok = await copied(); return sheet('insta', `<div class="shr">${ok ? `<p class="okk">${ic('chk')}Ссылка скопирована</p>` : linkRow()}<ol><li><i>1</i>Откройте свой Instagram и нажмите «Редактировать профиль»</li><li><i>2</i>Нажмите «Ссылки», потом «Добавить внешнюю ссылку»</li><li><i>3</i>Вставьте ссылку и сохраните. Клиенты нажмут и попадут к вам</li></ol><a class="go" href="https://www.instagram.com/" target="_blank" rel="noopener">${ic('ig')}Открыть Instagram</a></div>`); }
    if (q === 'save') {
      const t = b.querySelector('span'), f = pic || await poster(), name = `qr-${slug(S)}.png`, file = new File([f], name, { type: 'image/png' });
      if (iOS && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch { } return; } // на айфоне в фото сохраняет сам телефон: «Сохранить изображение»
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); t.textContent = 'Сохранено'; setTimeout(() => t.textContent = 'Сохранить', 2200);
    }
  });
  /* ---- сотрудники ---- */
  const teamText = () => { const l = mates().filter(t => t.state !== 'gone'); return l.length ? said(l.map(t => t.name + (t.state === 'wait' ? ' (ждём)' : ''))) .replace(/, (.)/g, (m, c) => ', ' + c.toUpperCase()).replace(/ и (.)/, (m, c) => ' и ' + c.toUpperCase()) : 'Пока никого, нажмите и добавьте'; };
  const tick = (h, body) => `<div class="rcp tkt"><div class="pap"><span class="lg2">${ic('scis')}</span><h3 id="askT">${esc(h)}</h3>${body}</div><div class="zz"></div></div>`;
  const choose = (h, body, no, yes, onYes, onNo) => { // вопрос с двумя своими кнопками
    const a = $('ask'); a.innerHTML = tick(h, `${body}<div class="yn">${no ? `<button type="button" id="askY">${no}</button>` : ''}<button type="button" id="askN" ${no ? '' : 'style="grid-column:1/3"'}>${yes}</button></div>`);
    if (no) $('askY').onclick = () => { a.close(); onNo?.(); }; $('askN').onclick = () => { a.close(); onYes?.(); }; a.onclick = null; if (!a.open) a.showModal(); $('askN').focus({ focusVisible: false }); };
  const M = { id: '', pct: 50 }, one_ = () => S.svc.find(x => x.on && x.price) || { name: 'Стрижка', price: 500 };
  const mSay = () => { const x = one_(), a = Math.round(x.price * M.pct / 100); $('mS').innerHTML = `${esc(x.name)} ${som(x.price)}: вам <b>${som(a).replace(' сом', '')}</b>, ему <b>${som(x.price - a).replace(' сом', '')}</b>`; };
  const note = t => t.state === 'wait' ? t.exp < now().date ? 'ссылка устарела, отправьте снова' : 'ждём ответа' : t.state === 'no' ? 'отказался' : t.next ? `ждём согласия на ${t.next}%` : t.ref ? `не согласился на ${t.ref}%` : 'работает';
  const staff = () => { const l = mates().filter(t => t.state !== 'gone'), n = S.plan == null ? 0 : PLANS[S.plan][3];
    sheet('staff', l.length ? `<div class="stf"><div class="crd">${l.map(t => `<button type="button" class="mrow" data-mate="${t.id}" aria-label="Изменить: ${esc(t.name)}"><i class="av">${t.photo ? `<img src="${esc(t.photo)}" alt="">` : esc(t.name.trim()[0].toUpperCase())}</i><span><b>${esc(t.name)}</b><small class="${t.state === 'ok' && !t.next && !t.ref ? '' : 'wt'}">${note(t)}</small></span><strong>${t.pct}%</strong><i class="pn2">${ic('pen')}</i></button>`).join('')}</div>${n ? `<p class="hint">${n > 8 ? 'Тариф «Безлимит»' : `Тариф на ${n} барбера: занято ${crew()} из ${n}`}</p>` : ''}<button type="button" class="go" data-mate="">${ic('plus')}Добавить сотрудника</button></div>` : `<div class="stf"><div class="emp2"><i>${ic('team')}</i><b>Пока вы один</b><p>Добавьте барберов, которые работают в вашем зале</p></div><button type="button" class="go" data-mate="">${ic('plus')}Добавить сотрудника</button></div>`); };
  const openMate = t => {
    if (!t && crew() + 1 > (S.plan == null ? 1 : PLANS[S.plan][3])) { W.plan = PLANS.findIndex(p => p[3] >= crew() + 1); W.need = true; return sheet('sub', subHtml()); }
    const w = t && t.state !== 'ok'; M.id = t ? t.id : ''; M.pct = t ? t.next || t.pct : 50; $('mW').hidden = !!t; $('mN').value = '';
    $('mP').innerHTML = Array.from({ length: 100 }, (_, i) => `<div role="option" id="q${i + 1}" data-v="${i + 1}">${i + 1}%</div>`).join('');
    $('mG').textContent = !t ? 'Отправить приглашение' : w ? 'Отправить ссылку снова' : 'Сохранить'; $('mD').hidden = !t; $('mD').textContent = w ? 'Отменить приглашение' : 'Убрать из сотрудников';
    $('mE').hidden = !(t && S.demo && !S.back && t.state !== 'no'); $('mE').textContent = t ? w ? `Пример: открыть приглашение, как ${t.name}` : `Пример: посмотреть, как видит ${t.name}` : ''; $('mE').dataset.eye = t ? t.id : '';
    $('mH').hidden = !(t && !w); $('mH').textContent = t ? `Новый процент заработает, когда ${t.name} согласится` : '';
    sheet('mate', null, t ? t.name : 'Новый сотрудник'); spin($('mP'), M.pct); mSay(); if (!t) $('mN').focus(); };
  on('mate', () => { settle($('mP')); let t = S.team?.find(t => t.id === M.id);
    if (!t) { const name = $('mN').value.trim(); if (name.length < 2) { err('Напишите имя'); return $('mN').focus(); } if (mates().some(x => x.state !== 'gone' && x.name.toLowerCase() === name.toLowerCase())) return err('Такой сотрудник уже есть');
      const { svc, week, from, to, bF, bT } = fresh(); t = { id: uid(), name, pct: M.pct, log: [], svc, books: [], week, from, to, bF, bT, rates: [], photo: '' }; (S.team = S.team || []).push(t); }
    if (t.state !== 'ok') { Object.assign(t, { state: 'wait', pct: M.pct, code: t.code || uid() + uid().slice(0, 4), exp: Core.addDays(now().date, 3) }); save(); work(W.tab, false); return sendTo(t); }
    t.ref = 0; t.next = M.pct === t.pct ? 0 : M.pct; save(); staff(); });
  $('mD').onclick = () => { const t = S.team.find(t => t.id === M.id), w = t.state !== 'ok', off = () => { if (w) S.team = S.team.filter(x => x !== t); else { t.state = 'gone'; t.end = nowT(); t.next = 0; } save(); work(W.tab, false); staff(); };
    asking(f => tick(t.name, `<p>${w ? 'Ссылка перестанет работать' : 'Его записи и деньги останутся у него. Ваш доход с него за прошлое сохранится'}</p>${f}`), w ? 'Отменить приглашение?' : 'Убрать из сотрудников?', 'Да, убрать', off); };
  const sendTo = t => { const u = `${BASE}?i=${t.code}`, e = encodeURIComponent, x = `${S.acc.name || 'Барбер'} приглашает вас работать в ${S.shop.name || 'барбершопе'}. Откройте ссылку:`;
    sheet('send', `<div class="stf" data-back="staff"><p class="p" style="text-align:center">${esc(t.name)} откроет ссылку и согласится</p><div class="apps"><a href="https://wa.me/?text=${e(x)}%0A${e(u)}" target="_blank" rel="noopener"><i style="background:#25a65a">${ic('wa')}</i>WhatsApp</a><a href="https://t.me/share/url?url=${e(u)}&text=${e(x)}" target="_blank" rel="noopener"><i style="background:#2f9fdc">${ic('tg')}</i>Telegram</a></div>${linkRow(u)}<p class="hint">Ссылка только для него, работает 3 дня</p>${S.demo ? `<button type="button" class="txt2" data-eye="${t.id}">Пример: открыть, как ${esc(t.name)}</button>` : ''}</div>`, `Отправьте ${dat(t.name)}`); };
  // в примере можно посмотреть приложение глазами сотрудника: хозяин ждёт в S.back
  const eyeIn = t => { const back = S, { svc, books, week, from, to, bF, bT, rates, photo, log, hOk, off, tel, slug: sl } = t, ok = t.state === 'ok';
    S = { ...fresh(), v: 2, demo: back.demo, in: true, off, slug: sl, acc: { name: t.name, tel: tel || '', mail: slug({ shop: {}, acc: { name: t.name } }) + '@gmail.com' }, svc, books, week, from, to, bF, bT, rates, photo, log, hOk: !!hOk, shop: ok ? { ...back.shop } : { name: '', addr: '', mark: '' }, job: ok ? { boss: back.acc.name, pct: t.pct, next: t.next || 0 } : null, invite: ok ? null : { boss: back.acc.name, shop: { ...back.shop }, pct: t.pct }, eye: t.id, back };
    save(); if ($('dlg').open) close(); W.who = ''; W.seen = false; work('home'); };
  const eyeOut = () => { const back = S.back, t = back.team.find(t => t.id === S.eye); if (t) for (const k of ['svc', 'books', 'week', 'from', 'to', 'bF', 'bT', 'rates', 'photo', 'log', 'hOk', 'off', 'slug']) t[k] = S[k]; if (t) { t.name = S.acc.name; t.tel = S.acc.tel; } S = back; save(); W.seen = true; work('home'); };
  const boss = f => { const t = S.back?.team.find(t => t.id === S.eye); if (t) f(t); }; // отметить ответ у главного
  const join = () => { const v = S.invite, L = own().filter(b => !b.status && !past(b) && !inChair(b)), had = !!S.shop.name;
    if (had) { S.slug = slug(S); S.paused = { shop: S.shop, plan: S.plan, left: left() }; }
    S.shop = { ...v.shop }; S.job = { boss: v.boss, pct: v.pct, next: 0 }; S.log = [...(S.log || []), { t: nowT(), p: v.pct }]; S.invite = null; boss(t => { t.state = 'ok'; t.pct = v.pct; t.log = S.log; }); save(); work('home');
    if (had && L.length) sheet('move', `<div class="stf"><p class="p">Адрес теперь другой: ${esc([S.shop.name, S.shop.addr].filter(Boolean).join(', '))}. Эти люди уже записаны к вам</p>${calls(L)}</div>`); else toast(`Теперь вы работаете в ${S.shop.name}`); };
  const leave = () => { S.log = [...(S.log || []), { t: nowT(), p: 0 }]; const p = S.paused; S.shop = p ? p.shop : { name: '', addr: '', mark: '' }; if (p) { S.plan = p.plan; S.since = Core.addDays(now().date, p.left - FREE); } S.job = S.paused = null; boss(t => { t.state = 'gone'; t.end = nowT(); }); save(); if ($('dlg').open) close(); work('home'); toast(p ? `${p.shop.name} снова открыт` : 'Вы ушли'); };
  const share_ = p => { const x = one_(); return `Со стрижки за ${som(x.price)} вам ${som(x.price - Math.round(x.price * p / 100)).replace(' сом', '')}`; };
  const inviteAsk = () => { const v = S.invite; choose(`${v.boss} приглашает вас`, `<p>работать в ${esc(v.shop.name)}</p><hr><p>С каждой стрижки ему</p><p class="pc3">${v.pct}%</p><p>${share_(v.pct)}</p><hr>`, 'Отклонить', 'Согласиться', () => {
    if (team().length) return choose('Сначала отпустите сотрудников', `<p>У вас работают: ${esc(team().map(t => t.name).join(', '))}. Уберите их в «Сотрудниках», потом соглашайтесь</p>`, '', 'Понятно');
    if (!S.shop.name) return join(); const li = t => `<div>${ic('chk')}${t}</div>`;
    choose(`${S.shop.name} встанет на паузу`, `<hr><div class="wl2">${li(`История и заработок останутся у вас, ${esc(v.boss)} их не увидит`)}${li('Цены и часы останутся ваши')}${li('Свою подписку платить не нужно')}${li(`Старый QR-код приведёт клиентов к вам в ${esc(v.shop.name)}`)}</div><hr>`, 'Назад', 'Понятно', join, inviteAsk);
  }, () => { S.invite = null; boss(t => t.state = 'no'); save(); work(W.tab, false); toast('Вы отказались'); }); };
  const offers = () => { if (W.seen || $('ask').open) return; const sp = $('splash'); if (sp && sp.checkVisibility?.({ opacityProperty: true, visibilityProperty: true })) return void setTimeout(offers, 300); if (view !== 'work') return; if (S.invite) { W.seen = true; return inviteAsk(); }
    const j = S.job; if (!j?.next) return; W.seen = true; choose(`${j.boss} меняет процент`, `<p>Сейчас ему ${j.pct}%, предлагает</p><p class="pc3">${j.next}%</p><p>${share_(j.next)}</p><hr>`, 'Отклонить', 'Согласиться', () => { const p = j.next; S.log = [...S.log, { t: nowT(), p }]; Object.assign(j, { pct: p, next: 0 }); boss(t => Object.assign(t, { pct: p, next: 0, ref: 0, log: S.log })); save(); work('home'); toast(`Теперь ему ${p}%`); }, () => { boss(t => Object.assign(t, { ref: j.next, next: 0 })); j.next = 0; save(); toast(`Остаётся ${j.pct}%`); }); };
  const job = () => sheet('job', `<div class="stf">${tick(S.shop.name, `<p>${esc([S.shop.addr, S.shop.mark].filter(Boolean).join(', '))}</p><hr><p>С каждой стрижки ${esc(dat(S.job.boss))}</p><p class="pc3">${S.job.pct}%</p><p>${share_(S.job.pct)}</p>`)}<p class="hint">Подписку за вас платит ${esc(S.job.boss)}</p><button type="button" class="txt2" data-leave="1">Уйти из ${esc(S.shop.name)}</button></div>`);
  // ссылка-приглашение. Настоящие придут с сервером, пока работают свои и пример: ?i=primer
  const byInvite = c => { const o = S.back || S, t = o.team?.find(t => t.code === c && t.state === 'wait' && t.exp >= now().date); if (t) { if (S.back) S = S.back; return eyeIn(t); }
    if (c === 'den16') { S = sample(); S.since = Core.addDays(now().date, -FREE); W.seen = true; save(); return work('home'); } // пример: бесплатные дни закончились
    if (c === 'primer') { if (S.back) S = S.back; if (!S.in || S.demo) S = sample(true); if (!S.job) S.invite = { boss: 'Азиз', shop: { name: 'Barber Aziz', addr: 'Ош, ул. Масалиева, 5', mark: '' }, pct: 50 }; save(); return work('home'); }
    if (S.in) { work('home'); return toast('Ссылка устарела или уже использована'); } show('login', false); err('Приглашения по ссылке скоро заработают'); };
  /* услуга: цена и время барабаном, цену можно и набрать */
  const O = { id: '', price: 500, dur: 30, on: true };
  const prices = () => { const l = Array.from({ length: 60 }, (_, i) => (i + 1) * 50); if (!l.includes(O.price)) l.push(O.price); l.sort((a, b) => a - b); $('oP').innerHTML = l.map(n => `<div role="option" id="p${n}" data-v="${n}">${som(n)}</div>`).join(''); };
  const typing = on => { const f = $('oI'); if (on === !f.hidden) return; f.hidden = !on; $('oP').classList.toggle('ty', on); if (on) { f.value = O.price; f.focus(); f.select(); } else { const v = +f.value; if (v > 0) { O.price = v; prices(); } spin($('oP'), O.price); } };
  const openOne = s => {
    if (!s && S.svc.length >= 20) return err('Пока можно добавить до 20 услуг');
    Object.assign(O, s ? { id: s.id, price: +s.price || 500, dur: +s.dur, on: s.on || !s.price } : { id: '', price: 500, dur: 30, on: true });
    $('oI').hidden = true; $('oP').classList.remove('ty'); $('oN').value = s ? s.name : ''; $('oW').hidden = !!s && !s.own; $('oD').hidden = !s; $('oV').setAttribute('aria-checked', O.on); prices();
    $('oM').innerHTML = [...new Set([15, 20, 30, 45, 60, 90, 120, O.dur])].sort((a, b) => a - b).map(n => `<div role="option" id="m${n}" data-v="${n}">${mins(n)}</div>`).join('');
    sheet('one', null, s ? s.name : 'Новая услуга'); spin($('oP'), O.price); spin($('oM'), O.dur); if (!s) $('oN').focus();
  };
  $('svs').onclick = e => { const b = e.target.closest('[data-id]'); if (b) openOne(S.svc.find(s => s.id === b.dataset.id)); };
  $('addS').onclick = () => openOne();
  $('oV').onclick = e => { O.on = !O.on; e.currentTarget.setAttribute('aria-checked', O.on); err(''); };
  $('oL').onclick = () => typing(true);
  $('oI').oninput = e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); err(''); };
  $('oI').onblur = () => typing(false);
  $('oI').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); typing(false); } };
  const alone = () => { const me = S.svc.find(s => s.id === O.id); return me && me.on && me.price && !S.svc.some(s => s !== me && s.on && s.price); }; // последняя услуга, к которой можно записаться
  const toList = () => { save(); work(W.tab, false); sheet('svc'); };
  on('one', () => {
    typing(false); settle($('oP')); settle($('oM'));
    const s = S.svc.find(x => x.id === O.id), name = s && !s.own ? s.name : $('oN').value.trim();
    if (!name) { err('Напишите название услуги'); return $('oN').focus(); }
    if (S.svc.some(x => x !== s && x.name.trim().toLowerCase() === name.toLowerCase())) { err('Такая услуга уже есть'); return; }
    if (!O.on && alone()) return err('Это последняя услуга. Без неё к вам не смогут записаться');
    const v = { name, price: O.price, dur: O.dur, on: O.on }; s ? Object.assign(s, v) : S.svc.push({ id: uid(), own: true, ...v }); toList();
  });
  $('oD').onclick = () => {
    const s = S.svc.find(x => x.id === O.id); if (alone()) return err('Это последняя услуга. Без неё к вам не смогут записаться');
    asking(f => `<div class="rcp tkt"><div class="pap"><span class="lg2">${ic('scis')}</span><h3>${esc(s.name)}</h3><p>${mins(s.dur)}${s.price ? ', ' + som(s.price) : ''}</p>${f}</div><div class="zz"></div></div>`, 'Удалить эту услугу?', 'Да, удалить услугу', () => { S.svc = S.svc.filter(x => x !== s); toList(); });
  };
  draw.add = () => {
    const m = A.mv; $('add').classList.toggle('mving', !!m); $('aM').innerHTML = m ? `<b>${esc(m.name)}</b><small>${esc(said(m.items))}, ${day(m.date).toLowerCase()} в ${Core.toTime(m.start)}</small>` : ''; $('add').querySelector('.go').textContent = m ? 'Перенести' : 'Записать';
    $('aS').innerHTML = S.svc.filter(s => s.on && s.price).map(s => `<button type="button" class="pick" data-id="${esc(s.id)}"><span class="ck" aria-pressed="${A.ids.includes(s.id)}"></span><span><b>${esc(s.name)}</b><small>${+s.dur} минут</small></span><em>${som(s.price)}</em></button>`).join('');
    const free = d => aSlots(d).length, ds = Array.from({ length: Core.DAYS_AHEAD }, (_, i) => Core.addDays(now().date, i)); if (!A.date || !free(A.date)) A.date = ds.find(free) || ds[0];
    const html = ds.map(d => `<div role="option" id="d${d}" data-v="${d}" class="${free(d) ? '' : 'off'}">${d === ds[0] ? 'Сегодня' : d === ds[1] ? 'Завтра' : `${WD[Core.weekday(d)][0].toUpperCase() + WD[Core.weekday(d)].slice(1)}, ${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`}</div>`).join('');
    if ($('aD').innerHTML !== html) $('aD').innerHTML = html;
    hours_(); spin($('aD'), A.date);
  };
  draw.block = () => {
    const x = $('kD').scrollLeft, t = now().date; $('kM').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === A.km)); $('kH').hidden = A.km === 'd'; $('kS').hidden = A.km !== 'd';
    if (A.km !== 'd') { A.kd = A.kd || t; if (A.kd > Core.addDays(t, Core.DAYS_AHEAD - 1)) A.kd = t; $('kD').innerHTML = strip(A.kd); $('kD').scrollLeft = x; $('block').querySelector('.go').textContent = 'Закрыть время'; return; }
    const K = A.ks, n = K.length, off = S.off || [];
    $('kD').innerHTML = Array.from({ length: 92 }, (_, i) => Core.addDays(t, i)).map(d => `<button type="button" data-d="${d}" aria-pressed="${K.includes(d)}" ${off.includes(d) ? 'disabled class="isoff"' : ''}>${d === t ? 'сегодня' : WD[Core.weekday(d)]}<b>${+d.slice(8)}</b>${off.includes(d) ? 'закрыт' : MON[+d.slice(5, 7) - 1].slice(0, 3)}</button>`).join(''); $('kD').scrollLeft = x;
    $('kS').innerHTML = `<div class="kq"><button type="button" data-len="7" aria-pressed="${A.kl === 7}">Неделя</button><button type="button" data-len="30" aria-pressed="${A.kl === 30}">Месяц</button></div><p class="kt">${n ? `<b>${runs(K)}</b>${plural(n, 'день', 'дня', 'дней')}, клиенты не смогут записаться` : '<b>Нажмите нужные дни</b>Или сразу «Неделя» или «Месяц»'}</p>${n ? '<button type="button" class="txt2" data-len="0">Сбросить</button>' : ''}`;
    $('block').querySelector('.go').textContent = n > 1 ? `Закрыть ${plural(n, 'день', 'дня', 'дней')}` : 'Закрыть день';
  };
  const runs = K => { const r = []; for (const d of K) { const l = r[r.length - 1]; if (l && Core.addDays(l[1], 1) === d) l[1] = d; else r.push([d, d]); } return r.map(x => span_(...x)).join(', '); }; // 1–3 января, 7 января
  $('kS').onclick = e => { // неделя и месяц считаются от первого выбранного дня, а если его нет, от сегодня
    const b = e.target.closest('[data-len]'); if (!b) return; const n = +b.dataset.len, f = A.ks[0] || now().date; err('');
    A.kl = A.kl === n ? 0 : n; A.ks = A.kl ? Array.from({ length: n }, (_, i) => Core.addDays(f, i)).filter(d => !(S.off || []).includes(d)) : n ? [f] : []; draw.block();
  };
  $('kM').onclick = e => { const b = e.target.closest('button'); if (!b) return; A.km = b.dataset.m; if (A.km === 'd') { A.ks = []; A.kl = 0; } $('kD').scrollLeft = 0; draw.block(); $('kD').querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); err(''); };
  function closeDays() {
    const D = [...A.ks]; if (!D.length) return err('Нажмите нужные дни');
    const n = now(), old = S.off || [], L = own().filter(x => D.includes(x.date) && !old.includes(x.date) && x.status !== 'noshow' && !done(x) && !inChair(x) && (x.date > n.date || x.start > n.min));
    S.off = [...new Set([...old.filter(d => d >= n.date), ...D])].sort(); save(); W.day = D[0] > Core.addDays(n.date, Core.DAYS_AHEAD - 1) ? W.day : D[0]; saved(D.length > 1 ? `Закрыто: ${runs(D)}` : 'День закрыт');
    if (L.length) sheet('move', `<div class="stf"><p class="p">${D.length > 1 ? 'Дни закрыты' : 'День закрыт'}. Но ${L.length > 1 ? 'эти люди уже записаны' : 'этот человек уже записан'} на это время. Позвоните и договоритесь</p>${calls(L)}</div>`);
  }
  const openAdd = (date, start, c) => { if (!S.svc.some(s => s.on && s.price)) { sheet('svc'); return err('Сначала поставьте цены, потом можно записывать'); } const f = S.svc.find(s => s.on && s.price); Object.assign(A, { mv: null, ids: [f.id], date: date || '', start: start ?? null }); $('aName').value = c ? c.name : ''; $('aTel').value = c && c.tel || ''; sheet('add'); };
  const openMove = b => { Object.assign(A, { mv: b, ids: [], date: b.date, start: b.start }); sheet('add', null, 'Перенести запись'); };
  $('aS').onclick = e => { const b = e.target.closest('.pick'); if (!b) return; const id = b.dataset.id; A.ids = A.ids.includes(id) ? A.ids.filter(x => x !== id) : [...A.ids, id]; draw.add(); err(''); };
  $('kD').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset.d; if (A.km !== 'd') A.kd = d; else { A.ks = A.ks.includes(d) ? A.ks.filter(x => x !== d) : [...A.ks, d].sort(); A.kl = 0; } err(''); draw.block(); };
  on('add', () => {
    settle($('aD')); settle($('aT')); // нажали, пока барабан ещё крутится
    if (!A.mv && !A.ids.length) return err('Выберите услугу'); if (A.start == null) return err('В этот день нет свободного времени. Выберите другой');
    if (A.mv) {
      const b = A.mv; if (!aSlots(A.date).includes(A.start)) { draw.add(); return err('Это время уже занято. Выберите другое'); }
      if (b.date === A.date && b.start === A.start) return err('Это то же самое время. Выберите другое');
      const len = b.end - b.start; Object.assign(b, { was: { date: b.date, start: b.start }, date: A.date, start: A.start, end: A.start + len }); save(); saved('Запись перенесена');
      if (b.tel) sheet('move', `<div class="stf"><p class="p">Запись перенесена. Позвоните и скажите новое время</p>${calls([b])}</div>`, 'Предупредите клиента'); return;
    }
    if (!check(['aName', v => v.trim().length > 1, 'Напишите имя клиента'], ['aTel', v => !v.trim() || phone(v), 'Проверьте номер телефона'])) return;
    if (!aSlots(A.date).includes(A.start)) { draw.add(); return err('Это время уже занято. Выберите другое'); }
    S.books.push({ id: uid(), date: A.date, start: A.start, end: A.start + sum(aSvc(), 'dur'), name: $('aName').value.trim(), tel: $('aTel').value.trim(), items: aSvc().map(s => s.name), price: sum(aSvc(), 'price'), seen: true });
    save(); saved(`${$('aName').value.trim()}: ${day(A.date).toLowerCase()} в ${Core.toTime(A.start)}`);
  });
  on('block', () => {
    if (A.km === 'd') return closeDays();
    const f = $('kF').value, t = $('kT').value; if (!f || !t || t <= f) return err('Конец должен быть позже начала');
    const a = Core.toMin(f), b = Core.toMin(t), x = busy(S).find(r => r.date === A.kd && a < r.end && b > r.start); if (x) return err(x.block ? 'Это время уже закрыто' : `В это время записан ${x.name}, ${Core.toTime(x.start)}`);
    S.books.push({ id: uid(), block: true, date: A.kd, start: a, end: b, name: 'Закрыто', items: [], price: 0 }); save(); W.day = A.kd; saved('Время закрыто');
  });
  const check_ = b => { // чек: кто, когда, за что и сколько
    const it = b.items.map(n => [n, +(b.m || S).svc.find(s => s.name === n)?.price || 0]), ok = it.reduce((a, x) => a + x[1], 0) === +b.price, d = b.date; // цены по услугам показываем, только если они сходятся с итогом
    sheet('chk', `<div class="rcp"><div class="pap"><span class="lg2">${ic('scis')}</span><h3>${esc(S.shop.name || S.acc.name || '')}</h3><p>${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}, ${WD[Core.weekday(d)]}</p><hr><dl><dt>Клиент</dt><dd>${esc(b.name)}</dd>${b.tel ? `<dt>Телефон</dt><dd>${esc(b.tel)}</dd>` : ''}<dt>Время</dt><dd>${Core.toTime(b.start)}–${Core.toTime(b.end)}</dd></dl><hr><dl>${it.map(([n, p]) => `<dt class="it">${esc(n)}</dt><dd>${ok ? som(p) : ''}</dd>`).join('')}</dl><hr><div class="tot2"><span>Итого</span><b>${som(+b.price || 0)}</b></div>${val(b) !== +b.price ? `<dl class="sp2"><dt>${b.m ? esc(dat(b.m.name)) : esc(dat(S.job?.boss || 'главному'))}</dt><dd>${som(b.m ? b.price - val(b) : b.price - val(b))}</dd><dt>Вам</dt><dd>${som(val(b))}</dd></dl>` : ''}</div><div class="zz"></div></div>
${b.m ? '' : `<button class="go" data-again="${b.id}">Записать снова</button>${b.tel ? `<a class="ln" style="color:inherit;text-decoration:none" href="tel:${esc(b.tel.replace(/[^\d+]/g, ''))}">Позвонить</a>` : ''}<button class="link" data-st="noshow" data-id="${b.id}" style="display:block;margin:10px auto 0">Он не пришёл</button>`}`, 'Чек'); };
  // талон записи: кто, когда и за что. Он же в окне по трём точкам и в вопросе об отмене
  const talon = (b, name, more = '', foot = '') => { const d = day(b.date), w = ['понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота', 'воскресенье'][Core.weekday(b.date)];
    return `<div class="rcp tkt"><div class="pap"><span class="lg2">${ic('scis')}</span><h3>${esc(name)}</h3><p>${d}, ${w}</p><p class="tm2">${Core.toTime(b.start)}<i></i>${Core.toTime(b.end)}</p><hr><dl><dt>${esc(said(b.items))}</dt><dd>${som(+b.price || 0)}</dd>${more}</dl>${foot}</div><div class="zz"></div></div>`; };
  function asking(body, q, label, yes) { // вопрос посередине экрана, прямо на талоне: «Да» или «Нет»
    const a = $('ask'); a.innerHTML = body(`<hr><h2 id="askT">${q}</h2><div class="yn"><button type="button" id="askY" aria-label="${label}">Да</button><button type="button" id="askN">Нет</button></div>`);
    $('askY').onclick = () => { a.close(); yes(); }; $('askN').onclick = () => a.close();
    a.onclick = e => { if (e.target === a) a.close(); }; a.showModal(); $('askN').focus({ focusVisible: false });
  }
  const ask = (b, name, yes) => asking(f => talon(b, name, '', f), 'Вы точно хотите отменить?', 'Да, отменить запись', yes);
  const actions = b => {
    if (b.m) return sheet('act', `<div class="tkA">${talon(b, b.name, `<dt>Барбер</dt><dd>${esc(b.m.name)}</dd><dt>Вам ${pctAt(b.m.log, b)}%</dt><dd>${som(val(b))}</dd>`)}<div class="acts">${W.list ? `<button class="txt bk" ${W.peek ? `data-peek="${W.peek}"` : `data-sheet="${W.list}"`}>Назад к списку</button>` : ''}</div></div>`, b.name);
    const wait = !done(b) && !inChair(b), no = b.status === 'noshow', id = `data-id="${b.id}"`, L = [];
    if (inChair(b)) L.push(`<button class="go" data-st="done" ${id}>Готово</button>`);
    if (done(b) || no) L.push(`<button class="go" data-again="${b.id}">Записать снова</button>`);
    if (b.tel) L.push(`<a class="go${L.length ? ' sec' : ''}" href="tel:${esc(b.tel.replace(/[^\d+]/g, ''))}">${ic('tel')}Позвонить</a>`);
    if (wait && !no) L.push(`<button class="go${b.tel ? ' sec' : ''}" data-mv="${b.id}">${ic('mv')}Перенести</button>`);
    if (no) L.push(`<button class="txt" data-st="" ${id}>Вернуть запись</button>`);
    else if (!wait) L.push(`<button class="txt" data-st="noshow" ${id}>Не пришёл</button>`);
    if (!done(b) && !no) L.push(`<button class="txt" data-st="del" ${id}>Отменить запись</button>`);
    if (W.list) L.push(`<button class="txt bk" data-sheet="${W.list}">Назад к списку</button>`);
    sheet('act', `<div class="tkA">${talon(b, b.name, b.tel ? `<dt>Телефон</dt><dd>${esc(b.tel)}</dd>` : '')}<div class="acts">${L.join('')}</div></div>`, b.name);
  };
  // карточки главной: кто записан сегодня, кого уже подстригли, от кого пришли деньги
  // «Заработано» у главного: из чего сложились его деньги
  const shares = L => { const t = now().date, D = L.filter(b => b.date === t && done(b)), P = [{ id: 'me', name: 'Вы', f: S.acc.name || 'Вы', l: D.filter(b => !b.m) }, ...mates().filter(m => m.state === 'ok' || D.some(b => b.m === m)).map(m => ({ id: m.id, name: m.name, f: m.name, m, l: D.filter(b => b.m === m) }))];
    sheet('tEarn', `<div class="dy shs"><div class="tot3"><span>Вам</span><b>${som(pay(D)).replace(' сом', '<em>сом</em>')}</b></div><div class="crd">${P.map(p => `<button type="button" class="mrow" data-peek="${p.id}"><i class="av">${esc(p.f.trim()[0].toUpperCase())}</i><span><b>${esc(p.name)}</b><small>${p.m ? `${eff(p.l, p.m.log, p.m.pct)}с ${som(p.l.reduce((a, b) => a + (+b.price || 0), 0))}` : plural(p.l.length, 'клиент', 'клиента', 'клиентов')}</small></span><em><b>${som(pay(p.l)).replace(' сом', '')}</b>вам</em>${ic('go')}</button>`).join('')}</div></div>`); };
  // «Заработано» у сотрудника: чек, сколько всего, сколько главному и сколько ему
  const myPay = L => { const t = now().date, D = L.filter(b => b.date === t && done(b)).sort(byTime), f = D.reduce((a, b) => a + (+b.price || 0), 0), m = pay(D), ln = (a, b, c = '') => `<p class="pl ${c}"><span>${a}</span><b>${b}</b></p>`, n = x => som(x).replace(' сом', '');
    sheet('tEarn', `<div class="dy mpay"><div class="rcp tkt"><div class="pap"><span class="lg2">${ic('scis')}</span><h3>${esc(S.acc.name)}, сегодня</h3><hr>${D.map(b => ln(`${esc(b.name)}, ${esc(said(b.items).toLowerCase())}`, n(b.price))).join('') || '<p class="empty" style="border:0">Сегодня готовых стрижек пока нет</p>'}<hr>${ln('Всего', n(f))}${ln(`${esc(dat(S.job.boss))} ${eff(D, S.log, S.job.pct)}`, '−' + n(f - m), 'gy')}${ln('Вам', som(m), 'tt')}</div><div class="zz"></div></div></div>`, 'Мой заработок'); };
  const today = id => {
    W.list = id; // чтобы из записи вернуться к списку
    const wh = W.peek || who(), A_ = real(wh), pm = wh === 'all' || wh === 'me' ? null : S.team.find(t => t.id === wh);
    if (id === 'tEarn' && wh === 'all' && team().length) return shares(A_); if (id === 'tEarn' && S.job) return myPay(A_);
    const t = now().date, l = A_.filter(b => b.date === t && (id === 'tOn' || done(b))).sort(byTime), T = Core.toTime;
    if (!l.length) return sheet(id, `<p class="p" style="padding-bottom:8px">${id === 'tOn' ? 'На сегодня пока никто не записан' : id === 'tDone' ? 'Сегодня ещё никого не подстригли' : 'Сегодня денег пока нет. Они появятся после первой готовой стрижки'}</p>`);
    const n = now(), sm = pay, bk = W.peek ? '<button class="txt2" data-sheet="tEarn">Назад ко всем</button>' : '', nm = b => wh === 'all' && b.m ? ' · ' + esc(b.m.name) : '', st = b => b.status === 'noshow' ? 'no' : done(b) ? 'ok' : inChair(b) ? 'now' : 'w';
    const face = b => `<i class="p" aria-hidden="true">${esc(b.name.trim()[0].toUpperCase())}${st(b) === 'ok' ? `<u>${ic('chk')}</u>` : ''}</i>`, what = b => esc(said(b.items));
    const line_ = b => id === 'tOn' && st(b) === 'now' && !b.m
      ? `<div class="q now">${face(b)}<div class="z"><div class="zr"><button data-b="${b.id}"><b>${esc(b.name)}</b><small>${what(b)} · ${som(+b.price || 0)}</small></button><button class="fin" data-fin="${b.id}">${ic('chk')}Готово</button></div><div class="pb"><i style="width:${Math.round((n.min - b.start) / (b.end - b.start) * 100)}%"></i></div><div class="pt"><span>${T(b.start)}</span><span>до ${T(b.end)}</span></div></div></div>`
      : `<button class="q ${st(b)}" data-b="${b.id}">${face(b)}<span><b>${esc(b.name)}</b><small>${what(b)} · ${id === 'tOn' ? st(b) === 'no' ? 'не пришёл' : som(+b.price || 0) : id === 'tEarn' && b.m ? `из ${som(b.price)}` : `${T(b.start)}–${T(b.end)}`}${nm(b)}</small></span><em>${id === 'tOn' ? T(b.start) : som(id === 'tEarn' ? val(b) : +b.price || 0).replace(' сом', '')}</em></button>`;
    const c = k => l.filter(b => st(b) === k).length, left = sm(A_.filter(b => b.date === t && !b.status && !done(b))), got = sm(l), men = k => plural(k, 'человек', 'человека', 'человек'), date = `${+t.slice(8)} ${MON[+t.slice(5, 7) - 1]}`;
    const sub = id === 'tOn' ? `${men(l.length)}: ${[c('ok') && c('ok') + ' готово', c('now') && c('now') + ' в кресле', c('w') && plural(c('w'), 'ждёт', 'ждут', 'ждут'), c('no') && c('no') + ' не пришёл'].filter(Boolean).join(', ')}` : id === 'tDone' ? `${date}, ${men(l.length)}` : `${date}, ${plural(l.length, 'чек', 'чека', 'чеков')}`;
    const money = id !== 'tEarn' ? '' : `<div class="tc"><small>${pm ? `Вам от ${esc(gen(pm.name))}` : 'Итого'}</small><div class="n">${som(got).replace(' сом', ' <span>сом</span>')}</div>${left ? `<div class="pb"><i style="width:${Math.round(got / (got + left) * 100)}%"></i></div><div class="pt"><span>Уже есть</span><span>ещё ждём ${som(left)}</span></div>` : ''}</div>`;
    sheet(id, `<div class="dy"><p class="sb">${sub}</p>${money}<div class="L${id === 'tOn' ? '' : ' mny'}">${l.map(line_).join('')}</div>${bk}</div>`, W.peek && pm ? pm.name : undefined);
  };
  // колокольчик: кто записался сам, последний сверху
  const ago = t => { const m = Math.floor((Date.now() - t) / 6e4), h = Math.floor(m / 60), d = Math.floor(h / 24);
    return !t || m < 0 ? '' : m < 1 ? 'только что' : m < 60 ? plural(m, 'минуту', 'минуты', 'минут') + ' назад' : h < 2 ? 'час назад' : h < 24 ? plural(h, 'час', 'часа', 'часов') + ' назад' : d < 2 ? 'вчера' : plural(d, 'день', 'дня', 'дней') + ' назад'; };
  const news = () => {
    W.list = 'news';
    const l = selfs().sort((a, b) => (b.at || 0) - (a.at || 0) || byTime(a, b));
    const when = d => { const n = now().date; return d === n || d === Core.addDays(n, 1) ? day(d) : `${WD[Core.weekday(d)]}, ${+d.slice(8)} ${MON[+d.slice(5, 7) - 1].slice(0, 3)}`; };
    sheet('news', `<div class="nw">${l.map(b => `<button class="tn${b.seen ? ' old' : ''}" data-b="${b.id}"><span class="l"><b>${Core.toTime(b.start)}</b>${when(b.date)}</span><span class="r"><b>${esc(b.name)}</b>${esc(said(b.items))}<small>${b.was ? `было ${when(b.was.date).toLowerCase()} в ${Core.toTime(b.was.start)}` : ago(b.at)}</small></span>${b.seen ? '' : `<u>${b.was ? 'Перенос' : 'Новая'}</u>`}</button>`).join('') || `<div class="rcp tkt"><div class="pap"><span class="lg2">${ic('bell')}</span><h3>Новых записей пока нет</h3><p>Когда клиент запишется сам, на&nbsp;колокольчике появится цифра</p></div><div class="zz"></div></div>`}</div>`);
    own().forEach(b => b.seen = true); save(); work(W.tab, false); view = 'any';
  };
  // тарифы: кнопка, цена в месяц, кому подходит
  const PLANS = [['1', 500, 'Только вы', 1], ['3', 1200, 'Вы и до 2 сотрудников', 3], ['4', 1600, 'Вы и до 3 сотрудников', 4], ['Безлимит', 2300, 'Вы и сколько угодно сотрудников', 9]];
  const crew = () => 1 + mates().filter(t => t.state === 'ok' || t.state === 'wait').length; // сколько барберов с главным
  const FREE = 15; // дней бесплатно, с 16-го нужна подписка
  const leftOf = s => s.since ? FREE - Math.round((new Date(now().date) - new Date(s.since)) / 864e5) : FREE;
  const left = () => { if (!S.since) { S.since = now().date; save(); } return leftOf(S); };
  // бесплатные дни кончились, а оплаты нет: клиенты не могут записаться. paid: до какого числа оплачено
  const shut = s => s.job ? !!(s.shut || s.back && shut(s.back)) : leftOf(s) <= 0 && !(s.paid >= now().date);
  const paidLeft = () => S.paid >= now().date ? Math.round((new Date(S.paid) - new Date(now().date)) / 864e5) + 1 : 0;
  const shutBox = () => { const p = paidLeft(), d = p || left(); if (S.job || d > 3 || d < 1) return '';
    return `<div class="offb shb"><i>${ic('clock')}</i><span><b>${d === 1 ? (p ? 'Сегодня последний день тарифа' : 'Сегодня последний бесплатный день') : `${p ? 'Тариф закончится через' : 'Бесплатно ещё'} ${plural(d, 'день', 'дня', 'дней')}`}</b><small>Потом без оплаты приложение закроется</small></span><div><button type="button" data-sheet="sub">Оплатить заранее</button></div></div>`; };
  // кто записался раньше: этих людей барбер видит и без оплаты, чтобы клиент не пришёл зря
  const lockList = () => { const n = now(), L = own().filter(b => b.status !== 'noshow' && !done(b) && (b.date > n.date || b.date === n.date && b.end > n.min)).sort(byTime); return L.length ? `<section class="lkl"><h2>Уже записаны к вам</h2><p>Новые клиенты пока не могут записаться</p>${calls(L)}</section>` : ''; };
  const lockHtml = () => { const j = S.job; return `<div class="lck"><div class="rcp tkt"><div class="pap"><span class="lg2">${ic('lock')}</span><h1>${j ? 'Приложение закрыто' : S.sent ? 'Проверяем оплату' : 'Ваш тариф закончился'}</h1><p>${j ? `${esc(j.boss)} ещё не оплатил подписку. Как только он оплатит, всё откроется` : S.sent ? 'Вы отправили чек. Как только мы его увидим, сразу откроем приложение' : 'Оплатите его, чтобы снова пользоваться приложением. Ваши записи, история и деньги сохранены'}</p>${j ? '' : `<hr><p class="pl"><span>${S.plan == null ? 'Тариф' : esc(PLANS[S.plan][2])}</span><b>${S.plan == null ? 'от ' + som(PLANS[0][1]) : som(PLANS[S.plan][1])}</b></p><button type="button" class="clg" data-sheet="sub">${S.sent ? 'Отправить чек ещё раз' : 'Оплатить'}</button>`}</div><div class="zz"></div></div>${lockList()}<button type="button" class="cltx" data-sheet="help">Помощь</button>${j ? `<button type="button" class="cltx" data-leave="1">Уйти из ${esc(S.shop.name)}</button>` : ''}<button type="button" class="cltx" id="out">Выйти</button></div>`; };
  // куда переводить: [название, номер, имя получателя]. Пустой номер на сайте не показываем.
  // С сервером придёт из настроек: их меняют в станции main, код трогать не нужно
  const PAY = [['MBank', '0552 87 87 77', 'Мухаммад Амин'], ['О!Деньги', '', '']];
  const payHtml = () => { const [, pr, who] = PLANS[S.plan], t = encodeURIComponent(`Здравствуйте! Оплатил подписку main barber: ${pr} сом (${who.toLowerCase()}). ${S.acc.name}, ${S.shop.name}, ${S.acc.mail}. Отправляю чек:`), P = PAY.filter(p => p[1]);
    return `<div class="stf" data-back="sub"><div class="crd pyy"><p class="pl"><span>${esc(who)}<small>за 1 месяц</small></span><b>${som(pr)}</b></p></div>
<ol class="stp"><li><b>Переведите ${som(pr)}</b>${P.length ? P.map(([n, v, w]) => `<div class="pyn"><span><small>${n}${w ? ', ' + esc(w) : ''}</small><strong>${v}</strong></span><button type="button" data-copy="${v.replace(/\s/g, '')}" aria-label="Скопировать номер">${ic('copy')}</button></div>`).join('') : '<div class="pyn"><span><small>MBank, по номеру телефона</small><strong class="no1">Номер скоро будет здесь</strong></span></div>'}</li><li><b>Отправьте нам чек</b><small>Фото или скриншот перевода в WhatsApp</small></li><li><b>Мы откроем приложение</b><small>Как только увидим оплату</small></li></ol>
<a class="go" data-sent="1" href="https://wa.me/996${HELP.replace(/\D/g, '').slice(1)}?text=${t}" target="_blank" rel="noopener">${ic('hlp')}Отправить чек</a>${S.demo ? '<button type="button" class="txt2" data-paid="1">Пример: как будто оплату приняли</button>' : ''}</div>`; };
  const freeTxt = () => { const d = left(); return paidLeft() ? `Оплачено до ${dm(S.paid)}` : d > 1 ? `Бесплатно ещё ${plural(d, 'день', 'дня', 'дней')}` : d === 1 ? 'Сегодня последний бесплатный день' : S.paid ? 'Тариф закончился' : 'Бесплатные 15 дней закончились'; };
  const subHtml = () => { const k = W.plan, [, pr, who, n] = PLANS[k], man = '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.6-4.300 3.600-6.500 7.500-6.500s6.900 2.200 7.500 6.500"/></svg>', li = (t, soon) => `<li>${ic('chk')}<span>${t}</span>${soon ? '<small>скоро</small>' : ''}</li>`;
    return `<div class="subs"><p class="free2"><i><svg class="i" viewBox="0 0 24 24"><path d="M4 10h16v10.500H4zM3 6.500h18V10H3zM12 6.500v14M12 6.500C10 6.500 7.500 5.800 7.500 4.300S10.700 2.800 12 6.500c1.300-3.700 4.500-3.700 4.500-2.200S14 6.500 12 6.500z"/></svg></i>${freeTxt()}</p>
<h3 id="sbH">Сколько вас работает?</h3><div class="sg" role="group" aria-labelledby="sbH">${PLANS.map((p, i) => `<button type="button" data-plan="${i}" aria-pressed="${i === k}">${p[0]}</button>`).join('')}</div>
<div class="big2" aria-live="polite"><div class="ppl" aria-hidden="true">${`<i class="me2">${man}</i>` + `<i>${man}</i>`.repeat(Math.min(n, 4) - 1)}${n > 4 ? '<i class="inf"><svg class="i" viewBox="0 0 24 24"><path d="M12 12c-2-3-3.600-4.200-5.500-4.200a4.200 4.200 0 0 0 0 8.400C8.400 16.200 10 15 12 12s3.600-4.200 5.500-4.200a4.200 4.200 0 0 1 0 8.400C15.600 16.200 14 15 12 12z"/></svg></i>' : ''}</div><strong>${som(pr).replace(' сом', '')}<em>сом в месяц</em></strong><p>${who}</p></div>
<ul>${li('Расписание, статистика и история')}${li('Ваш QR-код и ссылка')}${n > 1 ? li('У каждого своё расписание') + li('Видно, кто сколько заработал') : li('Услуги и цены меняете сами')}</ul>
${W.need ? '<p class="nd">Чтобы добавить ещё одного сотрудника, нужен этот тариф</p>' : ''}${!W.need && (paidLeft() || left()) <= 3 ? `<button type="button" class="go" data-pay="${k}" ${n < crew() ? 'disabled' : ''}>${n < crew() ? `Мало: вас уже ${crew()}` : `Оплатить ${som(pr)}`}</button>` : `<button type="button" class="go${k === S.plan ? ' got' : ''}" data-take="${k}" ${n < crew() ? 'disabled' : ''}>${n < crew() ? `Мало: вас уже ${crew()}` : k === S.plan ? ic('chk') + 'Это ваш тариф' : 'Выбрать'}</button>`}<p class="hint">${paidLeft() ? `Оплачено до ${dm(S.paid)}` : left() > 0 ? 'Первые 15 дней бесплатно, потом платно' : 'Без оплаты приложение закрыто'}</p></div>`; };
  const HELP = '0551 18 81 81'; // номер MIFCODE для барберов
  const open2 = id => {
    if (id !== 'sub') W.need = false; W.peek = '';
    if (id === 'staff') return staff(); if (id === 'job') return job(); if (id === 'invite') { close(); return inviteAsk(); }
    if (/^t(On|Done|Earn)$/.test(id)) return today(id);
    if (id === 'add') return openAdd(W.tab === 'sched' ? W.day : '');
    if (id === 'block') { A.kd = W.tab === 'sched' ? W.day : ''; $('kF').value = $('kT').value = ''; A.km = 'h'; A.ks = []; A.kl = 0; $('kD').scrollLeft = 0; }
    if (id === 'look') return sheet(id, lookHtml());
    if (id === 'rate') return sheet(id, `<p class="p">Здесь появятся оценки ваших клиентов. После стрижки клиент сможет поставить от 1 до 5 звёзд и написать пару слов.</p><p class="p" style="margin-top:10px;padding-bottom:8px">${S.demo ? 'Сейчас оценки ещё не работают. Число на карточке стоит для примера.' : 'Сейчас оценки ещё не работают, мы их готовим.'}</p>`);
    if (id === 'sub') { if (!W.need) W.plan = S.plan ?? 0; return sheet(id, subHtml()); }
    if (id === 'news') return news();
    if (id === 'help') return sheet('help', `<div class="stf"><p class="p wya">Есть вопрос или что-то не работает? Мы поможем</p><div class="crd"><a class="wy" href="https://wa.me/996${HELP.replace(/\D/g, '').slice(1)}" target="_blank" rel="noopener"><i>${ic('hlp')}</i><span><b>Написать в WhatsApp</b><small>Можно отправить фото экрана</small></span>${ic('go')}</a><a class="wy" href="tel:${HELP.replace(/\D/g, '')}"><i>${ic('tel')}</i><span><b>Позвонить</b><small>${HELP}</small></span>${ic('go')}</a></div></div>`);
    sheet(id);
  };
  $('dX').onclick = () => { const b = { one: 'svc', mate: 'staff' }[view] || view === 'any' && ($('any').querySelector('[data-back]')?.dataset.back || $('any').querySelector('.shr') && 'ready'); b ? open2(b) : close(); }; // из вложенного окна возвращаемся на шаг назад
  $('dlg').addEventListener('close', () => { W.list = W.peek = ''; W.need = false; if (!$('work').hidden) view = 'work'; });
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) close(); });
  document.addEventListener('click', e => {
    const q = a => e.target.closest(`#work [${a}],#dlg [${a}]`); let b;
    if (b = q('data-look')) { const [k, v] = b.dataset.look.split(':'); if (k === 'bg') L.bg[dark() ? 1 : 0] = v; else L[k] = v; saveLook(); work(W.tab, false); paint(); view = 'any'; $('any').innerHTML = lookHtml(); return $('any').querySelector(`[data-look="${k}:${v}"]`)?.focus({ preventScroll: true }); }
    if (b = q('data-tab')) { W.fg = W.fm = false; if (b.dataset.tab === 'stats') W.st = { p: 'w', o: 0, k: -1 }; W.days = 14; return work(b.dataset.tab); }
    if (b = q('data-sheet')) return open2(b.dataset.sheet);
    if (b = q('data-per')) { W.st = { p: b.dataset.per, o: 0, k: -1 }; return work('stats', false); }
    if (b = q('data-off')) { W.st.o = Math.min(0, W.st.o + +b.dataset.off); W.st.k = -1; return work('stats', false); }
    if (b = q('data-col')) { const k = +b.dataset.col; W.st.k = W.st.k === k ? -1 : k; return work('stats', false); }
    if (b = q('data-more')) { W.days += 14; return work('hist', false); }
    if (b = q('data-chk')) return check_(find(b.dataset.chk));
    if (b = q('data-unoff')) { const r = b.dataset.unoff === 'all' ? offRun(W.day) : [W.day]; S.off = S.off.filter(d => !r.includes(d)); save(); work('sched', false); return toast(r.length > 1 ? 'Дни снова открыты' : 'День снова открыт'); }
    if (b = q('data-fold')) { const k = 'f' + b.dataset.fold, y = scrollY; W[k] = !W[k]; work('sched', false); scrollTo(0, y); return document.querySelector(`[data-fold="${b.dataset.fold}"]`)?.focus({ preventScroll: true }); }
    if (b = q('data-day')) { W.fg = W.fm = false; W.day = b.dataset.day; return work('sched', false); }
    if (b = q('data-free')) return openAdd(W.day, +b.dataset.free);
    if (b = q('data-open')) { S.books = S.books.filter(x => x.id !== b.dataset.open); save(); work('sched', false); return toast('Время снова открыто'); }
    if (b = q('data-fin')) { S.books.find(x => x.id === b.dataset.fin).status = 'done'; save(); work(W.tab, false); today('tOn'); return toast('Отметили: готово'); }
    if (b = q('data-b')) return actions(find(b.dataset.b));
    if (b = q('data-plan')) { W.plan = +b.dataset.plan; $('any').innerHTML = subHtml(); return $('any').querySelector(`[data-plan="${W.plan}"]`).focus({ preventScroll: true }); }
    if (b = q('data-pay')) { S.plan = +b.dataset.pay; save(); return sheet('pay', payHtml()); }
    if (b = q('data-copy')) { const v = b.dataset.copy; navigator.clipboard?.writeText(v).then(() => toast('Номер скопирован'), () => toast(v)); return; }
    if (b = q('data-sent')) { S.sent = now().date; save(); setTimeout(() => { if (view === 'any') { close(); work('home', false); } }, 900); return; }
    if (b = q('data-paid')) { S.sent = ''; const f = paidLeft() ? S.paid : now().date; S.paid = Core.addDays(f, 30); save(); close(); work('home'); return toast(`Оплачено до ${dm(S.paid)}`); }
    if (b = q('data-take')) { S.plan = +b.dataset.take; save(); if (W.need) { W.need = false; return openMate(); } $('any').innerHTML = subHtml(); return; }
    if (b = q('data-who')) { W.fg = W.fm = false; W.who = b.dataset.who; work(W.tab, false); return document.querySelector(`[data-who="${W.who}"]`)?.focus({ preventScroll: true }); }
    if (b = q('data-peek')) { W.peek = b.dataset.peek; return today('tEarn'); }
    if (b = q('data-eye')) return +b.dataset.eye === 0 && b.dataset.eye === '0' ? eyeOut() : eyeIn(S.team.find(t => t.id === b.dataset.eye));
    if (b = q('data-mate')) return openMate(S.team.find(t => t.id === b.dataset.mate));
    if (b = q('data-send')) return sendTo(S.team.find(t => t.id === b.dataset.send));
    if (b = q('data-leave')) return asking(f => tick(`Уйти из ${S.shop.name}?`, `<p>${S.paused ? `Ваш ${esc(S.paused.shop.name)} снова откроется, всё будет как раньше` : 'Записи и заработок останутся у вас'}</p>${f}`), '', 'Да, уйти', leave);
    if (b = q('data-mv')) return openMove(S.books.find(x => x.id === b.dataset.mv));
    if (b = q('data-again')) { return openAdd('', null, S.books.find(x => x.id === b.dataset.again)); }
    if (b = q('data-st')) {
      const x = S.books.find(x => x.id === b.dataset.id), st = b.dataset.st;
      if (st === 'del') return ask(x, x.name, () => { S.books = S.books.filter(y => y.id !== x.id); save(); saved('Запись отменена'); });
      else if (!st && busy(S).some(y => y !== x && y.date === x.date && y.start < x.end && y.end > x.start)) return toast('Это время уже занято'), close();
      else x.status = st || undefined;
      save(); return saved(st === 'noshow' ? 'Отметили: не пришёл' : st ? 'Отметили: готово' : 'Запись вернулась');
    }
    if (e.target.closest('#out')) { S.in = false; try { localStorage.removeItem(AKEY); } catch { } if (S.demo) S = fresh(); save(); show('role'); }
  });
  $('work').addEventListener('change', e => {
    const f = e.target.id === 'ph' && e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f), i = new Image();
    i.onload = () => { const c = document.createElement('canvas'), m = Math.min(i.width, i.height); c.width = c.height = 240; c.getContext('2d').drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, 240, 240); S.photo = c.toDataURL('image/jpeg', .85); URL.revokeObjectURL(u); save(); work('settings', false); };
    i.onerror = () => toast('Это фото не открылось. Выберите другое'); i.src = u;
  });
  $('sampleB').onclick = () => { S = sample(); save(); work('home'); };
  setInterval(() => {
    if (document.hidden) return; if (view === 'cl') return C.done || shut(shop) ? 0 : pick1(); if (view === 'work') return work(W.tab, false);
    if (W.list && $('any').querySelector('.dy')) { const y = $('dlg').scrollTop, id = W.list; work(W.tab, false); today(id); $('dlg').scrollTop = y; } // открытый список сам меняется по времени
  }, 60000);
  const KEEP = ['sName', 'sAddr', 'sMark', 'qName'], hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ v: view, t: W.tab, f: KEEP.map(i => $(i).value) }));
  const start = d => { const h = new URLSearchParams(location.hash.slice(1)); if (h.has('state')) return fromGoogle(h); const sp = new URLSearchParams(location.search), b = sp.get('b'), i = sp.get('i'); if (i) { history.replaceState(null, '', location.pathname); return byInvite(i); } const q = sp.get('q'); if (b || q) { $('splash')?.remove(); document.body.classList.add('go-now'); return byLink(b || q, !!q); } // по коду и ссылке сразу запись, без заставки
    if (S.in && !(d?.v && SCR[d.v])) return work(TAB[d?.t] ? d.t : 'home'); show(d?.v && SCR[d.v] ? d.v : 'role', false); d?.f?.forEach((v, n) => { if (v) $(KEEP[n]).value = v; }); };
  hot?.ready ? hot.ready(start) : start();
}
