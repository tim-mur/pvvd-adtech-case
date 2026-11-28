/**
 * ==============================================================================
 * ADTECH CASE STUDY — ИНТЕРАКТИВНЫЙ JAVASCRIPT (VANILLA JS)
 * ==============================================================================
 * 1. Инициализация при загрузке DOM
 * 2. Непрозрачное выпадающее меню в шапке (Dropdown)
 * 3. Мобильное бургер-меню
 * 4. Двойной капсульный тоггл (Цель / Задачи)
 * 5. Интерактивные стрелки карусели и пагинация шагов
 * 6. Модальное окно по макету (Можете написать мне заказ / Контакты / Написать / Забить)
 * 7. Плашка Cookie (ДС сайта, показ при новой сессии)
 * 8. Аккордеон FAQ
 * 9. Зелёная кнопка скролла "Наверх"
 * 10. Плавное появление блоков при скролле (IntersectionObserver)
 * 11. Автоматическая проверка и подключение медиафайлов
 * ==============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  initDropdown();
  initMobileMenu();
  initCapsuleToggle();
  initCarouselControls();
  initModal();
  initCookieBanner();
  initFaqAccordion();
  initScrollTop();
  initScrollReveal();
  initMediaCheck();
});

/* ==============================================================================
   1. ВЫПАДАЮЩИЙ СПИСОК В ВЕРХНЕМ МЕНЮ (DROPDOWN)
   ==============================================================================
*/
function initDropdown() {
  const dropdown = document.getElementById('navDropdown');
  const toggleBtn = document.getElementById('dropdownToggle');
  const dropdownMenu = document.getElementById('dropdownMenu');

  if (!dropdown || !toggleBtn || !dropdownMenu) return;

  function toggleDropdown(isOpen) {
    const currentState = dropdown.classList.contains('is-open');
    const newState = typeof isOpen === 'boolean' ? isOpen : !currentState;

    if (newState) {
      dropdown.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
    } else {
      dropdown.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  }

  toggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleDropdown();
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target)) {
      toggleDropdown(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dropdown.classList.contains('is-open')) {
      toggleDropdown(false);
    }
  });

  dropdownMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggleDropdown(false);
    });
  });
}

/* ==============================================================================
   2. МОБИЛЬНОЕ МЕНЮ (БУРГЕР)
   ==============================================================================
*/
function initMobileMenu() {
  const burgerBtn = document.getElementById('burgerBtn');
  const headerNav = document.querySelector('.header__nav');

  if (!burgerBtn || !headerNav) return;

  function setMobileMenu(isOpen) {
    headerNav.classList.toggle('is-mobile-open', isOpen);
    burgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  burgerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = !headerNav.classList.contains('is-mobile-open');
    setMobileMenu(isOpen);
  });

  headerNav.querySelectorAll('.header__menu-link:not(.header__dropdown-toggle), .header__dropdown-item').forEach(link => {
    link.addEventListener('click', () => {
      setMobileMenu(false);
    });
  });

  document.addEventListener('click', (e) => {
    if (headerNav.classList.contains('is-mobile-open') && !headerNav.contains(e.target) && !burgerBtn.contains(e.target)) {
      setMobileMenu(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && headerNav.classList.contains('is-mobile-open')) {
      setMobileMenu(false);
    }
  });
}

