// Сервер сайта: раздаёт страницы и пересылает заявки админу в Telegram. Без внешних библиотек (Node.js 18+).
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000, PUB = path.join(__dirname, 'public');
try { for (const l of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2] } } catch { }
const { BOT_TOKEN, ADMIN_CHAT_ID } = process.env, TG = process.env.TG_API || 'https://api.telegram.org';

function tg(text) {
  return new Promise((ok, no) => {
    if (!BOT_TOKEN || !ADMIN_CHAT_ID) return no(new Error('Не заполнен файл .env (BOT_TOKEN, ADMIN_CHAT_ID)'));
    const u = new URL(`${TG}/bot${BOT_TOKEN}/sendMessage`), data = JSON.stringify({ chat_id: ADMIN_CHAT_ID, text });
    const r = (u.protocol === 'http:' ? http : https).request(u, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, timeout: 10000 }, res => {
      let b = ''; res.on('data', c => b += c); res.on('end', () => res.statusCode === 200 ? ok() : no(new Error('Telegram ответил ' + res.statusCode + ': ' + b.slice(0, 200))))
    });
    r.on('timeout', () => r.destroy(new Error('Telegram не отвечает (таймаут)'))); r.on('error', no); r.end(data)
  })
}

if (process.argv[2] === 'test') { tg('Проверка связи: сайт Sonata Fitness подключён.').then(() => console.log('Сообщение отправлено, проверьте Telegram'), e => console.log('Ошибка:', e.message)); return }

const hits = new Map();
const limited = (ip, max, min) => { const n = Date.now(), a = (hits.get(ip) || []).filter(t => n - t < min * 6e4); a.push(n); hits.set(ip, a); return a.length > max };
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)) };
const str = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const PH = /^\+?[\d\s()-]{7,20}$/, rub = n => n.toLocaleString('ru-RU') + ' ₽';

async function booking(req, res, ip) {
  if (!(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 400, { error: 'Некорректный запрос' });
  if (limited(ip, 5, 60)) return send(res, 429, { error: 'Слишком много заявок, попробуйте позже' });
  let raw = ''; for await (const c of req) { raw += c; if (raw.length > 20000) return send(res, 413, { error: 'Слишком большой запрос' }) }
  let b; try { b = JSON.parse(raw) } catch { return send(res, 400, { error: 'Некорректный запрос' }) }
  const name = str(b.name, 80), phone = str(b.phone, 20), date = str(b.date, 10), time = str(b.time, 5);
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 20).map(i => ({ name: str(i.name, 120), qty: Math.floor(+i.qty), price: Math.floor(+i.price) })).filter(i => i.name && i.qty >= 1 && i.qty <= 99 && i.price >= 0 && i.price <= 1e6);
  const d = new Date(date + 'T12:00');
  if (b.consent !== true) return send(res, 400, { error: 'Нужно согласие на обработку данных' });
  if (name.length < 2 || !PH.test(phone) || !items.length) return send(res, 400, { error: 'Заполните имя, телефон и выберите услугу' });
  if (!/^\d{4}-\d\d-\d\d$/.test(date) || isNaN(d) || date < new Date().toISOString().slice(0, 10) || d.getDay() === 0) return send(res, 400, { error: 'Выберите дату (воскресенье — выходной)' });
  if (!/^\d\d:\d\d$/.test(time) || time < '08:00' || time > '22:00') return send(res, 400, { error: 'Выберите время с 8:00 до 22:00' });
  const sum = items.reduce((s, i) => s + i.price * i.qty, 0);
  const text = `Новая запись с сайта\nИмя: ${name}\nТелефон: ${phone}\nДата и время: ${date.split('-').reverse().join('.')}, ${time}\nУслуги:\n${items.map(i => `• ${i.name} — ${i.qty} шт.`).join('\n')}${sum ? `\nСумма по прайсу: ${rub(sum)}` : ''}`;
  try { await tg(text); send(res, 200, { ok: 1 }) }
  catch (e) { console.error(new Date().toISOString(), e.message); send(res, 502, { error: 'Не удалось отправить. Позвоните нам: +7 979 073-23-93' }) }
}

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.txt': 'text/plain' };
http.createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin'); res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname) } catch { p = '/' }
  if (req.method === 'POST' && p === '/api/bookings') return booking(req, res, ip).catch(() => send(res, 500, { error: 'Ошибка сервера' }));
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(PUB, p);
  if (!f.startsWith(PUB + path.sep) || path.basename(f).startsWith('.')) p = '/404.html';
  fs.readFile(path.join(PUB, p), (e, d) => {
    if (e) { res.writeHead(404, { 'Content-Type': MIME['.html'] }); return fs.readFile(path.join(PUB, '404.html'), (e2, d2) => res.end(e2 ? 'Страница не найдена' : d2)) }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); res.end(d)
  });
}).listen(PORT, () => console.log('Сайт: http://localhost:' + PORT));
