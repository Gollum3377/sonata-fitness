(() => {
  const $ = id => document.getElementById(id);
  if ($('vid') && VIDEO) {
    $('vid').innerHTML = `<video src="${VIDEO}" autoplay muted loop playsinline preload="auto" disablepictureinpicture style="pointer-events:none"></video>`;
    const v = $('vid').firstElementChild;
    v.muted = true;
    v.onerror = () => { $('vid').innerHTML = `<span>Видео не открылось: ${VIDEO}<br>Проверьте имя файла и формат (MP4, H.264)</span>`; };
    const play = () => v.play().catch(() => {});
    v.addEventListener('pause', play); // не даём поставить на паузу
    document.addEventListener('touchstart', play, { once: true }); // если телефон заблокировал автозапуск
    play();
  }
  if ($('tr')) $('tr').innerHTML = TRAINERS.map(t => `<div class="card">
    ${t.photo ? `<img src="${t.photo}" alt="${t.name}">` : '<div class="ph">Фото</div>'}
    <h3>${t.name}</h3><p>${t.text}</p></div>`).join('');
  if ($('win')) $('win').innerHTML = ACHIEVEMENTS.length
    ? ACHIEVEMENTS.map(src => /\.(mp4|webm)$/i.test(src)
        ? `<video src="${src}" controls playsinline></video>`
        : `<img src="${src}" alt="Достижение клиента" loading="lazy">`).join('')
        : [1, 2, 3, 4].map(n => `<div class="ph">Фото ${n}</div>`).join('');
          document.querySelectorAll('.arr').forEach(b => b.onclick = () => {
    const r = b.parentElement.querySelector('.rail');
    r.scrollBy({ left: (b.classList.contains('l') ? -1 : 1) * r.clientWidth * .8, behavior: 'smooth' });
  });
  document.querySelectorAll('.rail').forEach(r => {
    let x, s, d;
    r.ondragstart = e => e.preventDefault();
    r.onpointerdown = e => { if (e.pointerType === 'mouse') { d = 1; x = e.clientX; s = r.scrollLeft; r.style.scrollSnapType = 'none'; } };
    r.onpointermove = e => { if (d) r.scrollLeft = s - (e.clientX - x); };
    addEventListener('pointerup', () => { d = 0; r.style.scrollSnapType = ''; });
  });
})();