/* ==============================================================================
   3. ДВОЙНОЙ КАПСУЛЬНЫЙ ТОГГЛ (ЦЕЛЬ / ЗАДАЧИ)
   ==============================================================================
*/
function initCapsuleToggle() {
  const toggle = document.getElementById('contextToggle');
  const indicator = document.getElementById('toggleIndicator');
  const buttons = toggle ? toggle.querySelectorAll('.capsule-toggle__btn') : [];
  const storyItems = document.querySelectorAll('.context-story__item');

  if (!toggle || !indicator || buttons.length === 0) return;

  function updateIndicator(activeBtn) {
    if (!activeBtn) return;
    indicator.style.left = `${activeBtn.offsetLeft}px`;
    indicator.style.width = `${activeBtn.offsetWidth}px`;
  }

  function filterAspects(tab) {
    storyItems.forEach(item => {
      const aspect = item.getAttribute('data-aspect');
      if (aspect === tab) {
        item.style.display = 'block';
        requestAnimationFrame(() => {
          item.classList.remove('is-fading');
        });
      } else {
        item.classList.add('is-fading');
        item.style.display = 'none';
      }
    });
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      updateIndicator(btn);

      const tab = btn.getAttribute('data-tab');
      filterAspects(tab);
    });
  });

  const initialBtn = toggle.querySelector('.capsule-toggle__btn.active') || buttons[0];
  setTimeout(() => {
    updateIndicator(initialBtn);
  }, 60);

  window.addEventListener('resize', () => {
    const currentActive = toggle.querySelector('.capsule-toggle__btn.active');
    updateIndicator(currentActive);
  });
}

/* ==============================================================================
   4. ИНТЕРАКТИВНЫЕ СТРЕЛКИ КАРУСЕЛИ И ПАГИНАЦИЯ ШАГОВ
   ==============================================================================
*/
function initCarouselControls() {
  const carousels = document.querySelectorAll('.carousel-box');

  carousels.forEach(carousel => {
    const prevBtn = carousel.querySelector('.carousel-arrow--prev');
    const nextBtn = carousel.querySelector('.carousel-arrow--next');
    const dots = carousel.querySelectorAll('.carousel-dots .dot');
    const frames = carousel.querySelectorAll('.media-frame');
    const imgEl = carousel.querySelector('.media-frame__img');

    let slides = [];
    const slidesAttr = carousel.getAttribute('data-slides');
    if (slidesAttr) {
      try {
        slides = JSON.parse(slidesAttr);
      } catch (e) {
        slides = [];
      }
    }

    if (!prevBtn || !nextBtn || dots.length === 0) return;

    let currentIndex = Array.from(dots).findIndex(d => d.classList.contains('active'));
    if (currentIndex === -1) currentIndex = 0;

    function triggerSlideMotion() {
      frames.forEach(frame => {
        frame.classList.remove('is-switching');
        void frame.offsetWidth;
        frame.classList.add('is-switching');
      });
    }

    function setDot(index) {
      dots.forEach((d, i) => {
        d.classList.toggle('active', i === index);
      });
      if (imgEl && slides[index]) {
        imgEl.src = slides[index];
      }
      triggerSlideMotion();
    }

    prevBtn.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + dots.length) % dots.length;
      setDot(currentIndex);
    });

    nextBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % dots.length;
      setDot(currentIndex);
    });

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        currentIndex = idx;
        setDot(currentIndex);
      });
    });
  });
}

