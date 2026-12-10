/* Vertum Tech — Interactive UI Scripts */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initPlatformFilter();
  initScrollReveal();
  initLightbox();
  initCopyButtons();
  initTocScrollspy();
  initContactFormPrefill();
});

function initMobileNav() {
  const toggle = document.querySelector('.mobile-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function initPlatformFilter() {
  const pills = document.querySelectorAll('.filter-pill');
  const cards = document.querySelectorAll('.app-card[data-platforms]');
  const countEl = document.querySelector('[data-app-count]');
  if (!pills.length || !cards.length) return;

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const target = pill.dataset.filter;
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');

      let visibleCount = 0;
      cards.forEach((card) => {
        const platforms = (card.dataset.platforms || '').split(',');
        const match = target === 'all' || platforms.includes(target);
        card.classList.toggle('hidden', !match);
        if (match) visibleCount += 1;
      });

      if (countEl) {
        countEl.textContent = `${visibleCount} ${visibleCount === 1 ? 'application' : 'applications'}`;
      }
    });
  });
}

function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  elements.forEach((el) => observer.observe(el));
}

function initLightbox() {
  const cards = Array.from(document.querySelectorAll('.screenshot-card'));
  const modal = document.getElementById('lightbox');
  if (!cards.length || !modal) return;

  const imgEl = modal.querySelector('.lightbox-img');
  const captionEl = modal.querySelector('.lightbox-caption');
  const closeBtn = modal.querySelector('[data-lb-close]');
  const prevBtn = modal.querySelector('[data-lb-prev]');
  const nextBtn = modal.querySelector('[data-lb-next]');

  let currentIndex = 0;

  const show = (index) => {
    currentIndex = (index + cards.length) % cards.length;
    const card = cards[currentIndex];
    const thumb = card.querySelector('img');
    const title = card.querySelector('.screenshot-caption strong')?.textContent || '';
    const desc = card.querySelector('.screenshot-caption span')?.textContent || '';

    imgEl.src = thumb.src;
    imgEl.alt = thumb.alt;
    captionEl.innerHTML = `<strong>${title}</strong>${desc ? ` — ${desc}` : ''}`;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const close = () => {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  cards.forEach((card, idx) => {
    card.addEventListener('click', () => show(idx));
  });

  closeBtn?.addEventListener('click', close);
  prevBtn?.addEventListener('click', () => show(currentIndex - 1));
  nextBtn?.addEventListener('click', () => show(currentIndex + 1));

  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });

  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(currentIndex - 1);
    if (e.key === 'ArrowRight') show(currentIndex + 1);
  });
}

function initCopyButtons() {
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.closest('.code-block')?.querySelector('pre')?.innerText || '';
      if (!code) return;

      try {
        await navigator.clipboard.writeText(code);
        const orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1800);
      } catch {
        btn.textContent = 'Copy manually';
      }
    });
  });
}

function initTocScrollspy() {
  const tocLinks = Array.from(document.querySelectorAll('.manual-toc a[href^="#"]'));
  if (!tocLinks.length) return;

  const sections = tocLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    const scrollPos = window.scrollY + 140;
    let activeId = sections[0]?.id;

    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    });

    tocLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${activeId}`);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initContactFormPrefill() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const appSelect = form.querySelector('#inquiryApp');
  const statusEl = document.getElementById('formStatus');
  const params = new URLSearchParams(window.location.search);

  const preselectedApp = params.get('app');
  if (preselectedApp && appSelect) {
    Array.from(appSelect.options).forEach((opt) => {
      if (opt.value.toLowerCase() === preselectedApp.toLowerCase()) {
        appSelect.value = opt.value;
      }
    });
  }

  if (params.get('sent') === '1' && statusEl) {
    statusEl.className = 'form-status success';
    statusEl.textContent = 'Thank you! Your message has been sent to vertumtech@gmail.com. We will reply shortly.';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.querySelector('#contactName').value.trim();
    const email = form.querySelector('#contactEmail').value.trim();
    const platform = form.querySelector('#contactPlatform')?.value || 'General';
    const product = appSelect ? appSelect.value : 'General Inquiry';
    const message = form.querySelector('#contactMessage').value.trim();
    const honey = form.querySelector('input[name="_honey"]')?.value || '';
    const submitBtn = form.querySelector('button[type="submit"]');

    if (!name || !email || !message) {
      if (statusEl) {
        statusEl.className = 'form-status error';
        statusEl.textContent = 'Please complete your name, email address, and message.';
      }
      return;
    }

    // If opened locally via file://, fall back to user's email client
    if (window.location.protocol === 'file:') {
      const subject = encodeURIComponent(`[Vertum Tech] Inquiry: ${product} (${platform})`);
      const body = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\nPlatform: ${platform}\nPlugin / Topic: ${product}\n\nMessage:\n${message}`
      );
      window.location.href = `mailto:vertumtech@gmail.com?subject=${subject}&body=${body}`;
      if (statusEl) {
        statusEl.className = 'form-status success';
        statusEl.textContent = 'Opened your email app addressed to vertumtech@gmail.com. On the live site, this form submits directly.';
      }
      return;
    }

    const originalBtnText = submitBtn ? submitBtn.textContent : 'Send Message';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
    if (statusEl) {
      statusEl.className = 'form-status info';
      statusEl.textContent = 'Sending your message...';
    }

    try {
      const response = await fetch(form.getAttribute('action') || '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, platform, product, message, _honey: honey }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'Unable to send message right now.');
      }

      form.reset();
      if (statusEl) {
        statusEl.className = 'form-status success';
        statusEl.textContent = 'Thank you. Your message has been sent to vertumtech@gmail.com.';
      }
    } catch (err) {
      if (statusEl) {
        statusEl.className = 'form-status error';
        statusEl.textContent = `${err.message} You can also email vertumtech@gmail.com directly.`;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}
