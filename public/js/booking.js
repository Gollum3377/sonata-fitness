// Выбор услуг и отправка записи на сервер
const $ = i => document.getElementById(i);
const all = Object.values(PRICES).flat(), q = all.map(() => 0), rub = n => n.toLocaleString('ru-RU') + ' ₽';
let n = 0;
$('list').innerHTML = Object.entries(PRICES).map(([h, a], g) => `<div class="group${g ? '' : ' on'}"><h3>${h}</h3>` + a.map(([name, p]) =>
  `<div class="row"><span>${name}</span><b>${p ? rub(p) : 'цена уточняется'}</b><button data-i="${n}" data-s="-1" aria-label="Убрать: ${name}">−</button><i id="q${n}">0</i><button data-i="${n++}" data-s="1" aria-label="Добавить: ${name}">+</button></div>`).join('') + '</div>').join('');
$('tabs').innerHTML = Object.keys(PRICES).map((h, g) => `<button class="b${g ? '' : ' main'}" data-g="${g}">${h}</button>`).join('');
$('tabs').onclick = e => { const g = e.target.dataset.g; if (g === undefined) return;
  document.querySelectorAll('.group').forEach((el, i) => el.classList.toggle('on', i == g));
  document.querySelectorAll('#tabs .b').forEach((el, i) => el.classList.toggle('main', i == g)); };
const total = () => all.reduce((s, [, p], i) => s + p * q[i], 0);
function upd() { const s = total(); $('sum').textContent = s ? 'Сумма по прайсу: ' + rub(s) : ''; $('done').textContent = ''; }
function problem() {
  if (!q.some(Boolean)) return 'Выберите услугу кнопкой «+».';
  if ($('nm').value.trim().length < 2 || $('ph').value.trim().length < 7) return 'Укажите имя и телефон.';
  const d = $('d').value, t = $('t').value;
  if (!d || !t) return 'Укажите дату и время.';
  if (new Date(d + 'T12:00').getDay() == 0) return 'В воскресенье зал закрыт, выберите другой день.';
  if (t < '08:00' || t > '22:00') return 'Выберите время с 8:00 до 22:00.';
  if (!$('ok').checked) return 'Отметьте согласие на обработку данных.';
  return '';
}
$('list').onclick = e => { const { i, s } = e.target.dataset; if (i) { q[i] = Math.max(0, q[i] + +s); $('q' + i).textContent = q[i]; upd(); } };
['nm', 'ph', 'd', 't', 'ok'].forEach(i => $(i).oninput = upd);

$('go').onclick = async () => {
  const e = problem(); $('err').textContent = e; if (e) return;
  $('go').disabled = true;
  try {
    const r = await fetch('/api/bookings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      name: $('nm').value, phone: $('ph').value, date: $('d').value, time: $('t').value, consent: $('ok').checked,
      items: all.map(([name, price], i) => ({ name, price, qty: q[i] })).filter(x => x.qty) }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    q.fill(0); document.querySelectorAll('.row i').forEach(i => i.textContent = 0); upd();
    $('done').textContent = 'Сообщение отправлено! Администратор свяжется с вами для подтверждения.';
  } catch (x) { $('err').textContent = x.message || 'Не удалось отправить, попробуйте позже.'; }
  $('go').disabled = false;
};
upd();
