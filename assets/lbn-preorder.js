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

    var qty = document.querySelector('[data-lbp-qty]'), tags = document.querySelector('[data-lbp-tags]');
    if (qty && tags) qty.addEventListener('change', function () { tags.value = tags.getAttribute('data-base') + ', qty-' + qty.value; });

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
    if (location.hash === '#contact_form' || document.querySelector('.lbp-done')) form && form.scrollIntoView({ block: 'center' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
