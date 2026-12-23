/* =========================================
   Sabir Hussain — Portfolio Interactivity
   Connected to Node.js / Vercel Serverless APIs
   with graceful static fallback
   ========================================= */

(function () {
  'use strict';

  const FALLBACK_PROJECT_DATA = {
    sellza: {
      kicker: 'Mobit Solution • E-commerce',
      title: 'Sellza & E-commerce Stores',
      summary:
        'Manual QA across Sellza and e-commerce storefronts focused on conversion-critical shopping flows, promotional logic, and multi-device responsiveness.',
      highlights: [
        'Tested exit-intent popup triggers, display timing, and dismissal behavior.',
        'Verified discount rules, coupon applications, and cart pricing calculations.',
        'Executed end-to-end cart and checkout flow testing across positive and negative paths.',
        'Validated mobile responsiveness and UI alignment across screen sizes.',
        'Collaborated directly with developers to re-test and verify bug fixes.'
      ],
      tags: ['E-commerce', 'Functional Testing', 'UI & Usability', 'Mobile Responsiveness', 'Re-testing', 'Regression']
    },
    lms: {
      kicker: 'Innovabe Solution • Web, API & Mobile',
      title: 'LMS & School Management System',
      summary:
        'Comprehensive manual and API testing of an educational Learning Management and School Management System aligned with functional requirements.',
      highlights: [
        'Validated core functional workflows across student, teacher, and admin modules.',
        'Executed form validation testing including boundary and invalid input scenarios.',
        'Performed REST API testing using Postman to check status codes and responses.',
        'Tested mobile behavior including iOS views and responsive interactions.',
        'Wrote structured test cases, logged defects, and ran regression suites.'
      ],
      tags: ['LMS', 'Functional QA', 'Form Validation', 'API Testing (Postman)', 'Mobile (iOS)', 'Regression']
    },
    hostastic: {
      kicker: 'Webevis • Web Platform',
      title: 'Hostastic — Web Platform',
      summary:
        'Active development QA for a web platform, ensuring UI quality, reliable form handling, and build stability before releases.',
      highlights: [
        'Executed UI, functional, and form validation testing during active sprints.',
        'Smoke-tested new builds prior to deeper regression and feature verification.',
        'Logged clear functional, UI, and usability defects with screenshots and reproduction steps.',
        'Verified developer fixes through targeted re-testing and regression checks.'
      ],
      tags: ['Web Platform', 'Smoke Testing', 'UI Testing', 'Form Validation', 'Defect Reporting', 'Re-testing']
    },
    willunite: {
      kicker: 'Webevis • iOS Application',
      title: 'Will Unite — iOS Application',
      summary:
        'Focused manual QA on an iOS mobile application covering user journeys, interface consistency, and input validation.',
      highlights: [
        'Tested end-to-end user workflows and navigation on iOS.',
        'Verified UI behavior, screen transitions, and touch responsiveness.',
        'Validated input fields for edge cases, formatting, and error messaging.',
        'Logged detailed defects and performed regression testing after every fix cycle.'
      ],
      tags: ['iOS Testing', 'Mobile QA', 'User Workflows', 'Input Validation', 'Bug Reporting', 'Regression']
    }
  };

  let projectDataMap = { ...FALLBACK_PROJECT_DATA };

  /* Theme Toggle */
  const html = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try {
        localStorage.setItem('sabir-theme', next);
      } catch (e) {}
    });
  }

  /* Mobile Menu */
  const menuBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  function closeDrawer() {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute('aria-expanded', 'false');
    drawer.hidden = true;
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!isOpen));
      drawer.hidden = isOpen;
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  /* Generic Tab Helper */
  function setupTabs(tabSelector, panelPrefix, dataAttr) {
    const tabs = document.querySelectorAll(tabSelector);
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute(dataAttr);
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll(`[id^="${panelPrefix}"]`).forEach((panel) => {
          const match = panel.id === `${panelPrefix}${target}`;
          panel.hidden = !match;
          panel.classList.toggle('active', match);
        });
      });
    });
  }

  setupTabs('.qa-tab', 'hero-panel-', 'data-hero-tab');
  setupTabs('.artifact-tab', 'artifact-panel-', 'data-artifact-tab');

  /* Skills Filter */
  const skillBtns = document.querySelectorAll('[data-skill-filter]');
  const skillCards = document.querySelectorAll('[data-skill-category]');

  skillBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-skill-filter');
      skillBtns.forEach((b) => b.classList.toggle('active', b === btn));
      skillCards.forEach((card) => {
        const cat = card.getAttribute('data-skill-category');
        card.hidden = filter !== 'all' && cat !== filter;
      });
    });
  });

  /* Projects Filter */
  const projectBtns = document.querySelectorAll('[data-project-filter]');
  const projectCards = document.querySelectorAll('[data-project-tags]');

  function applyProjectFilter(filter) {
    projectBtns.forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-project-filter') === filter)
    );
    projectCards.forEach((card) => {
      const tags = (card.getAttribute('data-project-tags') || '').split(/\s+/);
      card.hidden = filter !== 'all' && !tags.includes(filter);
    });
  }

  projectBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyProjectFilter(btn.getAttribute('data-project-filter'));
    });
  });

  /* Footer specialty quick-filter links */
  document.querySelectorAll('[data-jump-filter]').forEach((link) => {
    link.addEventListener('click', () => {
      const filter = link.getAttribute('data-jump-filter');
      if (filter) applyProjectFilter(filter);
    });
  });

  /* Hydrate projects from Backend API (/api/projects) when available */
  async function loadProjectsFromApi() {
    if (window.location.protocol === 'file:') return;
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) return;
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.projects)) return;
      const nextMap = {};
      data.projects.forEach((proj) => {
        nextMap[proj.id] = {
          kicker: proj.kicker,
          title: proj.title,
          summary: proj.summary,
          highlights: proj.highlights,
          tags: proj.tags
        };
      });
      projectDataMap = { ...FALLBACK_PROJECT_DATA, ...nextMap };
    } catch (err) {
      // Silently stay on embedded fallback data
    }
  }

  /* Live Backend Health Pill in Footer */
  async function checkApiHealth() {
    const pill = document.getElementById('api-status');
    const text = document.getElementById('api-status-text');
    if (!pill || !text) return;

    if (window.location.protocol === 'file:') {
      pill.classList.add('is-static');
      text.textContent = 'Static Preview Mode';
      return;
    }

    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error('Health check failed');
      const data = await res.json();
      if (data && data.ok) {
        pill.classList.add('is-online');
        text.textContent = 'Backend API Online';
      } else {
        throw new Error('Unexpected payload');
      }
    } catch (err) {
      pill.classList.add('is-static');
      text.textContent = 'API Offline (Fallback)';
    }
  }

  loadProjectsFromApi();
  checkApiHealth();

  /* Project Modal */
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalKicker = document.getElementById('modal-kicker');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalTags = document.getElementById('modal-tags');
  let lastTrigger = null;

  function openModal(key, trigger) {
    const data = projectDataMap[key];
    if (!data || !modal) return;
    lastTrigger = trigger || null;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;

    modalHighlights.innerHTML = '';
    data.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = '';
    data.tags.forEach((tag) => {
      const span = document.createElement('span');
      span.className = 'tag tag-accent';
      span.textContent = tag;
      modalTags.appendChild(span);
    });

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('[data-project-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.getAttribute('data-project-modal'), btn);
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeDrawer();
    }
  });

  /* Toast & Copy to Clipboard */
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-label') || 'Copied!';
      try {
        await navigator.clipboard.writeText(text);
        showToast(label);
      } catch (err) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(label);
      }
    });
  });

  /* Print Buttons */
  ['print-btn', 'footer-print-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => window.print());
  });

  /* Contact Form -> Backend API (POST /api/contact) with mailto fallback */
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');
  const submitText = document.getElementById('contact-submit-text');
  const feedback = document.getElementById('form-feedback');
  const mailtoFallbackBtn = document.getElementById('mailto-fallback');

  function clearFieldErrors() {
    ['name', 'email', 'subject', 'message'].forEach((field) => {
      const errEl = document.getElementById(`err-${field}`);
      const inputEl = document.getElementById(`sender-${field}`);
      if (errEl) {
        errEl.textContent = '';
        errEl.hidden = true;
      }
      if (inputEl) inputEl.removeAttribute('aria-invalid');
    });
  }

  function showFieldErrors(errors) {
    Object.entries(errors || {}).forEach(([field, msg]) => {
      const errEl = document.getElementById(`err-${field}`);
      const inputEl = document.getElementById(`sender-${field}`);
      if (errEl) {
        errEl.textContent = msg;
        errEl.hidden = false;
      }
      if (inputEl) inputEl.setAttribute('aria-invalid', 'true');
    });
  }

  function showFeedback(type, msg) {
    if (!feedback) return;
    feedback.className = `form-alert ${type}`;
    feedback.textContent = msg;
    feedback.hidden = false;
  }

  function openMailtoFallback() {
    const name = (document.getElementById('sender-name').value || '').trim();
    const email = (document.getElementById('sender-email').value || '').trim();
    const subject =
      (document.getElementById('sender-subject').value || '').trim() ||
      'Junior SQA Engineer Inquiry';
    const message = (document.getElementById('sender-message').value || '').trim();
    const body = `Hi Sabir,\n\n${message || '(Write your message here)'}\n\nBest regards,\n${name || 'Hiring Manager'}${email ? `\n(${email})` : ''}`;
    window.location.href = `mailto:msabir5245@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast('Opening your email app...');
  }

  if (mailtoFallbackBtn) {
    mailtoFallbackBtn.addEventListener('click', openMailtoFallback);
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFieldErrors();
      if (feedback) feedback.hidden = true;

      const payload = {
        name: document.getElementById('sender-name').value.trim(),
        email: document.getElementById('sender-email').value.trim(),
        subject: document.getElementById('sender-subject').value.trim(),
        message: document.getElementById('sender-message').value.trim(),
        website: document.getElementById('sender-website').value.trim()
      };

      if (window.location.protocol === 'file:') {
        showFeedback(
          'error',
          'Static preview mode: run "npm start" or deploy on Vercel to use the live backend API. Opening email app instead...'
        );
        openMailtoFallback();
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = 'Sending...';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));

        if (res.ok && data.ok) {
          form.reset();
          showFeedback('success', data.message || 'Thank you! Your message has been sent.');
          showToast('Message sent successfully!');
          return;
        }

        if (res.status === 422 && data.errors) {
          showFieldErrors(data.errors);
        }

        showFeedback(
          'error',
          data.error || 'Could not send your message. You can also click "Or open in email app".'
        );
      } catch (err) {
        showFeedback(
          'error',
          'Could not reach the backend server. Please email msabir5245@gmail.com or click "Or open in email app".'
        );
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = 'Send Message';
      }
    });
  }

  /* Scroll Reveal */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* Active Nav Link Spy */
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('main section[id]');

  function updateActiveNav() {
    let current = 'top';
    const scrollPos = window.scrollY + 130;
    sections.forEach((sec) => {
      if (scrollPos >= sec.offsetTop) {
        current = sec.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* Dynamic Footer Year */
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
