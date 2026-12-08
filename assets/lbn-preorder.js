/* La Bahía · preventa: galería, cantidad en etiquetas, look closer a pantalla completa y barra fija */
(function () {
  function init() {
    var gal = document.querySelector('[data-lbp-gal]');
    if (gal) {
      var sl = gal.querySelector('[data-lbp-slides]'), th = gal.querySelectorAll('[data-lbp-thumbs] button');
      var n = sl.children.length, cur = function () { return Math.round(sl.scrollLeft / sl.clientWidth); };
      var go = function (i) { i = (i + n) % n; sl.scrollTo({ left: sl.clientWidth * i, behavior: 'smooth' }); };
      sl.addEventListener('scroll', function () { var i = cur(); for (var j = 0; j < th.length; j++) th[j].setAttribute('aria-current', i === j ? 'true' : 'false'); }, { passive: true });
      Array.prototype.forEach.call(th, function (b, i) { b.addEventListener('click', function () { go(i); }); });
      var pv = gal.querySelector('[data-lbp-prev]'), nx = gal.querySelector('[data-lbp-next]');
      if (pv) pv.addEventListener('click', function () { go(cur() - 1); });
      if (nx) nx.addEventListener('click', function () { go(cur() + 1); });
    }

    var qty = document.querySelector('[data-lbp-qty]'), btn = document.querySelector('.lbp-submit[data-lbp-label]');
    if (qty && btn) {
      var cents = parseInt(qty.getAttribute('data-price'), 10) || 0, one = btn.getAttribute('data-lbp-money');
      var fmt = function (n) { /* reusa el formato de la tienda cambiando solo el número */
        var total = (cents * n / 100).toFixed(2);
        return one.replace(/[0-9][0-9.,]*/, total.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
      };
      var set = function (n) { n = Math.max(1, Math.min(10, n || 1)); qty.value = n; btn.textContent = btn.getAttribute('data-lbp-label') + ' · ' + fmt(n); };
      var mi = document.querySelector('[data-lbp-minus]'), pl = document.querySelector('[data-lbp-plus]');
      if (mi) mi.addEventListener('click', function () { set(+qty.value - 1); });
      if (pl) pl.addEventListener('click', function () { set(+qty.value + 1); });
      qty.addEventListener('change', function () { set(+qty.value); });
    }

    var figs = Array.prototype.map.call(document.querySelectorAll('[data-lbp-lc]'), function (f) { return [f.closest('.lbp-lc-item'), f]; });
    var raf = 0;
    function upd() {
      raf = 0; var vh = window.innerHeight;
      figs.forEach(function (x) {
        var r = x[0].getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 1.5) return;
        var p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .9)));
        x[1].style.setProperty('--p', (1 - Math.pow(1 - p, 3)).toFixed(3));
      });
    }
    if (figs.length) {
      window.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
      window.addEventListener('resize', upd); upd();
    }

    var bar = document.querySelector('[data-lbp-bar]'), form = document.getElementById('preventa'), stage = document.querySelector('[data-lbn-stage]');
    if (bar && form) {
      var vis = false;
      var past = function () { return !stage || window.scrollY > stage.offsetHeight - window.innerHeight * .5; };
      var u = function () { bar.classList.toggle('is-on', !vis && past()); };
      new IntersectionObserver(function (e) { vis = e[0].isIntersecting; u(); }, { threshold: .1 }).observe(form);
      window.addEventListener('scroll', u, { passive: true });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
