/* Общая логика записи: одинаково работает на сервере (Node) и в демо (браузер). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Core = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DAYS_AHEAD = 14;     // на сколько дней вперёд открыта запись
  const LEAD_MIN = 30;       // нельзя записаться позже, чем за 30 минут
  const MAX_PER_PHONE = 2;   // активных записей на один номер

  const toMin = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const toTime = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const isTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  const isDate = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + 'T00:00:00Z'));
  const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const weekday = d => (new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7; // 0 = понедельник
  const digits = s => String(s || '').replace(/\D/g, '');
  // 0555..., 996555... и +996 555... считаем одним номером
  const phoneKey = s => digits(s).slice(-9);

  function nowIn(tz, at) {
    const p = {};
    new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(at || new Date()).forEach(x => p[x.type] = x.value);
    return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
  }

  /* cfg = {week, breakFrom, breakTo, daysOff, step}; busy = [{date,start,end}] в минутах */
  function freeSlots(cfg, busy, date, dur, now) {
    const w = cfg.week[weekday(date)];
    if (!w.on || cfg.daysOff.includes(date) || date < now.date || date >= addDays(now.date, DAYS_AHEAD)) return [];
    const taken = busy.filter(b => b.date === date);
    if (cfg.breakFrom && cfg.breakTo) taken.push({ start: toMin(cfg.breakFrom), end: toMin(cfg.breakTo) });
    const out = [];
    for (let s = toMin(w.from); s + dur <= toMin(w.to); s += cfg.step) {
      if (date === now.date && s < now.min + LEAD_MIN) continue;
      if (taken.every(b => s + dur <= b.start || s >= b.end)) out.push(s);
    }
    return out;
  }

  const defaults = () => ({
    shop: {
      name: 'Бритва', tagline: 'Мужские стрижки и борода', about: 'Один мастер, один клиент в кресле. Приходите к своему времени и ждать не придётся.',
      address: 'Кара-Суу, ул. Ленина, 24', landmark: 'Рядом с центральным рынком, вход с улицы',
      phone: '0555 00 00 00', whatsapp: '0555 00 00 00', instagram: 'britva.barber', map: '', currency: 'сом', tz: 'Asia/Bishkek'
    },
    services: [
      { id: 's1', name: 'Мужская стрижка', note: 'Мытьё, стрижка, укладка', price: 500, dur: 45 },
      { id: 's2', name: 'Стрижка машинкой', note: 'Одна или две насадки', price: 300, dur: 30 },
      { id: 's3', name: 'Детская стрижка', note: 'До 12 лет', price: 350, dur: 30 },
      { id: 's4', name: 'Оформление бороды', note: 'Форма, контур, масло', price: 300, dur: 30 },
      { id: 's5', name: 'Бритьё опасной бритвой', note: 'С горячим полотенцем', price: 400, dur: 30 }
    ],
    cfg: {
      week: [0, 1, 2, 3, 4, 5, 6].map(i => ({ on: i !== 0, from: '09:00', to: '20:00' })),
      breakFrom: '13:00', breakTo: '14:00', daysOff: [], step: 30
    },
    masters: [{ id: 'm1', name: 'Азиз' }],
    bookings: []
  });

  class ApiError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
  const fail = (code, msg) => { throw new ApiError(code, msg); };
  const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

  /* env: {save(), id(), notify(type, booking), now()} */
  function createApi(state, env) {
    const now = () => env.now ? env.now() : nowIn(state.shop.tz);
    const active = b => b.status !== 'cancelled';
    const busy = () => { const t = now().date; return state.bookings.filter(b => active(b) && b.date >= t).map(({ date, start, end, master }) => ({ date, start, end, master })); };
    const who = id => state.masters.find(m => m.id === id) || (state.masters.length === 1 ? state.masters[0] : fail(400, 'Выберите мастера'));
    const clash = (r, skip) => state.bookings.some(x => x !== skip && active(x) && x.master === r.master && x.date === r.date && r.start < x.end && r.end > x.start);
    const pub = b => ({ token: b.token, date: b.date, start: b.start, end: b.end, items: b.items, price: b.price, name: b.name, status: b.status, master: (state.masters.find(m => m.id === b.master) || {}).name || '' });
    const pick = ids => {
      const list = state.services.filter(s => Array.isArray(ids) && ids.includes(s.id));
      if (!list.length) fail(400, 'Выберите услугу');
      return { items: list.map(s => s.name), price: list.reduce((a, s) => a + s.price, 0), dur: list.reduce((a, s) => a + s.dur, 0) };
    };
    const commit = () => env.save();

    const open = {
      public: () => ({ shop: state.shop, services: state.services, masters: state.masters, cfg: state.cfg, busy: busy(), now: now() }),

      book(b) {
        const name = str(b.name, 60), phone = str(b.phone, 24), n = digits(phone).length;
        if (name.length < 2) fail(400, 'Напишите имя');
        if (n < 9 || n > 15) fail(400, 'Проверьте номер телефона');
        if (!isDate(b.date) || !Number.isInteger(b.start)) fail(400, 'Выберите день и время');
        const p = pick(b.services), t = now(), m = who(b.master);
        if (!freeSlots(state.cfg, busy().filter(x => x.master === m.id), b.date, p.dur, t).includes(b.start)) fail(409, 'Это время уже заняли. Выберите другое');
        const mine = state.bookings.filter(x => x.status === 'new' && phoneKey(x.phone) === phoneKey(phone) && (x.date > t.date || x.date === t.date && x.end > t.min));
        if (mine.length >= MAX_PER_PHONE) fail(429, 'На этот номер уже есть две записи. Позвоните мастеру');
        const rec = { id: env.id(), token: env.id(), master: m.id, date: b.date, start: b.start, end: b.start + p.dur, items: p.items, price: p.price, name, phone, note: str(b.note, 200), status: 'new', by: 'site' };
        state.bookings.push(rec); commit(); env.notify && env.notify('new', rec);
        return pub(rec);
      },

      mine: b => ({ list: state.bookings.filter(x => Array.isArray(b.tokens) && b.tokens.includes(x.token)).map(pub) }),

      cancel(b) {
        const rec = state.bookings.find(x => x.token && x.token === b.token);
        if (!rec) fail(404, 'Запись не найдена');
        const t = now();
        if (rec.date < t.date || rec.date === t.date && rec.start <= t.min) fail(400, 'Это время уже прошло');
        if (rec.status !== 'cancelled') { rec.status = 'cancelled'; commit(); env.notify && env.notify('cancel', rec); }
        return pub(rec);
      }
    };

    const admin = {
      all: () => ({ ...open.public(), bookings: state.bookings.map(({ token, ...b }) => b) }),

      // ручная запись или закрытое время
      add(b) {
        if (!isDate(b.date) || !isTime(b.time)) fail(400, 'Укажите день и время');
        const start = toMin(b.time), master = who(b.master).id; let rec;
        if (b.kind === 'block') {
          if (!isTime(b.until) || toMin(b.until) <= start) fail(400, 'Конец должен быть позже начала');
          rec = { items: [], price: 0, name: str(b.name, 60) || 'Закрыто', phone: '', end: toMin(b.until), status: 'block' };
        } else {
          const p = pick(b.services);
          if (str(b.name, 60).length < 2) fail(400, 'Напишите имя клиента');
          rec = { items: p.items, price: p.price, name: str(b.name, 60), phone: str(b.phone, 24), end: start + p.dur, status: 'new' };
        }
        if (rec.end > 1440) fail(400, 'Время выходит за конец дня');
        if (clash({ master, date: b.date, start, end: rec.end })) fail(409, 'В это время уже есть запись');
        state.bookings.push({ id: env.id(), token: '', master, date: b.date, start, note: '', by: 'admin', ...rec });
        commit(); return admin.all();
      },

      status(b) {
        const i = state.bookings.findIndex(x => x.id === b.id);
        if (i < 0) fail(404, 'Запись не найдена');
        if (!['new', 'done', 'noshow', 'cancelled'].includes(b.status)) fail(400, 'Неверный статус');
        const rec = state.bookings[i];
        if (rec.status === 'block') { if (b.status === 'cancelled') state.bookings.splice(i, 1); }
        else {
          if (rec.status === 'cancelled' && b.status !== 'cancelled' && clash(rec, rec)) fail(409, 'Это время уже занято другой записью');
          rec.status = b.status;
        }
        commit(); return admin.all();
      },

      services(b) {
        if (!Array.isArray(b.list) || !b.list.length || b.list.length > 60) fail(400, 'Нужна хотя бы одна услуга');
        state.services = b.list.map(s => {
          const name = str(s.name, 60), price = Math.round(+s.price), dur = Math.round(+s.dur);
          if (!name) fail(400, 'У каждой услуги должно быть название');
          if (!(price >= 0 && price < 1e7)) fail(400, `Проверьте цену: ${name}`);
          if (!(dur >= 5 && dur <= 480)) fail(400, `Время услуги от 5 до 480 минут: ${name}`);
          return { id: /^[\w-]{1,40}$/.test(s.id || '') ? s.id : env.id(), name, note: str(s.note, 100), price, dur };
        });
        commit(); return admin.all();
      },

      masters(b) {
        if (!Array.isArray(b.list) || !b.list.length || b.list.length > 20) fail(400, 'Нужен хотя бы один мастер');
        const list = b.list.map(m => ({ id: /^[\w-]{1,40}$/.test(m.id || '') ? m.id : env.id(), name: str(m.name, 40) || fail(400, 'Напишите имя мастера') }));
        const t = now().date;
        for (const m of state.masters) if (!list.some(x => x.id === m.id) && state.bookings.some(x => x.master === m.id && x.status === 'new' && x.date >= t)) fail(409, `У мастера ${m.name} есть будущие записи. Сначала отмените их`);
        state.masters = list; commit(); return admin.all();
      },

      schedule(b) {
        if (!Array.isArray(b.week) || b.week.length !== 7) fail(400, 'Неверный график');
        const week = b.week.map(w => {
          if (!isTime(w.from) || !isTime(w.to) || toMin(w.to) <= toMin(w.from)) fail(400, 'Конец рабочего дня должен быть позже начала');
          return { on: !!w.on, from: w.from, to: w.to };
        });
        let breakFrom = b.breakFrom || '', breakTo = b.breakTo || '';
        if (breakFrom || breakTo) { if (!isTime(breakFrom) || !isTime(breakTo) || toMin(breakTo) <= toMin(breakFrom)) fail(400, 'Проверьте время обеда'); }
        const daysOff = [...new Set((b.daysOff || []).filter(isDate))].sort().slice(0, 200);
        state.cfg = { week, breakFrom, breakTo, daysOff, step: [15, 20, 30, 60].includes(+b.step) ? +b.step : 30 };
        commit(); return admin.all();
      },

      shop(b) {
        const s = { ...state.shop };
        for (const [k, max] of [['name', 40], ['tagline', 80], ['about', 400], ['address', 120], ['landmark', 160], ['phone', 24], ['whatsapp', 24], ['instagram', 40], ['map', 300]]) if (k in b) s[k] = str(b[k], max);
        s.instagram = s.instagram.replace(/^(https?:\/\/)?(www\.)?(instagram\.com\/)?@?/i, '').replace(/[^\w.].*$/, '');
        if (!s.name) fail(400, 'Напишите название');
        if (s.map && !/^https:\/\//.test(s.map)) fail(400, 'Ссылка на карту должна начинаться с https://');
        state.shop = s; commit(); return admin.all();
      }
    };

    return { open, admin };
  }

  return { createApi, defaults, freeSlots, nowIn, toMin, toTime, addDays, weekday, digits, ApiError, DAYS_AHEAD };
});