/* ==============================================================================
   5. МОДАЛЬНОЕ ОКНО ПО МАКЕТУ (СКРИН 2: ЗАКАЗ, КОНТАКТЫ, НАПИСАТЬ / ЗАБИТЬ)
   ==============================================================================
*/
function initModal() {
  const modal = document.getElementById('orderModal');
  const overlay = document.getElementById('modalOverlay');
  const closeBtn = document.getElementById('modalCloseBtn');
  const closeXBtn = document.getElementById('modalCloseX');
  const orderForm = document.getElementById('orderForm');
  const formContent = document.getElementById('modalFormContent');
  const successContent = document.getElementById('modalSuccessContent');
  const successCloseBtn = document.getElementById('successCloseBtn');
  const submitBtn = document.getElementById('submitOrderBtn');
  const openButtons = document.querySelectorAll('.js-open-modal');

  if (!modal) return;

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
      const firstInput = document.getElementById('orderTask');
      if (firstInput) firstInput.focus();
    }, 100);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    setTimeout(() => {
      if (formContent && successContent) {
        formContent.style.display = 'block';
        successContent.style.display = 'none';
      }
      if (orderForm) {
        orderForm.reset();
        orderForm.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        const textSpan = submitBtn.querySelector('.btn__text');
        const spinner = submitBtn.querySelector('.btn__spinner');
        if (textSpan) textSpan.style.display = 'inline-block';
        if (spinner) spinner.style.display = 'none';
      }
    }, 300);
  }

  openButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (closeXBtn) closeXBtn.addEventListener('click', closeModal);
  if (overlay) overlay.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target === overlay) {
      closeModal();
    }
  });
  if (successCloseBtn) successCloseBtn.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  if (orderForm) {
    orderForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const taskInput = document.getElementById('orderTask');
      const phoneInput = document.getElementById('userPhone');
      let isValid = true;

      if (!taskInput.value.trim()) {
        taskInput.classList.add('is-invalid');
        isValid = false;
      } else {
        taskInput.classList.remove('is-invalid');
      }

      if (!phoneInput.value.trim()) {
        phoneInput.classList.add('is-invalid');
        isValid = false;
      } else {
        phoneInput.classList.remove('is-invalid');
      }

      if (!isValid) return;

      if (submitBtn) {
        submitBtn.disabled = true;
        const textSpan = submitBtn.querySelector('.btn__text');
        const spinner = submitBtn.querySelector('.btn__spinner');
        if (textSpan) textSpan.style.display = 'none';
        if (spinner) spinner.style.display = 'inline-block';
      }

      setTimeout(() => {
        if (formContent && successContent) {
          formContent.style.display = 'none';
          successContent.style.display = 'block';
        }
      }, 450);
    });

    const inputs = orderForm.querySelectorAll('.form-input');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        if (input.value.trim()) {
          input.classList.remove('is-invalid');
        }
      });
    });
  }
}

/* ==============================================================================
   6. ПЛАШКА COOKIE (ПОКАЗ ПРИ НОВОЙ СЕССИИ)
   ==============================================================================
*/
function initCookieBanner() {
  const banner = document.getElementById('cookieBanner');
  const acceptBtn = document.getElementById('cookieAcceptBtn');
  const closeBtn = document.getElementById('cookieCloseBtn');

  if (!banner) return;

  const COOKIE_STORAGE_KEY = 'adtech_cookie_consent';
  let isDismissed = false;

  try {
    isDismissed = localStorage.getItem(COOKIE_STORAGE_KEY) === '1';
  } catch (e) {
    isDismissed = false;
  }

  function hideBanner() {
    banner.classList.remove('is-visible');
    const onEnd = () => {
      banner.hidden = true;
      banner.removeEventListener('transitionend', onEnd);
    };
    banner.addEventListener('transitionend', onEnd);
    setTimeout(() => {
      if (!banner.hidden) banner.hidden = true;
    }, 500);
  }

  function dismiss() {
    hideBanner();
    try {
      localStorage.setItem(COOKIE_STORAGE_KEY, '1');
    } catch (e) {
      // ignore storage error
    }
  }

  if (acceptBtn) acceptBtn.addEventListener('click', dismiss);
  if (closeBtn) closeBtn.addEventListener('click', dismiss);

  if (!isDismissed) {
    banner.hidden = false;
    requestAnimationFrame(() => {
      setTimeout(() => {
        banner.classList.add('is-visible');
      }, 600);
    });
  }
}

/* ==============================================================================
   7. АККОРДЕОН FAQ
   ==============================================================================
*/
function initFaqAccordion() {
  const accordion = document.getElementById('faqAccordion');
  if (!accordion) return;

  const rows = accordion.querySelectorAll('.faq-row');

  rows.forEach(row => {
    const header = row.querySelector('.faq-row__header');
    const content = row.querySelector('.faq-row__content');

    if (!header || !content) return;

    header.addEventListener('click', () => {
      const isOpen = row.classList.contains('is-open');

      rows.forEach(otherRow => {
        if (otherRow !== row) {
          otherRow.classList.remove('is-open');
          const otherHeader = otherRow.querySelector('.faq-row__header');
          const otherContent = otherRow.querySelector('.faq-row__content');
          if (otherHeader) otherHeader.setAttribute('aria-expanded', 'false');
          if (otherContent) otherContent.style.maxHeight = null;
        }
      });

      if (isOpen) {
        row.classList.remove('is-open');
        header.setAttribute('aria-expanded', 'false');
        content.style.maxHeight = null;
      } else {
        row.classList.add('is-open');
        header.setAttribute('aria-expanded', 'true');
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });
  });
}

/* ==============================================================================
   8. КНОПКА СКРОЛЛА "НАВЕРХ"
   ==============================================================================
*/
function initScrollTop() {
  const scrollBtn = document.getElementById('scrollTopBtn');
  if (!scrollBtn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      scrollBtn.classList.add('is-visible');
    } else {
      scrollBtn.classList.remove('is-visible');
    }
  }, { passive: true });

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });
}

