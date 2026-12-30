(function () {
  "use strict";

  /* ---------- Снежинки на фоне ---------- */
  var canvas = document.getElementById("snow");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var flakes = [];
    var width = 0;
    var height = 0;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var resize = function () {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    var createFlake = function (initial) {
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -10,
        r: 1 + Math.random() * 2.6,
        speed: 0.4 + Math.random() * 1.1,
        drift: (Math.random() - 0.5) * 0.6,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.5
      };
    };

    var initFlakes = function () {
      var count = Math.min(140, Math.round((width * height) / 16000));
      flakes = [];
      for (var i = 0; i < count; i++) flakes.push(createFlake(true));
    };

    var draw = function () {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.phase += 0.01;
        f.y += f.speed;
        f.x += f.drift + Math.sin(f.phase) * 0.4;

        if (f.y > height + 10) {
          flakes[i] = createFlake(false);
          flakes[i].x = Math.random() * width;
          continue;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(214, 238, 255, " + f.alpha + ")";
        ctx.fill();
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    };

    resize();
    initFlakes();
    draw();
    window.addEventListener("resize", function () {
      resize();
      initFlakes();
    });
  }

  /* ---------- Хедер при скролле ---------- */
  var header = document.getElementById("header");
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("header--scrolled", window.scrollY > 30);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    var closeNav = function () {
      nav.classList.remove("is-open");
      burger.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    };

    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  /* ---------- Появление блоков при скролле ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach(function (item, index) {
      item.style.transitionDelay = (index % 4) * 70 + "ms";
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* ---------- Кнопки "Забронировать" из карточек программ ---------- */
  document.querySelectorAll("[data-program]").forEach(function (link) {
    link.addEventListener("click", function () {
      var program = link.dataset.program;
      var orderProgram = document.getElementById("orderProgram");
      if (orderProgram && program) orderProgram.value = program;
    });
  });

  /* ---------- Валидация формы заявки ---------- */
  var orderForm = document.getElementById("orderForm");
  if (orderForm) {
    var setError = function (fieldId, message) {
      var errorEl = orderForm.querySelector('[data-error-for="' + fieldId + '"]');
      var field = document.getElementById(fieldId);
      if (errorEl) {
        errorEl.textContent = message || "";
        errorEl.classList.toggle("is-visible", Boolean(message));
      }
      if (field && field.type !== "checkbox") {
        field.classList.toggle("is-invalid", Boolean(message));
      }
    };

    var phoneDigits = function (value) {
      return value.replace(/\D/g, "");
    };

    var orderPhone = document.getElementById("orderPhone");
    if (orderPhone) {
      orderPhone.addEventListener("input", function () {
        var digits = phoneDigits(orderPhone.value);
        if (digits.startsWith("8")) digits = "7" + digits.slice(1);
        if (digits && !digits.startsWith("7")) digits = "7" + digits;
        digits = digits.slice(0, 11);

        var formatted = "";
        if (digits.length > 0) formatted = "+7";
        if (digits.length > 1) formatted += " (" + digits.slice(1, 4);
        if (digits.length >= 5) formatted += ") " + digits.slice(4, 7);
        if (digits.length >= 8) formatted += "-" + digits.slice(7, 9);
        if (digits.length >= 10) formatted += "-" + digits.slice(9, 11);
        orderPhone.value = formatted;
      });
    }

    var validateOrder = function () {
      var valid = true;
      var name = document.getElementById("orderName");
      var phone = document.getElementById("orderPhone");
      var consent = document.getElementById("orderConsent");

      if (!name.value.trim() || name.value.trim().length < 2) {
        setError("orderName", "Укажите имя — хотя бы 2 символа.");
        valid = false;
      } else {
        setError("orderName", "");
      }

      if (phoneDigits(phone.value).length !== 11) {
        setError("orderPhone", "Введите телефон в формате +7 (999) 123-45-67.");
        valid = false;
      } else {
        setError("orderPhone", "");
      }

      if (!consent.checked) {
        setError("orderConsent", "Согласие на обработку персональных данных.");
        valid = false;
      } else {
        setError("orderConsent", "");
      }

      return valid;
    };

    orderForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var success = document.getElementById("formSuccess");

      if (!validateOrder()) {
        if (success) success.hidden = true;
        return;
      }

      var submitBtn = orderForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправляем...";
      }

      window.setTimeout(function () {
        if (success) success.hidden = false;
        orderForm.reset();
        var orderGuests = document.getElementById("orderGuests");
        if (orderGuests) orderGuests.value = 5;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Отправить заявку";
        }
      }, 500);
    });

    orderForm.addEventListener("input", function (event) {
      var target = event.target;
      if (target.id === "orderName") setError("orderName", "");
      if (target.id === "orderPhone") setError("orderPhone", "");
      if (target.id === "orderConsent") setError("orderConsent", "");
    });
  }
})();
