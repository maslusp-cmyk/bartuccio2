/* ==========================================================================
   Bartuccio Consultoria — Institutional Site Script
   Classic IIFE · Zero frameworks · Theme switcher · Real form handling
   ========================================================================== */
(function (global) {
  'use strict';

  var CFG = global.BARTUCCIO_CONFIG || {};
  var WHATSAPP = CFG.whatsapp || '551142218796';
  var EMAIL = CFG.email || 'contato@bartuccioconsultoria.com.br';
  var THEME_KEY = 'bartuccio-theme';

  function byId(id) {
    return document.getElementById(id);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildWhatsAppUrl(text) {
    var msg = text || 'Olá, Fernando. Gostaria de conversar sobre a minha empresa com a Bartuccio Consultoria.';
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }

  function track(eventName, details) {
    if (Array.isArray(global.dataLayer)) {
      var payload = { event: eventName };
      if (details) {
        for (var k in details) {
          if (Object.prototype.hasOwnProperty.call(details, k)) {
            payload[k] = details[k];
          }
        }
      }
      global.dataLayer.push(payload);
    }
  }

  /* ========================================================================
     (a) Theme Switcher ([data-theme-toggle])
     ======================================================================== */
  function updateThemeMeta(theme) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0E1726' : '#14213D');
    }
  }

  function syncThemeButtons(theme) {
    var isDark = theme === 'dark';
    qsa('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
      btn.setAttribute('title', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
      var label = btn.querySelector('.theme-toggle__label');
      if (label) {
        label.textContent = isDark ? 'Tema claro' : 'Tema escuro';
      }
    });
  }

  function initThemeToggle() {
    var root = document.documentElement;
    var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    updateThemeMeta(current);
    syncThemeButtons(current);

    qsa('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
        updateThemeMeta(next);
        syncThemeButtons(next);
      });
    });
  }

  /* ========================================================================
     (b) Sticky Header & Scrollspy (#siteHeader)
     ======================================================================== */
  function initHeader() {
    var header = byId('siteHeader');
    var navLinks = qsa('.site-nav a[href^="#"]');
    var targets = navLinks
      .map(function (a) {
        var id = a.getAttribute('href').slice(1);
        var sec = id ? byId(id) : null;
        return sec ? { id: id, el: sec, link: a } : null;
      })
      .filter(Boolean);

    var ticking = false;

    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (header) header.classList.toggle('is-scrolled', y > 12);

      if (targets.length) {
        var activeId = '';
        var probe = y + 140;
        for (var i = 0; i < targets.length; i++) {
          if (targets[i].el.offsetTop <= probe) activeId = targets[i].id;
        }
        for (var j = 0; j < targets.length; j++) {
          targets[j].link.classList.toggle('is-active', targets[j].id === activeId);
        }
      }
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true }
    );
    onScroll();
  }

  /* ========================================================================
     (c) Accessible Mobile Drawer
     ======================================================================== */
  function initMobileDrawer() {
    var openBtn = byId('menuBtn');
    var drawer = byId('mobileDrawer');
    var backdrop = byId('drawerBackdrop');
    var closeBtn = byId('drawerClose');
    if (!openBtn || !drawer) return;

    function open() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      if (backdrop) {
        backdrop.classList.add('is-open');
        backdrop.setAttribute('aria-hidden', 'false');
      }
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    }

    function close(restore) {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (backdrop) {
        backdrop.classList.remove('is-open');
        backdrop.setAttribute('aria-hidden', 'true');
      }
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (restore) openBtn.focus();
    }

    openBtn.addEventListener('click', function () {
      if (drawer.classList.contains('is-open')) close(true);
      else open();
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { close(true); });
    if (backdrop) backdrop.addEventListener('click', function () { close(true); });
    qsa('a', drawer).forEach(function (a) {
      a.addEventListener('click', function () { close(false); });
    });

    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
        return;
      }
      if (e.key === 'Tab') {
        var focusables = qsa('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', drawer);
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ========================================================================
     (d) Scroll Reveal (IntersectionObserver)
     ======================================================================== */
  function initReveal() {
    var nodes = qsa('.reveal');
    if (!nodes.length) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver !== 'function') {
      nodes.forEach(function (n) { n.classList.add('is-visible'); });
      return;
    }

    var obs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
    );
    nodes.forEach(function (n) { obs.observe(n); });
  }

  /* ========================================================================
     (e) FAQ Accordion
     ======================================================================== */
  function initFaq() {
    var list = byId('faqList');
    if (!list) return;
    var items = qsa('.faq-item', list);

    items.forEach(function (item) {
      var trigger = item.querySelector('.faq-trigger');
      var panelId = trigger && trigger.getAttribute('aria-controls');
      var panel = panelId ? byId(panelId) : item.querySelector('.faq-panel');
      if (!trigger || !panel) return;

      trigger.addEventListener('click', function () {
        var wasOpen = trigger.getAttribute('aria-expanded') === 'true';

        items.forEach(function (other) {
          var ot = other.querySelector('.faq-trigger');
          var opId = ot && ot.getAttribute('aria-controls');
          var op = opId ? byId(opId) : other.querySelector('.faq-panel');
          if (ot && op) {
            ot.setAttribute('aria-expanded', 'false');
            op.hidden = true;
          }
        });

        if (!wasOpen) {
          trigger.setAttribute('aria-expanded', 'true');
          panel.hidden = false;
        }
      });
    });
  }

  /* ========================================================================
     (f) Contextual WhatsApp Links & Tracking ([data-wa], [data-track])
     ======================================================================== */
  function initWhatsAppAndTracking() {
    qsa('[data-wa]').forEach(function (el) {
      var msg = el.getAttribute('data-wa');
      if (msg) {
        el.setAttribute('href', buildWhatsAppUrl(msg));
      }
    });

    document.addEventListener('click', function (e) {
      var target = e.target.closest('[data-track]');
      if (!target) return;
      track('contato_clique', {
        canal: target.getAttribute('data-track'),
        rotulo: (target.textContent || '').trim().slice(0, 60)
      });
    });
  }

  /* ========================================================================
     (g) Pre-select service via ?servico=<slug>
     ======================================================================== */
  function initServiceQueryParam() {
    var select = document.querySelector('#contactForm select[name="servico"]');
    if (!select) return;
    try {
      var params = new URLSearchParams(global.location.search);
      var slug = params.get('servico');
      if (!slug) return;
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value === slug) {
          select.selectedIndex = i;
          break;
        }
      }
    } catch (e) {}
  }

  /* ========================================================================
     (h) Real Contact Form (#contactForm)
     ======================================================================== */
  function initContactForm() {
    var form = byId('contactForm');
    if (!form) return;

    var nameEl = form.querySelector('[name="nome"]');
    var companyEl = form.querySelector('[name="empresa"]');
    var roleEl = form.querySelector('[name="cargo"]');
    var emailEl = form.querySelector('[name="email"]');
    var phoneEl = form.querySelector('[name="telefone"]');
    var serviceEl = form.querySelector('[name="servico"]');
    var revenueEl = form.querySelector('[name="faturamento"]');
    var msgEl = form.querySelector('[name="mensagem"]');
    var lgpdEl = form.querySelector('[name="lgpd"]');
    var hpEl = form.querySelector('[name="website"]');
    var submitBtn = byId('contactSubmit');
    var feedback = byId('formFeedback');
    var waBtn = byId('contactWaBtn');

    function setFieldError(el, msg) {
      if (!el) return;
      var errId = el.getAttribute('aria-describedby');
      var errEl = errId ? byId(errId) : null;
      if (msg) {
        el.setAttribute('aria-invalid', 'true');
        if (errEl) errEl.textContent = msg;
      } else {
        el.removeAttribute('aria-invalid');
        if (errEl) errEl.textContent = '';
      }
    }

    function clearErrors() {
      [nameEl, companyEl, emailEl, phoneEl, serviceEl, lgpdEl].forEach(function (el) {
        setFieldError(el, '');
      });
    }

    function getSelectedServiceLabel() {
      if (!serviceEl || serviceEl.selectedIndex < 0) return '';
      return serviceEl.options[serviceEl.selectedIndex].text || serviceEl.value;
    }

    function buildSummaryText() {
      var lines = ['Olá, Fernando. Gostaria de conversar sobre a minha empresa com a Bartuccio Consultoria.'];
      if (nameEl && nameEl.value.trim()) lines.push('Nome: ' + nameEl.value.trim());
      if (companyEl && companyEl.value.trim()) lines.push('Empresa: ' + companyEl.value.trim());
      if (roleEl && roleEl.value.trim()) lines.push('Cargo: ' + roleEl.value.trim());
      if (emailEl && emailEl.value.trim()) lines.push('E-mail: ' + emailEl.value.trim());
      if (phoneEl && phoneEl.value.trim()) lines.push('Telefone/WhatsApp: ' + phoneEl.value.trim());
      if (serviceEl && serviceEl.value) lines.push('Serviço de interesse: ' + getSelectedServiceLabel());
      if (revenueEl && revenueEl.value) lines.push('Faturamento aproximado: ' + revenueEl.value);
      if (msgEl && msgEl.value.trim()) lines.push('Contexto: ' + msgEl.value.trim());
      return lines.join('\n');
    }

    function buildMailtoHref() {
      var subject = 'Contato pelo site — ' + (companyEl && companyEl.value.trim() ? companyEl.value.trim() : 'Bartuccio Consultoria');
      return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(buildSummaryText());
    }

    function syncWaButton() {
      if (waBtn) {
        waBtn.setAttribute('href', buildWhatsAppUrl(buildSummaryText()));
      }
    }

    [nameEl, companyEl, roleEl, emailEl, phoneEl, serviceEl, revenueEl, msgEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', function () {
        setFieldError(el, '');
        syncWaButton();
      });
      el.addEventListener('change', function () {
        setFieldError(el, '');
        syncWaButton();
      });
    });

    if (lgpdEl) {
      lgpdEl.addEventListener('change', function () {
        setFieldError(lgpdEl, '');
      });
    }

    function showFeedback(kind, html) {
      if (!feedback) return;
      feedback.className = 'form-feedback form-feedback--' + kind;
      feedback.innerHTML = html;
      feedback.classList.remove('hidden');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearErrors();
      if (feedback) feedback.classList.add('hidden');

      // Honeypot check: silently ignore bots
      if (hpEl && hpEl.value.trim() !== '') {
        return;
      }

      var firstInvalid = null;

      var nome = nameEl ? nameEl.value.trim() : '';
      var empresa = companyEl ? companyEl.value.trim() : '';
      var cargo = roleEl ? roleEl.value.trim() : '';
      var email = emailEl ? emailEl.value.trim() : '';
      var telefone = phoneEl ? phoneEl.value.trim() : '';
      var servico = serviceEl ? serviceEl.value : '';
      var faturamento = revenueEl ? revenueEl.value : '';
      var mensagem = msgEl ? msgEl.value.trim() : '';
      var lgpd = lgpdEl ? lgpdEl.checked : false;

      if (nome.length < 2) {
        setFieldError(nameEl, 'Informe seu nome completo.');
        firstInvalid = firstInvalid || nameEl;
      }
      if (empresa.length < 2) {
        setFieldError(companyEl, 'Informe o nome da sua empresa.');
        firstInvalid = firstInvalid || companyEl;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(emailEl, 'Informe um endereço de e-mail válido.');
        firstInvalid = firstInvalid || emailEl;
      }
      if (telefone.replace(/\D/g, '').length < 10) {
        setFieldError(phoneEl, 'Informe um telefone ou WhatsApp com DDD (mínimo 10 dígitos).');
        firstInvalid = firstInvalid || phoneEl;
      }
      if (!servico) {
        setFieldError(serviceEl, 'Selecione o serviço de interesse.');
        firstInvalid = firstInvalid || serviceEl;
      }
      if (!lgpd) {
        setFieldError(lgpdEl, 'É necessário concordar com a Política de Privacidade para prosseguir.');
        firstInvalid = firstInvalid || lgpdEl;
      }

      if (firstInvalid) {
        showFeedback('err', 'Revise os campos destacados antes de enviar sua mensagem.');
        firstInvalid.focus();
        return;
      }

      var waHref = buildWhatsAppUrl(buildSummaryText());
      var mailHref = buildMailtoHref();
      var endpoint = (CFG.formEndpoint || '').trim();

      if (!endpoint) {
        showFeedback(
          'warn',
          '<strong>Envio online ainda não ativado neste endereço.</strong> Para falar diretamente com a Bartuccio Consultoria agora, envie sua mensagem pronta pelo WhatsApp ou por e-mail:' +
            '<div class="feedback-actions">' +
              '<a class="btn btn--wa btn--sm" href="' + escapeHtml(waHref) + '" target="_blank" rel="noopener noreferrer" data-track="whatsapp_fallback">Enviar pelo WhatsApp</a>' +
              '<a class="btn btn--secondary btn--sm" href="' + escapeHtml(mailHref) + '" data-track="email_fallback">Abrir no e-mail</a>' +
            '</div>'
        );
        return;
      }

      var payload = {
        nome: nome,
        empresa: empresa,
        cargo: cargo,
        email: email,
        telefone: telefone,
        servico: getSelectedServiceLabel(),
        servicoSlug: servico,
        faturamento: faturamento,
        mensagem: mensagem,
        origem: global.location.href
      };

      var originalLabel = submitBtn ? submitBtn.textContent : 'Enviar mensagem';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando…';
      }

      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          track('formulario_enviado', { servico: servico });
          showFeedback(
            'ok',
            '<strong>Mensagem enviada com sucesso.</strong> Obrigado pelo contato. Retornaremos para <strong>' +
              escapeHtml(email) +
              '</strong> em até 1 dia útil.'
          );
          form.reset();
          syncWaButton();
        })
        .catch(function () {
          showFeedback(
            'err',
            '<strong>Não foi possível concluir o envio agora.</strong> Seus dados continuam preenchidos acima. Você pode tentar novamente ou enviar diretamente pelos canais abaixo:' +
              '<div class="feedback-actions">' +
                '<a class="btn btn--wa btn--sm" href="' + escapeHtml(waHref) + '" target="_blank" rel="noopener noreferrer" data-track="whatsapp_erro">Enviar pelo WhatsApp</a>' +
                '<a class="btn btn--secondary btn--sm" href="' + escapeHtml(mailHref) + '" data-track="email_erro">Enviar por e-mail</a>' +
              '</div>'
          );
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel;
          }
        });
    });

    syncWaButton();
  }

  function bootstrap() {
    initThemeToggle();
    initHeader();
    initMobileDrawer();
    initReveal();
    initFaq();
    initWhatsAppAndTracking();
    initServiceQueryParam();
    initContactForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

  global.BartuccioSite = {
    track: track,
    buildWhatsAppUrl: buildWhatsAppUrl
  };
})(window);
