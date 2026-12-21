/* Knotide Bio: decoração de Natal (neve no topo + árvore com mensagem de Boas Festas).
   Só aparece entre 1 de dezembro e 6 de janeiro; fora dessas datas não faz nada.
   Para ver noutra altura do ano, abra o site com ?natal no fim do endereço.
   Para desligar, desmarque "Decoração de Natal" nas Definições gerais do Pages CMS. */
(function () {
  'use strict';
  var now = new Date(), m = now.getMonth(), d = now.getDate();
  var inSeason = (m === 11) || (m === 0 && d <= 6);
  if (!inSeason && !/[?&]natal\b/.test(location.search)) return;

  var hero = document.querySelector('.hero');
  if (!hero) return;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pt = (document.documentElement.lang || 'pt').slice(0, 2) !== 'en';
  var year = m === 11 ? now.getFullYear() + 1 : now.getFullYear();

  /* ---------- Estilos ---------- */
  var css = [
    '.xmas-snow{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}',
    '.xmas-greet{display:inline-flex;align-items:center;gap:14px;margin-top:28px;padding:10px 18px 10px 12px;border-radius:999px;',
    'background:rgba(16,30,54,.55);border:1px solid rgba(34,211,238,.22);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);',
    'color:#E9F0F7;font-family:var(--head);font-size:.95rem;letter-spacing:.01em;opacity:0;transform:translateY(6px);',
    'animation:xmasIn .8s ease .6s forwards}',
    '.xmas-greet svg{width:52px;height:63px;flex:none;overflow:visible}',
    '.xmas-greet strong{display:block;font-weight:600;color:#fff}',
    '.xmas-greet span{display:block;font-size:.82rem;color:#9FB2CC;font-family:var(--body)}',
    '.xmas-greet .tw{animation:xmasTw 2.6s ease-in-out infinite}',
    '.xmas-greet .star{transform-origin:23px 5px;animation:xmasStar 3.2s ease-in-out infinite}',
    '@keyframes xmasIn{to{opacity:1;transform:none}}',
    '@keyframes xmasTw{0%,100%{opacity:1}50%{opacity:.35}}',
    '@keyframes xmasStar{0%,100%{transform:scale(1);filter:drop-shadow(0 0 2px #FFA94D)}50%{transform:scale(1.15);filter:drop-shadow(0 0 6px #FFA94D)}}',
    '@media (max-width:520px){.xmas-greet{gap:10px;font-size:.88rem}.xmas-greet svg{width:38px;height:46px}}',
    '@media (prefers-reduced-motion:reduce){.xmas-greet{animation:none;opacity:1;transform:none}.xmas-greet .tw,.xmas-greet .star{animation:none}}'
  ].join('');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ---------- Árvore: uma pequena rede molecular em forma de pinheiro ---------- */
  // Nós dispostos em triângulo (1-2-3-4), ligados como na rede do topo do site.
  var rows = [[23], [15, 31], [8, 23, 38], [2, 16, 30, 44]];
  var ys = [14, 26, 38, 50];
  var cols = ['#22D3EE', '#00E0C7', '#8B7CF6', '#22D3EE', '#00E0C7', '#8B7CF6', '#22D3EE', '#00E0C7', '#8B7CF6', '#22D3EE'];
  var pts = [], lines = '', dots = '', k = 0;
  rows.forEach(function (r, i) { pts.push(r.map(function (x) { return [x, ys[i]]; })); });
  function ln(a, b) { lines += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; }
  for (var i = 0; i < pts.length; i++) {
    for (var j = 0; j < pts[i].length; j++) {
      if (j > 0) ln(pts[i][j - 1], pts[i][j]);
      if (i > 0) {
        if (j < pts[i - 1].length) ln(pts[i - 1][j], pts[i][j]);
        if (j > 0) ln(pts[i - 1][j - 1], pts[i][j]);
      }
    }
  }
  pts.forEach(function (r) {
    r.forEach(function (p) {
      dots += '<circle class="tw" style="animation-delay:' + (k * 0.37 % 2.6).toFixed(2) + 's" cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="' + cols[k % cols.length] + '"/>';
      k++;
    });
  });
  var star = '<path class="star" fill="#FFA94D" d="M23 0l1.5 3.4 3.7.4-2.8 2.5.8 3.6L23 8.1l-3.2 1.8.8-3.6-2.8-2.5 3.7-.4z"/>';
  var trunk = '<line x1="23" y1="50" x2="23" y2="56" stroke="#55637B" stroke-width="2.4" stroke-linecap="round"/>';
  var svg = '<svg viewBox="0 0 46 56" aria-hidden="true">' + trunk +
    '<g stroke="rgba(34,211,238,.45)" stroke-width="1">' + lines + '</g>' + dots + star + '</svg>';

  var greet = document.createElement('p');
  greet.className = 'xmas-greet';
  greet.innerHTML = svg + '<span><strong>' + (pt ? 'Boas Festas' : "Season's Greetings") + '</strong>' +
    (pt ? 'e um feliz ' + year + ', da equipa Knotide Bio' : 'and a happy ' + year + ' from the Knotide Bio team') + '</span>';
  var copy = hero.querySelector('.hero-copy');
  if (copy) copy.appendChild(greet);

  /* ---------- Neve no topo da página ---------- */
  var cv = document.createElement('canvas');
  cv.className = 'xmas-snow';
  cv.setAttribute('aria-hidden', 'true');
  var net = hero.querySelector('.hero-net');
  if (net && net.nextSibling) hero.insertBefore(cv, net.nextSibling); else hero.insertBefore(cv, hero.firstChild);
  if (!cv.getContext) return;
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, flakes = [], raf = 0, visible = true, last = 0;

  function flake(top) {
    var r = Math.random() * 2.1 + 0.7;
    return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: r, vy: 0.25 + r * 0.28, ph: Math.random() * 6.28, sw: 0.25 + Math.random() * 0.5, a: 0.45 + Math.random() * 0.45 };
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(110, (W * H) / 11000));
    if (reduceMotion) n = Math.round(n / 2);
    flakes = [];
    for (var i = 0; i < n; i++) flakes.push(flake(false));
    draw(0);
  }
  function draw(dt) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      if (dt) {
        f.ph += 0.012 * dt;
        f.y += f.vy * dt;
        f.x += Math.sin(f.ph) * f.sw * 0.5 * dt;
        if (f.y > H + 6) { flakes[i] = f = flake(true); }
        if (f.x < -6) f.x = W + 6; else if (f.x > W + 6) f.x = -6;
      }
      ctx.globalAlpha = f.a;
      ctx.fillStyle = '#F4F8FC';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loop(t) {
    raf = 0;
    var dt = last ? Math.min((t - last) / 16.7, 3) : 1;
    last = t;
    draw(dt);
    if (visible && !document.hidden) raf = requestAnimationFrame(loop); else last = 0;
  }
  function kick() { if (!reduceMotion && !raf && visible && !document.hidden) raf = requestAnimationFrame(loop); }
  window.addEventListener('resize', size);
  document.addEventListener('visibilitychange', kick);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }).observe(hero);
  size(); kick();
})();
