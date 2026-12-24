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

  // ---- Отзывы (Netlify Functions API) ----
  var REVIEWS_API = "https://alekseev-reviews-api.netlify.app";
  var reviewsList = document.getElementById("reviewsList");
  var reviewsEmptyText = "Пока отзывов нет. Оставьте первый отзыв — он появится здесь.";

  function setReviewsMessage(text) {
    if (!reviewsList) return;
    reviewsList.innerHTML = "";
    var p = document.createElement("p");
    p.className = "reviews-empty";
    p.textContent = text;
    reviewsList.appendChild(p);
  }

  function formatReviewDate(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    var dd = String(d.getDate()).padStart(2, "0");
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    return dd + "." + mm + "." + d.getFullYear();
  }

  function buildReviewArticle(r) {
    var article = document.createElement("article");
    article.className = "review";

    var head = document.createElement("div");
    head.className = "review-head";

    var nameEl = document.createElement("span");
    nameEl.className = "review-name";
    nameEl.textContent = r.name || "Клиент";

    var dateEl = document.createElement("span");
    dateEl.className = "review-date";
    dateEl.textContent = formatReviewDate(r.createdAt);

    head.appendChild(nameEl);
    head.appendChild(dateEl);

    var rating = parseInt(r.rating, 10);
    if (!(rating >= 1 && rating <= 5)) rating = 5;

    var stars = document.createElement("div");
    stars.className = "review-stars";
    stars.setAttribute("aria-label", "Оценка " + rating + " из 5");
    stars.textContent = "★★★★★".slice(0, rating) + "☆☆☆☆☆".slice(0, 5 - rating);

    var text = document.createElement("p");
    text.className = "review-text";
    text.textContent = r.text || "";

    article.appendChild(head);
    article.appendChild(stars);
    article.appendChild(text);
    return article;
  }

  function renderReviews(list) {
    if (!reviewsList) return;
    if (!list || !list.length) {
      setReviewsMessage(reviewsEmptyText);
      return;
    }
    reviewsList.innerHTML = "";
    list.forEach(function (r) {
      reviewsList.appendChild(buildReviewArticle(r));
    });
  }

  function loadReviews() {
    if (!reviewsList) return;
    fetch(REVIEWS_API + "/api/reviews", { headers: { "Accept": "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        renderReviews(data && Array.isArray(data.reviews) ? data.reviews : []);
      })
      .catch(function () {
        setReviewsMessage("Не удалось загрузить отзывы. Попробуйте обновить страницу позже.");
      });
  }
  loadReviews();

  var reviewForm = document.getElementById("reviewForm");
  if (reviewForm) {
    var reviewName = document.getElementById("reviewName");
    var reviewRating = document.getElementById("reviewRating");
    var reviewText = document.getElementById("reviewText");
    var reviewWebsite = document.getElementById("reviewWebsite");
    var reviewNameError = document.getElementById("reviewNameError");
    var reviewRatingError = document.getElementById("reviewRatingError");
    var reviewTextError = document.getElementById("reviewTextError");
    var reviewSuccess = document.getElementById("reviewSuccess");
    var reviewError = document.getElementById("reviewError");
    var reviewSubmitBtn = document.getElementById("reviewSubmitBtn");
    var reviewSending = false;
    var reviewStartedAt = Date.now();

    function validateReviewRating(value) {
      if (["1", "2", "3", "4", "5"].indexOf(value) === -1) return "Выберите оценку.";
      return "";
    }
    function validateReviewText(value) {
      var v = value.trim();
      if (!v) return "Напишите текст отзыва.";
      if (v.length < 15) return "Отзыв должен содержать не менее 15 символов.";
      return "";
    }

    [reviewName, reviewText].forEach(function (input, i) {
      var errorEl = [reviewNameError, reviewTextError][i];
      var validator = [validateName, validateReviewText][i];
      input.addEventListener("blur", function () {
        if (input.value.trim()) validateField(input, errorEl, validator);
      });
      input.addEventListener("input", function () {
        if (input.closest(".field").classList.contains("invalid")) {
          validateField(input, errorEl, validator);
        }
      });
    });
    reviewRating.addEventListener("change", function () {
      validateField(reviewRating, reviewRatingError, validateReviewRating);
    });

    reviewForm.addEventListener("submit", function (e) {
      e.preventDefault();

      if (reviewSuccess) reviewSuccess.hidden = true;
      if (reviewError) reviewError.hidden = true;

      var okName = validateField(reviewName, reviewNameError, validateName);
      var okRating = validateField(reviewRating, reviewRatingError, validateReviewRating);
      var okText = validateField(reviewText, reviewTextError, validateReviewText);

      if (!(okName && okRating && okText)) {
        var firstInvalid = reviewForm.querySelector(".field.invalid input, .field.invalid textarea, .field.invalid select");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (reviewSending) return;
      reviewSending = true;
      if (reviewSubmitBtn) {
        reviewSubmitBtn.disabled = true;
        reviewSubmitBtn.textContent = "Отправляем…";
      }

      var payload = {
        name: reviewName.value.trim(),
        rating: reviewRating.value,
        text: reviewText.value.trim(),
        hp: reviewWebsite ? reviewWebsite.value : "",
        startedAt: reviewStartedAt
      };

      fetch(REVIEWS_API + "/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok || !data || !data.ok) throw new Error("API error");
            return data;
          });
        })
        .then(function (data) {
          if (reviewSuccess) {
            reviewSuccess.textContent = data.status === "pending"
              ? "Спасибо! Отзыв отправлен на проверку — он появится после одобрения."
              : "Спасибо! Ваш отзыв опубликован.";
            reviewSuccess.hidden = false;
          }
          reviewForm.reset();
          reviewStartedAt = Date.now();
          loadReviews();
        })
        .catch(function () {
          if (reviewError) reviewError.hidden = false;
        })
        .then(function () {
          reviewSending = false;
          if (reviewSubmitBtn) {
            reviewSubmitBtn.disabled = false;
            reviewSubmitBtn.textContent = "Отправить отзыв";
          }
        });
    });
  }
})();
