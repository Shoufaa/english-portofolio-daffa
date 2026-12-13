/**
 * Shared Tailwind config & workspace controller for all 4 portfolio pages.
 */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'canvas': '#0E0E0F',
        'surface': '#141416',
        'on-surface': '#F4F4F5',
        'surface-container': '#1C1B1C',
        'on-surface-container': '#F4F4F5',
        'surface-container-high': '#242427',
        'on-surface-variant': '#8E8E93',
        'primary': '#F5A623',
        'on-primary': '#291800',
        'primary-container': '#291800',
        'on-primary-container': '#FFB955',
        'outline': '#2C2C30',
        'outline-strong': '#6C6C75',
        'outline-variant': '#1D1D20',
        'pill-blue': '#2563EB',
        'on-pill-blue': '#FFFFFF',
        'pill-red': '#DC2626',
        'on-pill-red': '#FFFFFF',
        'pill-white': '#F4F4F5',
        'on-pill-white': '#0E0E0F',
      },
      borderRadius: {
        'sm': '6px',
        'DEFAULT': '8px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section-gap': '96px',
        'page-margin': '32px',
      },
      fontFamily: {
        'display': ['"Playfair Display"', 'Georgia', 'serif'],
        'headline': ['"Space Grotesk"', 'sans-serif'],
        'title': ['"Space Grotesk"', 'sans-serif'],
        'body': ['"Space Grotesk"', 'sans-serif'],
        'mono': ['"Fira Code"', 'monospace'],
        'label': ['"Space Grotesk"', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['112px', { lineHeight: '100px', letterSpacing: '-4px', fontWeight: '700' }],
        'display-xl-mobile': ['32px', { lineHeight: '36px', letterSpacing: '-1px', fontWeight: '700' }],
        'display-serif': ['64px', { lineHeight: '68px', letterSpacing: '-1px', fontWeight: '600' }],
        'display-serif-mobile': ['30px', { lineHeight: '34px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-lg': ['40px', { lineHeight: '48px', letterSpacing: '-1px', fontWeight: '700' }],
        'headline-lg-mobile': ['28px', { lineHeight: '34px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'headline-md': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['14px', { lineHeight: '22px', letterSpacing: '0px', fontWeight: '400' }],
        'mono-md': ['13px', { lineHeight: '18px', letterSpacing: '0.5px', fontWeight: '500' }],
        'mono-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.8px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.25px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '250ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
};

(function () {
  const LANG_KEY = 'daffa_portfolio_lang';
  const GRID_KEY = 'daffa_portfolio_grid';
  const FOCUS_KEY = 'daffa_portfolio_focus';

  let toastTimer = null;

  /** Display a non-intrusive status toast for workspace actions. */
  function showToast(msg) {
    let el = document.getElementById('workspace-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'workspace-toast';
      el.className = 'workspace-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2000);
  }

  /** Toggle drafting grid lines on the canvas background. */
  function applyGridState(enabled) {
    document.body.classList.toggle('canvas-grid', enabled);
    document.body.classList.toggle('canvas-grid-off', !enabled);
    const btn = document.getElementById('dock-grid-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(enabled));
      btn.classList.toggle('bg-primary', enabled);
      btn.classList.toggle('text-on-primary', enabled);
      btn.classList.toggle('text-on-surface-variant', !enabled);
    }
  }

  /** Toggle focus mode (hides right layers inspector on xl+ screens). */
  function applyFocusState(enabled) {
    document.body.classList.toggle('focus-mode', enabled);
    const btn = document.getElementById('dock-focus-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(enabled));
      btn.classList.toggle('bg-primary', enabled);
      btn.classList.toggle('text-on-primary', enabled);
      btn.classList.toggle('text-on-surface-variant', !enabled);
    }
  }

  /** Update scroll progress readout in the right Layers panel. */
  function initScrollProgress() {
    const pctEl = document.getElementById('scroll-pct');
    const barEl = document.getElementById('scroll-bar');
    if (!pctEl || !barEl) return;

    function updateScroll() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100))) : 0;
      pctEl.textContent = pct + '%';
      barEl.style.width = Math.max(8, pct) + '%';
    }

    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
  }

  /** Initialize workspace dock controls and keyboard shortcuts. */
  function initWorkspaceDock() {
    const savedGrid = localStorage.getItem(GRID_KEY);
    const gridOn = savedGrid === null ? true : savedGrid === 'true';
    applyGridState(gridOn);

    const focusOn = localStorage.getItem(FOCUS_KEY) === 'true';
    applyFocusState(focusOn);

    const gridBtn = document.getElementById('dock-grid-toggle');
    if (gridBtn) {
      gridBtn.addEventListener('click', () => {
        const next = !document.body.classList.contains('canvas-grid');
        localStorage.setItem(GRID_KEY, String(next));
        applyGridState(next);
        showToast(next ? 'Canvas grid: ON' : 'Canvas grid: OFF');
      });
    }

    const focusBtn = document.getElementById('dock-focus-toggle');
    if (focusBtn) {
      focusBtn.addEventListener('click', () => {
        const next = !document.body.classList.contains('focus-mode');
        localStorage.setItem(FOCUS_KEY, String(next));
        applyFocusState(next);
        showToast(next ? 'Focus reading: ON' : 'Inspector visible');
      });
    }

    const topBtn = document.getElementById('dock-top-btn');
    if (topBtn) {
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }
      if (e.key === 'g' || e.key === 'G') {
        if (gridBtn) gridBtn.click();
      } else if (e.key === 'f' || e.key === 'F') {
        if (focusBtn) focusBtn.click();
      }
    });
  }

  /**
   * Bilingual EN/ID controller.
   * Translates any element with [data-i18n] and optional [data-i18n-html],
   * and triggers registered page-specific callbacks.
   */
  const langCallbacks = [];
  let pageDictionary = { en: {}, id: {} };

  function setLanguage(lang) {
    const normalized = lang === 'id' ? 'id' : 'en';
    localStorage.setItem(LANG_KEY, normalized);
    document.documentElement.lang = normalized;

    const langEn = document.getElementById('lang-en');
    const langId = document.getElementById('lang-id');

    if (langEn && langId) {
      const isId = normalized === 'id';
      langId.setAttribute('aria-pressed', String(isId));
      langEn.setAttribute('aria-pressed', String(!isId));

      langId.classList.toggle('bg-primary', isId);
      langId.classList.toggle('text-on-primary', isId);
      langId.classList.toggle('text-on-surface-variant', !isId);

      langEn.classList.toggle('bg-primary', !isId);
      langEn.classList.toggle('text-on-primary', !isId);
      langEn.classList.toggle('text-on-surface-variant', isId);
    }

    const dict = pageDictionary[normalized] || {};
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        if (el.hasAttribute('data-i18n-html')) {
          el.innerHTML = dict[key];
        } else {
          el.textContent = dict[key];
        }
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    langCallbacks.forEach((cb) => cb(normalized));
  }

  function initLanguage(dict, onChange) {
    pageDictionary = dict || { en: {}, id: {} };
    if (typeof onChange === 'function') langCallbacks.push(onChange);

    const langEn = document.getElementById('lang-en');
    const langId = document.getElementById('lang-id');
    if (langEn) langEn.addEventListener('click', () => setLanguage('en'));
    if (langId) langId.addEventListener('click', () => setLanguage('id'));

    setLanguage(localStorage.getItem(LANG_KEY) || 'en');
  }

  /** Modal focus trap helper (R-32). */
  function trapFocus(modal, onClose) {
    const focusable = modal.querySelectorAll(
      'button:not([hidden]), [href]:not([hidden]), input:not([hidden]), select:not([hidden]), textarea:not([hidden]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return () => {};

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    function onKeydown(e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    modal.addEventListener('keydown', onKeydown);
    first.focus();
    return () => modal.removeEventListener('keydown', onKeydown);
  }

  globalThis.PortfolioUI = {
    initScrollProgress,
    initWorkspaceDock,
    initLanguage,
    showToast,
    trapFocus,
    getLanguage: () => localStorage.getItem(LANG_KEY) || 'en',
  };

  document.addEventListener('DOMContentLoaded', () => {
    initScrollProgress();
    initWorkspaceDock();
  });
})();
