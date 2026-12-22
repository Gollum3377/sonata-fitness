// Реквизиты: заполните один раз
const OPERATOR = '[ФИО ИП или название организации, ИНН, ОГРН/ОГРНИП, адрес, e-mail, телефон]';

(() => {
  document.querySelectorAll('.op').forEach(e => e.textContent = OPERATOR);

  // ссылки на документы в подвале внутренних страниц
  document.querySelector('footer')?.insertAdjacentHTML('beforeend',
    '<a href="privacy.html">Политика конфиденциальности</a><a href="terms.html">Правила сайта</a>');

  const widget = () => {
    const f = document.querySelector('iframe[data-src]');
    if (f) f.src = f.dataset.src;
  };
  let choice;
  try { choice = localStorage.getItem('cookie'); } catch (e) {}
  if (choice === 'all') widget();
  if (choice) return;

  document.body.insertAdjacentHTML('beforeend', `<style>
    #ck{border-radius:15px;position:fixed;right:16px;bottom:16px;z-index:30;max-width:320px;padding:16px;background:#211a14;border:1px solid #4a3d31;font-size:13px;line-height:1.5}
    #ck button{border-radius:10px;font:inherit;color:inherit;background:none;border:1px solid #d9bd93;padding:7px 12px;margin:10px 8px 0 0;cursor:pointer}
    @media(max-width:800px){#ck{left:16px;max-width:none;bottom:90px}}
  </style>
  <div id="ck" role="region" aria-label="Cookie">Мы используем cookie для работы сайта и виджета отзывов. <a href="privacy.html">Подробнее</a><br>
    <button data-c="all">Принять</button><button data-c="min">Только необходимые</button></div>`);

  document.getElementById('ck').onclick = e => {
    const c = e.target.dataset.c;
    if (!c) return;
    try { localStorage.setItem('cookie', c); } catch (err) {}
    if (c === 'all') widget();
    document.getElementById('ck').remove();
  };
})();