/* ==============================================================================
   9. ПЛАВНОЕ ПОЯВЛЕНИЕ БЛОКОВ ПРИ СКРОЛЛЕ (INTERSECTION OBSERVER)
   ==============================================================================
*/
function initScrollReveal() {
  const targets = document.querySelectorAll('.research-block, .step-card, .metrics-paragraphs, .faq-row');
  if (!targets.length || !('IntersectionObserver' in window)) return;

  targets.forEach(el => el.classList.add('reveal-item'));

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -40px 0px'
  });

  targets.forEach(el => observer.observe(el));
}

/* ==============================================================================
   10. АВТОМАТИЧЕСКАЯ ПРОВЕРКА И ЛЕНИВОЕ АВТОПРОИГРЫВАНИЕ МЕДИАФАЙЛОВ
   ==============================================================================
*/
function initMediaCheck() {
  const videoElements = document.querySelectorAll('.media-frame__video');

  function revealVideo(video) {
    video.style.display = 'block';
    const placeholder = video.parentElement.querySelector('.media-frame__placeholder');
    if (placeholder) placeholder.style.display = 'none';
  }

  function loadVideoSource(video) {
    if (video.dataset.loaded === 'true') return;
    const dataSrc = video.getAttribute('data-src');
    if (dataSrc) {
      video.src = dataSrc;
      video.removeAttribute('data-src');
    }
    video.dataset.loaded = 'true';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.load();
  }

  videoElements.forEach(video => {
    video.addEventListener('loadeddata', () => {
      revealVideo(video);
      if (video.dataset.inView === 'true') {
        video.play().catch(() => {});
      }
    }, { once: true });

    video.addEventListener('error', () => {
      video.style.display = 'none';
    });
  });

  if ('IntersectionObserver' in window) {
    // Предзагрузка чуть заранее (за 100px до появления в окне)
    const preloadObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const video = entry.target.querySelector('.media-frame__video');
          if (video) loadVideoSource(video);
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '100px 0px',
      threshold: 0.01
    });

    // Автопроигрывание только когда видео в области видимости (и пауза при скролле мимо)
    const playObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target.querySelector('.media-frame__video');
        if (!video) return;

        if (entry.isIntersecting) {
          video.dataset.inView = 'true';
          if (video.dataset.loaded !== 'true') {
            loadVideoSource(video);
          } else if (video.readyState >= 2) {
            video.play().catch(() => {});
          }
        } else {
          video.dataset.inView = 'false';
          if (!video.paused) {
            video.pause();
          }
        }
      });
    }, {
      threshold: 0.15
    });

    videoElements.forEach(video => {
      const frame = video.closest('.media-frame') || video;
      preloadObserver.observe(frame);
      playObserver.observe(frame);
    });
  } else {
    videoElements.forEach(video => {
      video.dataset.inView = 'true';
      loadVideoSource(video);
    });
  }

  const imgElements = document.querySelectorAll('.media-frame__img');
  imgElements.forEach(img => {
    if (img.complete && img.naturalHeight !== 0) {
      img.style.display = 'block';
      const placeholder = img.parentElement.querySelector('.media-frame__placeholder');
      if (placeholder) placeholder.style.display = 'none';
    }

    img.addEventListener('load', () => {
      img.style.display = 'block';
      const placeholder = img.parentElement.querySelector('.media-frame__placeholder');
      if (placeholder) placeholder.style.display = 'none';
    });

    img.addEventListener('error', () => {
      img.style.display = 'none';
    });
  });
}
