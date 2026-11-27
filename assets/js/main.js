/* Dott.ssa Marialaura Familiari — JS essenziale (nessuna libreria) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---------- Anno dinamico ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- Header: ombra allo scroll ---------- */
  var header = document.querySelector('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu hamburger ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  var toggleLabel = toggle ? toggle.querySelector('.visually-hidden') : null;

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (toggleLabel) toggleLabel.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' && !e.target.closest('.site-header')) setMenu(false);
    });
    window.matchMedia('(min-width: 1100px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* ---------- Voce di menu attiva ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav ul a'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
          map[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- Reveal delicato ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Come funziona: linea che si disegna allo scroll + passi che si accendono ---------- */
  var timeline = document.querySelector('.timeline');
  if (timeline) {
    var steps = Array.prototype.slice.call(timeline.querySelectorAll('.step'));
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ticking = false;
    var updateTimeline = function () {
      ticking = false;
      var r = timeline.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight;
      // 0 quando la timeline entra all'85% dello schermo, 1 quando il suo fondo arriva al 70%
      var p = (vh * 0.85 - r.top) / (r.height + vh * 0.15);
      p = reduced ? 1 : Math.max(0, Math.min(1, p));
      timeline.style.setProperty('--progress', p.toFixed(3));
      var n = steps.length - 1;
      steps.forEach(function (s, i) { s.classList.toggle('is-active', p > 0.02 && p >= (i / n) - 0.001); });
    };
    var requestTimeline = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(updateTimeline); } };
    window.addEventListener('scroll', requestTimeline, { passive: true });
    window.addEventListener('resize', requestTimeline);
    updateTimeline();
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.acc-trigger').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', String(!open));
      if (panel) panel.classList.toggle('is-open', !open);
    });
  });

  /* ---------- Form contatti ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;
  var statusBox = document.getElementById('form-status');
  var submitBtn = form.querySelector('button[type="submit"]');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(input, msgId, show) {
    var msg = document.getElementById(msgId);
    if (show) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', ((input.getAttribute('aria-describedby') || '').replace(msgId, '').trim() + ' ' + msgId).trim());
    } else {
      input.removeAttribute('aria-invalid');
      var d = (input.getAttribute('aria-describedby') || '').replace(msgId, '').trim();
      if (d) input.setAttribute('aria-describedby', d); else input.removeAttribute('aria-describedby');
    }
    if (msg) msg.hidden = !show;
  }

  function validate() {
    var ok = true, first = null;
    var checks = [
      [form.nome, 'f-nome-err', form.nome.value.trim().length >= 2],
      [form.email, 'f-email-err', emailRe.test(form.email.value.trim())],
      [form.messaggio, 'f-msg-err', form.messaggio.value.trim().length >= 5],
      [form.privacy, 'f-privacy-err', form.privacy.checked]
    ];
    checks.forEach(function (c) {
      setError(c[0], c[1], !c[2]);
      if (!c[2]) { ok = false; if (!first) first = c[0]; }
    });
    if (first) first.focus();
    return ok;
  }

  function showStatus(html, isError) {
    statusBox.innerHTML = html;
    statusBox.classList.toggle('is-error', !!isError);
    statusBox.hidden = false;
  }

  function collect() {
    var pref = form.querySelector('input[name="preferenza"]:checked');
    return {
      nome: form.nome.value.trim(),
      email: form.email.value.trim(),
      telefono: form.telefono.value.trim(),
      messaggio: form.messaggio.value.trim(),
      preferenza: pref ? pref.value : '',
      privacy: 'Presa visione informativa privacy'
    };
  }

  function mailtoHref(d) {
    var to = form.getAttribute('data-fallback-email');
    var body = 'Nome e cognome: ' + d.nome + '\n' +
      'Email: ' + d.email + '\n' +
      (d.telefono ? 'Telefono: ' + d.telefono + '\n' : '') +
      (d.preferenza ? 'Preferenza di contatto: ' + d.preferenza + '\n' : '') +
      '\n' + d.messaggio + '\n';
    return 'mailto:' + to + '?subject=' + encodeURIComponent('Richiesta di consulenza dal sito') + '&body=' + encodeURIComponent(body);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusBox.hidden = true;
    if (form._gotcha && form._gotcha.value) return; // spam
    if (!validate()) return;

    var data = collect();
    var endpoint = (form.getAttribute('data-endpoint') || '').trim();

    if (!endpoint) {
      // Invio online non ancora configurato: nessuna simulazione, si propone l'email precompilata.
      showStatus(
        'L\'invio online del modulo non è ancora attivo. Puoi inviare la tua richiesta tramite email: ' +
        'il messaggio verrà preparato nel tuo programma di posta e partirà solo quando premerai “Invia”.' +
        '<br><a class="btn btn-secondary" href="' + mailtoHref(data) + '">Apri l\'email precompilata</a>' +
        '<br>In alternativa puoi telefonare al <a href="tel:+393394055198">339 405 5198</a>.'
      );
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Invio in corso…';
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      form.reset();
      showStatus('Grazie, la tua richiesta è stata inviata correttamente. Riceverai una risposta ai recapiti indicati.');
    }).catch(function () {
      showStatus('Non è stato possibile inviare la richiesta. Riprova più tardi oppure scrivi a ' +
        '<a href="' + mailtoHref(data) + '">psicologamarialaurafamiliari@gmail.com</a>.', true);
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Invia richiesta';
    });
  });
})();
