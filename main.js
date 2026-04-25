/* =========================================================
   STARBUCKS — MAIN.JS
   Minimal vanilla JS:
   1. Burger menu toggle
   2. Header scroll shadow
   3. Password visibility toggle
   4. Newsletter form (index)
   5. Register form validation
   6. Login form validation
   7. Menu page filter tabs
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
    initBurgerMenu();
    initHeaderScroll();
    initPasswordToggles();
    initNewsletterForm();
    initRegisterForm();
    initLoginForm();
    initMenuFilters();
});


/* ---------- 1. BURGER MENU ---------- */
function initBurgerMenu() {
    const burger = document.querySelector('.burger');
    const nav = document.querySelector('.nav');
    if (!burger || !nav) return;

    burger.addEventListener('click', () => {
        burger.classList.toggle('burger--open');
        nav.classList.toggle('nav--open');
    });

    // close on link click (mobile)
    nav.querySelectorAll('.nav__link').forEach(link => {
        link.addEventListener('click', () => {
            burger.classList.remove('burger--open');
            nav.classList.remove('nav--open');
        });
    });
}


/* ---------- 2. HEADER SCROLL SHADOW ---------- */
function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    const onScroll = () => {
        if (window.scrollY > 12) {
            header.classList.add('header--scrolled');
        } else {
            header.classList.remove('header--scrolled');
        }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}


/* ---------- 3. PASSWORD VISIBILITY TOGGLE ---------- */
function initPasswordToggles() {
    document.querySelectorAll('.form__password-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const group = btn.closest('.form__group');
            const input = group && group.querySelector('input');
            if (!input) return;

            const isPassword = input.type === 'password';
            input.type = isPassword ? 'text' : 'password';
            btn.classList.toggle('form__password-toggle--showing', isPassword);
            btn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
        });
    });
}


/* ---------- 4. NEWSLETTER FORM ---------- */
function initNewsletterForm() {
    const form = document.querySelector('.newsletter__form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        if (!isValidEmail(input.value)) {
            input.style.boxShadow = '0 0 0 4px rgba(192, 57, 43, 0.25)';
            setTimeout(() => { input.style.boxShadow = ''; }, 1500);
            return;
        }
        input.value = '';
        const btn = form.querySelector('button');
        const original = btn.textContent;
        btn.textContent = 'Thanks! ☕';
        setTimeout(() => { btn.textContent = original; }, 2200);
    });
}


/* ---------- 5. REGISTER FORM VALIDATION ---------- */
function initRegisterForm() {
    const form = document.querySelector('.form--register');
    if (!form) return;

    const fields = {
        firstName: { el: form.querySelector('[name="firstName"]'), rules: ['required'] },
        lastName:  { el: form.querySelector('[name="lastName"]'),  rules: ['required'] },
        email:     { el: form.querySelector('[name="email"]'),     rules: ['required', 'email'] },
        phone:     { el: form.querySelector('[name="phone"]'),     rules: ['required', 'phone'] },
        password:  { el: form.querySelector('[name="password"]'),  rules: ['required', 'minLength:8'] },
        confirm:   { el: form.querySelector('[name="confirm"]'),   rules: ['required', 'match:password'] },
        dob:       { el: form.querySelector('[name="dob"]'),       rules: ['required'] },
        terms:     { el: form.querySelector('[name="terms"]'),     rules: ['checked'] }
    };

    // live validation on blur
    Object.values(fields).forEach(field => {
        if (!field.el) return;
        const eventName = field.el.type === 'checkbox' ? 'change' : 'blur';
        field.el.addEventListener(eventName, () => validateField(field, fields));
        field.el.addEventListener('input', () => clearError(field));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let allValid = true;
        Object.values(fields).forEach(field => {
            if (!validateField(field, fields)) allValid = false;
        });

        if (allValid) {
            showFormSuccess(form, 'Account created! Welcome to Starbucks Rewards ☕');
            form.reset();
            // reset floating labels
            form.querySelectorAll('.form__group').forEach(g => g.classList.remove('form__group--error'));
        }
    });
}


