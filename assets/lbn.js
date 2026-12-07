/* La Bahía · portada con giro al hacer scroll + puntos de las fotos en las tarjetas */
(function () {
  if (window.__lbnReady) return;
  window.__lbnReady = true;

  /* portada: el tiburón sale del agua conforme bajas */
  function initStage(stage) {
    var q = function (s) { return stage.querySelector(s); };
    var title = q('[data-lbn-title]'), drop = q('[data-lbn-drop]'), cue = q('[data-lbn-cue]'), cv = q('[data-lbn-canvas]');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mobile = window.matchMedia('(max-width: 749px)').matches;
    var set = window.LBN_FRAMES ? (mobile ? window.LBN_FRAMES.m : window.LBN_FRAMES.d) : [];
    var frames = [], ready = 0, cx = cv ? cv.getContext('2d') : null, lastT = 0, cur = 0, target = 0, raf = 0, drawn = -1;

    function size() {
      if (!cv) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr); drawn = -1;
    }
    function ok(im) { return im && im.complete && im.naturalWidth; }
    function paint(im, a) {
      var W = cv.width, H = cv.height, r = Math.max(W / im.naturalWidth, H / im.naturalHeight);
      var w = im.naturalWidth * r, h = im.naturalHeight * r;
      cx.globalAlpha = a; cx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); cx.globalAlpha = 1;
    }
    /* dibuja la posición exacta mezclando el cuadro actual con el siguiente: movimiento continuo */
    function draw(pos) {
      var i = Math.floor(pos), f = pos - i, a = nearest(i);
      if (a < 0 || !cx) return;
      var key = Math.round(pos * 20);
      if (key === drawn) return;
      paint(frames[a], 1);
      var b = frames[i + 1];
      if (f > .02 && a === i && ok(b)) paint(b, f);
      drawn = key; cv.classList.add('is-on');
    }
    function tick() {
      cur += (target - cur) * .14;
      if (Math.abs(target - cur) < .01) cur = target;
      draw(cur);
      raf = cur !== target ? requestAnimationFrame(tick) : 0;
    }
    function nearest(i) { /* mientras cargan, usa el cuadro listo más cercano */
      for (var d = 0; d < frames.length; d++) {
        if (frames[i - d] && frames[i - d].complete && frames[i - d].naturalWidth) return i - d;
        if (frames[i + d] && frames[i + d].complete && frames[i + d].naturalWidth) return i + d;
      }
      return -1;
    }
    function onScroll() {
      var r = stage.getBoundingClientRect(), span = r.height - window.innerHeight;
      var t = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0; lastT = t;
      if (title) { title.style.opacity = 1 - t * 2.4; title.style.transform = 'translateY(' + (-t * 50) + 'px)'; }
      if (cue) cue.style.opacity = 1 - t * 4;
      var dv = Math.min(1, Math.max(0, (t - .72) / .2));
      if (drop) { drop.style.opacity = dv; drop.style.transform = 'translateY(' + (16 - dv * 16) + 'px)'; drop.classList.toggle('is-on', dv > .5); }
      if (set.length && frames.length) {
        var e = 1 - Math.pow(1 - t, 2);            /* frena suave al final, sin pausa */
        target = e * (set.length - 1);
        if (!reduce) cv.style.transform = 'scale(' + (1 + .06 * t) + ')';
        if (!raf) raf = requestAnimationFrame(tick);
      }
    }
    function loadFrames() {
      if (!cv || !set.length || frames.length) return;
      size();
      var order = [], step = 4, i;
      for (i = 0; i < set.length; i += step) order.push(i);
      for (i = 0; i < set.length; i++) if (i % step) order.push(i);
      frames = new Array(set.length);
      order.forEach(function (k) {
        var im = new Image(); im.decoding = 'async';
        im.onload = function () { ready++; drawn = -1; if (Math.abs(k - cur) <= step + 1) { if (!raf) raf = requestAnimationFrame(tick); } };
        im.src = set[k]; frames[k] = im;
      });
    }
    if (cv && set.length && !reduce) {
      var start = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 150); })(loadFrames); };
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
      window.addEventListener('scroll', loadFrames, { once: true, passive: true });
      window.addEventListener('resize', function () { size(); onScroll(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* tarjetas */
  function initCard(pics) {
    var dots = pics.parentNode.querySelectorAll('[data-lbn-dots] button');
    if (!dots.length) return;
    pics.addEventListener('scroll', function () {
      var i = Math.round(pics.scrollLeft / pics.clientWidth);
      for (var j = 0; j < dots.length; j++) dots[j].setAttribute('aria-current', i === j ? 'true' : 'false');
    }, { passive: true });
    Array.prototype.forEach.call(dots, function (d, i) {
      d.addEventListener('click', function () { pics.scrollTo({ left: pics.clientWidth * i, behavior: 'smooth' }); });
    });
  }

  /* compra directa: agrega, actualiza el contador y abre la bolsa de Horizon */
  document.addEventListener('change', function (e) {
    var r = e.target.closest && e.target.closest('.lbn-size input');
    if (!r) return;
    var b = r.form.querySelector('.lbn-add');
    b.disabled = false; b.textContent = 'Add to bag · ' + r.nextElementSibling.textContent.trim();
  });
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('[data-lbn-buy]');
    if (!f) return;
    e.preventDefault();
    var b = f.querySelector('.lbn-add'), err = f.querySelector('.lbn-err'), label = b.textContent;
    var routes = (window.Theme && window.Theme.routes) || {};
    var addUrl = routes.cart_add_url || '/cart/add.js', cartUrl = routes.cart_url || '/cart';
    b.disabled = true; b.classList.add('is-busy'); err.hidden = true;
    fetch(addUrl, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(f) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.description || j.message || 'Could not add to bag'); return j; }); })
      .then(function (item) {
        return fetch(cartUrl + '.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (cart) {
          var drawer = document.querySelector('cart-drawer-component');
          var openIt = function () {
            if (drawer && typeof drawer.open === 'function') { if (!drawer.hasAttribute('auto-open')) drawer.open(); }
            else window.location.href = cartUrl;
          };
          import('@theme/events').then(function (ev) {
            document.dispatchEvent(new ev.CartAddEvent(cart, 'lbn-' + item.product_id, {
              source: 'lbn-tienda', itemCount: cart.item_count, variantId: String(item.variant_id), productId: String(item.product_id)
            }));
            openIt();
          }).catch(function () { window.location.href = cartUrl; });
          b.textContent = 'Added ✓'; b.classList.add('is-done');
          setTimeout(function () { b.textContent = label; b.classList.remove('is-done'); }, 1400);
        });
      })
      .catch(function (x) { err.textContent = x.message; err.hidden = false; })
      .then(function () { b.disabled = false; b.classList.remove('is-busy'); });
  });

  function init(root) {
    (root || document).querySelectorAll('[data-lbn-stage]').forEach(function (s) { if (!s.__lbn) { s.__lbn = 1; initStage(s); } });
    (root || document).querySelectorAll('[data-lbn-pics]').forEach(function (p) { if (!p.__lbn) { p.__lbn = 1; initCard(p); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
  document.addEventListener('shopify:section:load', function (e) { init(e.target); });
})();
