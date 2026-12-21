(() => {
  const WP_ENDPOINT = 'https://wp.sphonix.com/wp-json/sphonix/v1/enquiry';
  const WA_NUMBER = '923448585782';

  const SERVICES = [
    ['Growth diagnostic', 'growth-diagnostic'],
    ['Performance marketing', 'performance-marketing'],
    ['Google Ads', 'google-ads'],
    ['Paid social', 'paid-social'],
    ['SEO', 'seo'],
    ['Content & creative', 'content-creative'],
    ['Web & ecommerce development', 'web-development'],
    ['Conversion & landing pages', 'conversion-optimization'],
    ['AI & automation', 'ai-automation'],
    ['Lead generation', 'lead-generation'],
    ['Ecommerce growth', 'ecommerce-growth'],
    ['Something else', 'other'],
  ];

  let dialog = null;
  let lastTrigger = null;

  function emitAnalytics(eventName, params = {}) {
    window.dispatchEvent(new CustomEvent('sx:analytics', { detail: { eventName, params } }));
  }

  function buildDialog() {
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.className = 'sx-modal';
    dialog.id = 'sx-project-modal';
    dialog.setAttribute('aria-labelledby', 'sx-modal-title');
    dialog.setAttribute('aria-describedby', 'sx-modal-desc');

    const optionsHtml = SERVICES.map(
      ([label, slug]) => `<option value="${label}" data-slug="${slug}">${label}</option>`
    ).join('');

    dialog.innerHTML = `
      <div class="sx-modal-card">
        <div class="sx-modal-head">
          <div>
            <p class="sx-modal-eyebrow">Sphonix / Project Brief</p>
            <h2 id="sx-modal-title">Start your project</h2>
          </div>
          <button type="button" class="sx-modal-close" aria-label="Close project form">&times;</button>
        </div>
        <p id="sx-modal-desc" class="sx-modal-desc">Tell us about your business and what you want to grow. Your brief goes straight to our team.</p>
        <form class="sx-modal-form" novalidate>
          <div class="sx-modal-row">
            <label>
              Full name <span class="sx-req" aria-hidden="true">*</span>
              <input type="text" name="name" autocomplete="name" required maxlength="80" placeholder="Your name">
            </label>
            <label>
              Work email <span class="sx-req" aria-hidden="true">*</span>
              <input type="email" name="email" autocomplete="email" required maxlength="120" placeholder="you@company.com">
            </label>
          </div>
          <div class="sx-modal-row">
            <label>
              Phone / WhatsApp
              <input type="tel" name="phone" autocomplete="tel" maxlength="40" placeholder="+92 300 0000000">
            </label>
            <label>
              What do you need help with?
              <select name="service">${optionsHtml}</select>
            </label>
          </div>
          <label>
            Project brief &amp; goal <span class="sx-req" aria-hidden="true">*</span>
            <textarea name="brief" rows="4" required maxlength="1200" placeholder="Share your website, current challenge, and target outcome."></textarea>
          </label>
          <div class="sx-modal-hp" aria-hidden="true">
            <label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
          </div>
          <div class="sx-modal-actions">
            <button type="submit" class="sx-modal-submit">Send project brief <span aria-hidden="true">↗</span></button>
            <button type="button" class="sx-modal-cancel">Cancel</button>
          </div>
          <output class="sx-modal-status" role="status" aria-live="polite"></output>
        </form>
      </div>
    `;

    document.body.appendChild(dialog);

    const closeBtn = dialog.querySelector('.sx-modal-close');
    const cancelBtn = dialog.querySelector('.sx-modal-cancel');
    const form = dialog.querySelector('.sx-modal-form');
    const submitBtn = dialog.querySelector('.sx-modal-submit');
    const statusEl = dialog.querySelector('.sx-modal-status');

    const closeModal = () => {
      if (dialog.open) dialog.close();
    };

    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeModal();
    });

    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('sx-modal-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    });

    form.addEventListener('input', () => {
      statusEl.textContent = '';
      statusEl.className = 'sx-modal-status';
      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameInput = form.elements.name;
      const emailInput = form.elements.email;
      const briefInput = form.elements.brief;

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const phone = form.elements.phone.value.trim();
      const service = form.elements.service.value;
      const brief = briefInput.value.trim();
      const website = form.elements.website.value;

      if (!name) {
        nameInput.setAttribute('aria-invalid', 'true');
        statusEl.className = 'sx-modal-status is-error';
        statusEl.textContent = 'Please enter your name.';
        nameInput.focus();
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailInput.setAttribute('aria-invalid', 'true');
        statusEl.className = 'sx-modal-status is-error';
        statusEl.textContent = 'Please enter a valid email address.';
        emailInput.focus();
        return;
      }
      if (!brief) {
        briefInput.setAttribute('aria-invalid', 'true');
        statusEl.className = 'sx-modal-status is-error';
        statusEl.textContent = 'Please share a short project brief or goal.';
        briefInput.focus();
        return;
      }

      const payload = {
        name,
        email,
        phone,
        service,
        brief,
        website,
        page_url: location.href,
      };

      submitBtn.disabled = true;
      submitBtn.dataset.orig = submitBtn.innerHTML;
      submitBtn.textContent = 'Sending...';
      statusEl.className = 'sx-modal-status';
      statusEl.textContent = 'Submitting your project brief...';

      try {
        const res = await fetch(WP_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) {
          throw new Error(data.message || `Server responded with ${res.status}`);
        }
        const successMsg = data.message || 'Thank you! Your project brief has been received. We will reply shortly.';
        statusEl.className = 'sx-modal-status is-success';
        statusEl.textContent = successMsg;
        emitAnalytics('enquiry_submitted', { service, source: 'project_modal' });
        form.reset();
        setTimeout(() => {
          closeModal();
          showThankYouToast(successMsg);
        }, 900);
      } catch {
        const waText = encodeURIComponent(
          `Hi Sphonix, I'm ${name} (${email}${phone ? ', ' + phone : ''}). Service: ${service}. Brief: ${brief}`
        );
        statusEl.className = 'sx-modal-status is-error';
        statusEl.innerHTML = `Could not reach the WordPress form endpoint right now. You can send this directly on <a href="https://wa.me/${WA_NUMBER}?text=${waText}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>.`;
        emitAnalytics('enquiry_fallback', { service, source: 'project_modal' });
      } finally {
        submitBtn.disabled = false;
        if (submitBtn.dataset.orig) submitBtn.innerHTML = submitBtn.dataset.orig;
      }
    });

    return dialog;
  }

  function showThankYouToast(message) {
    let toast = document.getElementById('sx-thankyou-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'sx-thankyou-toast';
      toast.className = 'sx-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span class="sx-toast-icon" aria-hidden="true">✓</span><span class="sx-toast-text"></span><button type="button" class="sx-toast-close" aria-label="Dismiss notification">&times;</button>`;
    toast.querySelector('.sx-toast-text').textContent = message;
    toast.hidden = false;
    toast.classList.add('is-visible');
    const dismiss = () => {
      toast.classList.remove('is-visible');
      setTimeout(() => { toast.hidden = true; }, 250);
    };
    toast.querySelector('.sx-toast-close').onclick = dismiss;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(dismiss, 6500);
  }

  function preselectService(dlg) {
    const m = location.pathname.match(/^\/services\/([^/]+)\//);
    if (!m) return;
    const select = dlg.querySelector('select[name="service"]');
    const opt = [...select.options].find((o) => o.dataset.slug === m[1]);
    if (opt) select.value = opt.value;
  }

  function openModal(trigger) {
    lastTrigger = trigger;
    const dlg = buildDialog();
    preselectService(dlg);
    const statusEl = dlg.querySelector('.sx-modal-status');
    statusEl.textContent = '';
    statusEl.className = 'sx-modal-status';
    document.documentElement.classList.add('sx-modal-open');
    dlg.showModal();
    emitAnalytics('project_modal_open', { path: location.pathname });
    const firstInput = dlg.querySelector('input[name="name"]');
    if (firstInput) firstInput.focus();
  }

  document.addEventListener(
    'click',
    (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const trigger = e.target.closest('a.sx-cinema-cta, a.sx6-primary, a.brief, [data-open-project-modal]');
      if (!trigger) return;
      if (location.pathname.startsWith('/contact/') && trigger.classList.contains('sx-cinema-cta')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      openModal(trigger);
    },
    true
  );
})();
