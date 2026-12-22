/* ЦИКЛ СИСТЕМА — интерактив страницы */

(function () {
  'use strict';

  /* ── хедер: фон при скролле ───────────────────────────── */
  const header = document.getElementById('header');
  const onScroll = () => {
    header.classList.toggle('is-stuck', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── мобильное меню ───────────────────────────────────── */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');

  const closeNav = () => {
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
  };

  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  });

  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeNav));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  // при переходе на десктопную ширину меню должно вернуться в строку шапки
  const desktop = window.matchMedia('(min-width: 1081px)');
  desktop.addEventListener('change', (e) => {
    if (e.matches) closeNav();
  });

  /* ── появление блоков при скролле ─────────────────────── */
  const targets = document.querySelectorAll(
    '.section__head, .goal, .step, .mini, .diag__item, .diag__cta, .price, .coach__photo, .coach__body, .faq__item, .split__left, .split__right, .health__text, .health__aside, .who__text, .who__needs li, .mission__text'
  );

  if ('IntersectionObserver' in window) {
    targets.forEach((el) => el.classList.add('reveal'));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = Array.from(el.parentElement.children).filter((n) =>
            n.classList.contains('reveal')
          );
          const idx = Math.min(siblings.indexOf(el), 6);
          el.style.transitionDelay = idx * 70 + 'ms';
          el.classList.add('is-in');
          io.unobserve(el);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );

    targets.forEach((el) => io.observe(el));
  }

  /* ── форма ────────────────────────────────────────────── */
  const form = document.getElementById('leadForm');
  const ok = document.getElementById('formOk');

  const isPhone = (v) => (v.replace(/\D/g, '') || '').length >= 10;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = form.elements.name;
    const phone = form.elements.phone;
    let valid = true;

    [name, phone].forEach((input) => input.classList.remove('is-error'));

    if (!name.value.trim()) {
      name.classList.add('is-error');
      valid = false;
    }
    if (!isPhone(phone.value)) {
      phone.classList.add('is-error');
      valid = false;
    }

    if (!valid) {
      (name.classList.contains('is-error') ? name : phone).focus();
      return;
    }

    ok.hidden = false;
    form.querySelector('button[type="submit"]').textContent = 'Заявка отправлена';
    form.reset();

    setTimeout(() => {
      ok.hidden = true;
      form.querySelector('button[type="submit"]').textContent = 'Отправить заявку';
    }, 6000);
  });

  /* ── мягкая маска телефона ────────────────────────────── */
  const phoneInput = form.elements.phone;
  phoneInput.addEventListener('input', () => {
    const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
    if (!digits) {
      phoneInput.value = '';
      return;
    }
    const d = digits[0] === '8' || digits[0] === '7' ? digits.slice(1) : digits;
    let out = '+7';
    if (d.length) out += ' ' + d.slice(0, 3);
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += ' ' + d.slice(6, 8);
    if (d.length > 8) out += ' ' + d.slice(8, 10);
    phoneInput.value = out;
  });

  /* ── окно направления ─────────────────────────────────── */
  const modal = document.getElementById('goalModal');

  if (modal) {
    const mTitle = document.getElementById('goalModalTitle');
    const mSub = document.getElementById('goalModalSub');
    const mResult = document.getElementById('goalModalResult');
    const mGoal = document.getElementById('goalModalGoal');
    const mDiag = document.getElementById('goalModalDiag');
    const mNoDiag = document.getElementById('goalModalNoDiag');

    const GOALS = {
      ski: {
        title: 'Лыжные гонки',
        sub: 'Подготовка к сезону и конкретным стартам',
        goal: 'Пройти сезон на результат: подвестись к ключевым стартам и пробежать лыжную гонку ' +
          'на личный результат или подготовиться к первому старту триатлона.',
        result:
          'Стабильный сезон, контроль пульсовых зон, уверенная техника и личный результат на целевой гонке. ' +
          'Начинаем закладывать базу уже сейчас, чтобы к концу сезона пробежать лыжную гонку на результат ' +
          'или подготовиться к первому старту триатлона.',
        diag: true
      },
      tri: {
        title: 'Триатлон',
        sub: 'От спринта до полной дистанции Ironman 226',
        goal: 'Пройти целевую гонку ровно, без «пешеходной» части, с запасом на беговом отрезке.',
        result:
          'Стабильный сезон, контроль пульсовых зон, уверенная техника и личный результат на целевой гонке. ' +
          'Готовность пройти дистанцию ровно, без «пешеходной» части, с запасом на беговом отрезке.',
        diag: true
      },
      bike: {
        title: 'Велоспорт',
        sub: 'Шоссе, гравий, бреветы и многодневки',
        goal: 'Рост пороговой мощности и способность держать темп на длинной дистанции.',
        result:
          'Стабильный сезон, контроль пульсовых зон, уверенная техника и личный результат на целевой гонке. ' +
          'Рост пороговой мощности, способность держать темп на длинной дистанции и комфорт в седле ' +
          'на четвёртом часу.',
        diag: true
      },
      longevity: {
        title: 'Активное долголетие',
        sub: 'Выносливость, энергия и качество жизни после 40',
        goal: 'Укрепление тела. Способность опорно-двигательного аппарата двигаться долго. ' +
          'Снизить вес без строгих диет и запретов.',
        result:
          'Больше энергии в обычном дне, здоровое сердце, увеличение объёма лёгких, снижение веса, ' +
          'способность преодолевать длительные расстояния безопасно и без страха.',
        diag: false
      }
    };

    let lastFocused = null;

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastFocused) lastFocused.focus();
    };

    const openModal = (key) => {
      const data = GOALS[key];
      if (!data) return;

      mTitle.textContent = data.title;
      mSub.textContent = data.sub;
      mGoal.textContent = data.goal;
      mResult.innerHTML = '<b>Результат</b>' + data.result;
      mDiag.hidden = !data.diag;
      mNoDiag.hidden = data.diag;

      lastFocused = document.activeElement;
      modal.hidden = false;
      document.body.classList.add('modal-open');
      modal.querySelector('.modal__close').focus();
    };

    document.querySelectorAll('.goal').forEach((card) => {
      card.classList.add('goal--clickable');
      card.addEventListener('click', (e) => {
        if (e.target.closest('a[href]')) return;
        openModal(card.dataset.goal);
      });
    });

    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-modal-close]')) {
        closeModal();
        return;
      }
      if (e.target.closest('a[href^="#"]')) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }
})();
