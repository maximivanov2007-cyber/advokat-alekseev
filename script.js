(function () {
  "use strict";

  // Помечаем, что JS включён (для reveal-анимации без скрытия контента при отключённом JS)
  document.documentElement.classList.add("js");

  var header = document.querySelector(".site-header");
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");
  var yearEl = document.getElementById("year");

  // Текущий год в подвале
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Тень шапки при прокрутке
  function onScroll() {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Мобильное меню
  function closeMenu() {
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
  }
  function toggleMenu() {
    var isOpen = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  }
  if (navToggle && nav) {
    navToggle.addEventListener("click", toggleMenu);
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  // Подсветка активного пункта навигации
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav a[href^='#']"));
  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var current = null;
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          current = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle("active", link.getAttribute("href") === "#" + current);
          });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // Появление блоков при прокрутке
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  // ---- Валидация формы ----
  var form = document.getElementById("contactForm");
  if (!form) return;

  var nameInput = document.getElementById("name");
  var phoneInput = document.getElementById("phone");
  var messageInput = document.getElementById("message");
  var nameError = document.getElementById("nameError");
  var phoneError = document.getElementById("phoneError");
  var messageError = document.getElementById("messageError");
  var successEl = document.getElementById("formSuccess");

  function setInvalid(input, errorEl, message) {
    input.closest(".field").classList.add("invalid");
    errorEl.textContent = message;
  }
  function setValid(input) {
    input.closest(".field").classList.remove("invalid");
  }

  function validateName(value) {
    var v = value.trim();
    if (!v) return "Укажите ваше имя.";
    if (v.length < 2) return "Имя должно содержать не менее 2 символов.";
    if (!/^[A-Za-zА-Яа-яЁё\s\-']+$/.test(v)) return "Имя может содержать только буквы, пробелы и дефис.";
    return "";
  }

  function validatePhone(value) {
    var v = value.trim();
    if (!v) return "Укажите номер телефона.";
    if (/[^0-9+\s()\-]/.test(v)) return "Телефон может содержать только цифры, +, пробелы, скобки и дефис.";
    var digits = v.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) return "Введите корректный номер телефона.";
    return "";
  }

  function validateMessage(value) {
    var v = value.trim();
    if (!v) return "Напишите сообщение.";
    if (v.length < 10) return "Сообщение должно содержать не менее 10 символов.";
    return "";
  }

  function validateField(input, errorEl, validator) {
    var msg = validator(input.value);
    if (msg) {
      setInvalid(input, errorEl, msg);
      return false;
    }
    setValid(input);
    return true;
  }

  [nameInput, phoneInput, messageInput].forEach(function (input, i) {
    var errorEl = [nameError, phoneError, messageError][i];
    var validator = [validateName, validatePhone, validateMessage][i];
    input.addEventListener("blur", function () {
      if (input.value.trim()) validateField(input, errorEl, validator);
    });
    input.addEventListener("input", function () {
      if (input.closest(".field").classList.contains("invalid")) {
        validateField(input, errorEl, validator);
      }
    });
  });

  var APPLY_EMAIL = "aleks_oleg2008@mail.ru";
  var FORM_ENDPOINT = "https://formsubmit.co/ajax/" + APPLY_EMAIL;
  var submitBtn = document.getElementById("submitBtn");
  var errorEl = document.getElementById("formError");
  var isSending = false;

  function setSending(state) {
    isSending = state;
    if (submitBtn) {
      submitBtn.disabled = state;
      submitBtn.textContent = state ? "Отправляем…" : "Отправить заявку";
    }
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    if (successEl) successEl.hidden = true;
    if (errorEl) errorEl.hidden = true;

    var okName = validateField(nameInput, nameError, validateName);
    var okPhone = validateField(phoneInput, phoneError, validatePhone);
    var okMessage = validateField(messageInput, messageError, validateMessage);

    if (!(okName && okPhone && okMessage)) {
      var firstInvalid = form.querySelector(".field.invalid input, .field.invalid textarea");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    if (isSending) return;
    setSending(true);

    var payload = {
      name: nameInput.value.trim(),
      phone: phoneInput.value.trim(),
      message: messageInput.value.trim(),
      _subject: "Заявка на консультацию с сайта — " + nameInput.value.trim(),
      _template: "table",
      _captcha: "false"
    };

    fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        var ok = data && (data.success === true || data.success === "true");
        if (!ok) throw new Error("FormSubmit error");
        if (successEl) successEl.hidden = false;
        form.reset();
      })
      .catch(function () {
        if (errorEl) errorEl.hidden = false;
      })
      .then(function () {
        setSending(false);
      });
  });
})();
