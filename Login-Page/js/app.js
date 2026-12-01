(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const tabs = $$('.tab'), panels = { signup: $('#panel-signup'), login: $('#panel-login') }, toast = $('#toast');
  let timer;

  function show(name, focus = false) {
    tabs.forEach(t => {
      const on = t.dataset.target === name;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    Object.entries(panels).forEach(([k, p]) => { p.hidden = k !== name; });
    toast.hidden = true;
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.target));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      show(tabs[(i + 1) % tabs.length].dataset.target, true);
    });
  });
  $$('.link').forEach(b => b.addEventListener('click', () => show(b.dataset.target, true)));

  $$('.toggle').forEach(b => b.addEventListener('click', () => {
    const input = b.previousElementSibling, hide = input.type === 'text';
    input.type = hide ? 'password' : 'text';
    b.textContent = hide ? 'Show' : 'Hide';
    b.setAttribute('aria-pressed', !hide);
    b.setAttribute('aria-label', hide ? 'Show password' : 'Hide password');
  }));

  function setError(input, msg) {
    $('#' + input.id + '-err').textContent = msg;
    input.setAttribute('aria-invalid', Boolean(msg));
    return !msg;
  }
  const rules = {
    username: v => v.trim().length < 3 ? 'Username must be at least 3 characters.' : '',
    email: v => EMAIL.test(v.trim()) ? '' : 'Enter a valid email address.',
    password: (v, strict) => !v ? 'Enter your password.' : strict && !(v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)) ? 'Use 8+ characters with letters and numbers.' : ''
  };
  const check = (input, strict) => setError(input, rules[input.name](input.value, strict));

  function notify(msg) {
    clearTimeout(timer);
    toast.textContent = msg; toast.hidden = false;
    timer = setTimeout(() => { toast.hidden = true; }, 4000);
  }
  const bar = $('#meterBar'), text = $('#meterText');
  function meter(v) {
    const score = [v.length >= 8, /[a-z]/.test(v) && /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
    const L = [['0%', '#dc2626', 'Use 8+ characters with letters and numbers.'], ['25%', '#dc2626', 'Weak'], ['50%', '#f59e0b', 'Fair'], ['75%', '#2563eb', 'Good'], ['100%', '#16a34a', 'Strong']][v ? score : 0];
    bar.style.width = L[0]; bar.style.background = L[1]; text.textContent = L[2];
  }
  function wire(form, strict, message) {
    const fields = $$('input', form);
    fields.forEach(f => f.addEventListener('blur', () => check(f, strict)));
    fields.forEach(f => f.addEventListener('input', () => f.getAttribute('aria-invalid') === 'true' && check(f, strict)));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const results = fields.map(f => check(f, strict));
      if (results.includes(false)) return fields[results.indexOf(false)].focus();
      const btn = $('.btn', form); btn.disabled = true;
      setTimeout(() => { btn.disabled = false; form.reset(); meter(''); notify(message); }, 600); // demo only: no backend
    });
  }
  $('#su-pass').addEventListener('input', e => meter(e.target.value));
  wire($('#signupForm'), true, 'Account created successfully!');
  wire($('#loginForm'), false, 'Logged in successfully!');
})();
