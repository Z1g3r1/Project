/* ==========================================================================
   CinemaBook — скрипт страниц входа и регистрации
   Подключение: assets/js/auth.js
   ========================================================================== */
(() => {
  'use strict';

  /* Показ/скрытие пароля */
  document.querySelectorAll('[data-password-toggle]').forEach((button) => {
    const targetId = button.getAttribute('aria-controls');
    const input = targetId ? document.getElementById(targetId) : null;

    if (!(input instanceof HTMLInputElement)) {
      return;
    }

    button.addEventListener('click', () => {
      const showPassword = input.type === 'password';

      input.type = showPassword ? 'text' : 'password';
      button.setAttribute('aria-pressed', String(showPassword));
      button.setAttribute('aria-label', showPassword ? 'Скрыть пароль' : 'Показать пароль');
      button.textContent = showPassword ? 'Скрыть' : 'Показать';
    });
  });

  /* Валидация форм */
  const form = document.querySelector('[data-auth-form]');

  if (!(form instanceof HTMLFormElement)) {
    return;
  }

  const mode = form.dataset.authForm === 'register' ? 'register' : 'login';
  const statusElement = form.querySelector('[data-form-status]');
  const usernamePattern = /^[A-Za-z0-9_]{3,30}$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

  const fields = Array.from(form.querySelectorAll('input')).filter((field) => {
    return (
      field.name !== '' &&
      field.type !== 'hidden' &&
      field.type !== 'submit' &&
      field.type !== 'button'
    );
  });

  const setStatus = (message, type = '') => {
    if (!(statusElement instanceof HTMLElement)) {
      return;
    }

    statusElement.textContent = message;
    statusElement.hidden = message === '';
    statusElement.classList.toggle('form__status--success', type === 'success');
    statusElement.classList.toggle('form__status--error', type === 'error');
  };

  if (mode === 'login') {
    const params = new URLSearchParams(window.location.search);

    if (params.has('error')) {
      setStatus('Неверный логин или пароль. Попробуйте ещё раз.', 'error');
    } else if (params.has('registered')) {
      setStatus('Аккаунт создан. Теперь войдите в свою учётную запись.', 'success');
    }
  }

  const rules = {
    username(field) {
      if (mode === 'login') {
        return field.value.trim() === '' ? 'Введите логин или email.' : '';
      }

      const value = field.value;

      if (value.trim() === '') {
        return 'Придумайте имя пользователя.';
      }

      if (!usernamePattern.test(value)) {
        return 'Используйте 3–30 символов: латинские буквы, цифры и «_».';
      }

      return '';
    },

    email(field) {
      const value = field.value;

      if (value.trim() === '') {
        return 'Введите email.';
      }

      if (!emailPattern.test(value)) {
        return 'Введите email в формате name@example.com.';
      }

      return '';
    },

    password(field) {
      const value = field.value;

      if (value === '') {
        return 'Введите пароль.';
      }

      if (mode === 'register') {
        if (value.length < 8) {
          return 'Пароль должен содержать не менее 8 символов.';
        }

        if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
          return 'Добавьте в пароль хотя бы одну букву и одну цифру.';
        }
      }

      return '';
    },

    passwordConfirm(field) {
      const passwordField = form.elements.namedItem('password');

      if (field.value === '') {
        return 'Повторите пароль.';
      }

      if (
        passwordField instanceof HTMLInputElement &&
        field.value !== passwordField.value
      ) {
        return 'Пароли не совпадают.';
      }

      return '';
    },

    agreement(field) {
      return field.checked
        ? ''
        : 'Нужно согласие с условиями, чтобы создать аккаунт.';
    },
  };

  const validateField = (field) => {
    const rule = rules[field.name];

    if (typeof rule !== 'function') {
      return true;
    }

    const message = rule(field);
    const errorElement = document.getElementById(`${field.id}-error`);

    if (message !== '') {
      field.setAttribute('aria-invalid', 'true');

      if (errorElement) {
        errorElement.textContent = message;
        errorElement.hidden = false;
      }

      return false;
    }

    field.setAttribute('aria-invalid', 'false');

    if (errorElement) {
      errorElement.textContent = '';
      errorElement.hidden = true;
    }

    return true;
  };

  form.noValidate = true;

  fields.forEach((field) => {
    const eventName = field.type === 'checkbox' ? 'change' : 'input';

    field.addEventListener(eventName, () => {
      setStatus('');

      const hasError = field.getAttribute('aria-invalid') === 'true';

      if (field.type === 'checkbox' || hasError) {
        validateField(field);
      }

      if (field.name === 'password') {
        const confirmField = form.elements.namedItem('passwordConfirm');

        if (confirmField instanceof HTMLInputElement) {
          const confirmHasError =
            confirmField.getAttribute('aria-invalid') === 'true';

          if (confirmField.value !== '' || confirmHasError) {
            validateField(confirmField);
          }
        }
      }
    });

    field.addEventListener('blur', () => {
      if (field.type === 'checkbox') {
        return;
      }

      const hasError = field.getAttribute('aria-invalid') === 'true';

      if (field.value.trim() !== '' || hasError) {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatus('');

    let firstInvalidField = null;

    fields.forEach((field) => {
      const isValid = validateField(field);

      if (!isValid && firstInvalidField === null) {
        firstInvalidField = field;
      }
    });

    if (firstInvalidField instanceof HTMLElement) {
      firstInvalidField.focus();
      setStatus('Проверьте выделенные поля и исправьте ошибки.', 'error');
      return;
    }

    /* Вход обрабатывает Spring Security (POST /login) — отправляем форму штатно */
    if (mode === 'login') {
      form.submit();
      return;
    }

    /* Регистрация — AJAX-запрос на POST /register, ответ в формате JSON */
    const submitButton = form.querySelector('button[type="submit"]');
    const body = new URLSearchParams();

    fields.forEach((field) => {
      if (field.type === 'checkbox') {
        if (field.checked) {
          body.set(field.name, 'on');
        }
        return;
      }
      body.set(field.name, field.value);
    });

    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = true;
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json',
        },
        body: body.toString(),
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        setStatus('Аккаунт создан. Сейчас перенаправим на страницу входа…', 'success');
        window.setTimeout(() => {
          window.location.href = '/login?registered';
        }, 900);
        return;
      }

      setStatus(data.message || 'Не удалось создать аккаунт. Проверьте данные и попробуйте ещё раз.', 'error');
    } catch (error) {
      setStatus('Не удалось связаться с сервером. Попробуйте ещё раз чуть позже.', 'error');
    }

    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = false;
    }
  });
})();