/* ---------- 6. LOGIN FORM VALIDATION ---------- */
function initLoginForm() {
    const form = document.querySelector('.form--login');
    if (!form) return;

    const fields = {
        email:    { el: form.querySelector('[name="email"]'),    rules: ['required', 'email'] },
        password: { el: form.querySelector('[name="password"]'), rules: ['required', 'minLength:8'] }
    };

    Object.values(fields).forEach(field => {
        if (!field.el) return;
        field.el.addEventListener('blur', () => validateField(field, fields));
        field.el.addEventListener('input', () => clearError(field));
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        let allValid = true;
        Object.values(fields).forEach(field => {
            if (!validateField(field, fields)) allValid = false;
        });

        if (allValid) {
            showFormSuccess(form, 'Welcome back! Signing you in...');
        }
    });
}


/* ---------- 7. MENU PAGE FILTER TABS ---------- */
function initMenuFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    if (!tabs.length) return;

    const sections = document.querySelectorAll('.menu-category');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('filter-tab--active'));
            tab.classList.add('filter-tab--active');

            const target = tab.dataset.filter;
            sections.forEach(section => {
                if (target === 'all' || section.dataset.category === target) {
                    section.style.display = '';
                } else {
                    section.style.display = 'none';
                }
            });

            // smooth scroll to first visible section if a specific one chosen
            if (target !== 'all') {
                const first = document.querySelector(`.menu-category[data-category="${target}"]`);
                if (first) {
                    const offset = first.getBoundingClientRect().top + window.scrollY - 140;
                    window.scrollTo({ top: offset, behavior: 'smooth' });
                }
            }
        });
    });
}


/* ---------- VALIDATION HELPERS ---------- */
function validateField(field, allFields) {
    const el = field.el;
    if (!el) return true;

    const value = el.type === 'checkbox' ? el.checked : el.value.trim();

    for (const rule of field.rules) {
        const [name, arg] = rule.split(':');

        if (name === 'required' && !value) {
            return setError(field, 'This field is required');
        }
        if (name === 'checked' && !value) {
            return setError(field, 'You must agree to continue');
        }
        if (name === 'email' && !isValidEmail(value)) {
            return setError(field, 'Enter a valid email address');
        }
        if (name === 'phone' && !isValidUzPhone(value)) {
            return setError(field, 'Enter a valid phone (9 digits after +998)');
        }
        if (name === 'minLength' && value.length < parseInt(arg, 10)) {
            return setError(field, `Must be at least ${arg} characters`);
        }
        if (name === 'match') {
            const other = allFields[arg];
            if (other && value !== other.el.value) {
                return setError(field, 'Passwords do not match');
            }
        }
    }

    clearError(field);
    return true;
}

function setError(field, msg) {
    const group = field.el.closest('.form__group') || field.el.closest('.form__checkbox');
    if (!group) return false;

    group.classList.add('form__group--error');
    let errorEl = group.querySelector('.form__error');
    if (!errorEl) {
        errorEl = document.createElement('span');
        errorEl.className = 'form__error';
        group.appendChild(errorEl);
    }
    errorEl.textContent = msg;
    return false;
}

function clearError(field) {
    const group = field.el.closest('.form__group') || field.el.closest('.form__checkbox');
    if (!group) return;
    group.classList.remove('form__group--error');
}

function showFormSuccess(form, msg) {
    let successEl = form.querySelector('.form__success');
    if (!successEl) {
        successEl = document.createElement('div');
        successEl.className = 'form__success';
        form.appendChild(successEl);
    }
    successEl.textContent = msg;
    successEl.classList.add('form__success--visible');
    setTimeout(() => successEl.classList.remove('form__success--visible'), 4000);
}

function isValidEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
}

function isValidUzPhone(v) {
    // accept 9 digits (with optional spaces/dashes), after the +998 prefix shown in UI
    const digits = v.replace(/\D/g, '');
    return digits.length === 9;
}
