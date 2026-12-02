(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Footer year */
  $('#year').textContent = new Date().getFullYear();

  /* Mobile menu */
  const menuBtn = $('#menuBtn');
  const navLinks = $('#navLinks');
  const setMenu = (open) => {
    navLinks.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuBtn.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  };
  menuBtn.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  $$('a', navLinks).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* Nav border + back-to-top visibility */
  const nav = $('#nav');
  const toTop = $('#toTop');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 10);
    toTop.classList.toggle('show', window.scrollY > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  /* Highlight current section in nav */
  const links = $$('a', navLinks);
  const sections = links.map((a) => $(a.getAttribute('href')));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => s && io.observe(s));
  }

  /* Typing animation */
  const typed = $('#typed');
  const phrases = ['software development', 'web development', 'database management', 'graphic design', 'solving problems'];
  if (reduceMotion) {
    typed.textContent = phrases[0];
  } else {
    let p = 0, i = 0, deleting = false;
    const tick = () => {
      const word = phrases[p];
      i += deleting ? -1 : 1;
      typed.textContent = word.slice(0, i);
      let delay = deleting ? 40 : 85;
      if (!deleting && i === word.length) { deleting = true; delay = 1500; }
      else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 350; }
      setTimeout(tick, delay);
    };
    tick();
  }

  /* Contact form: validate, then open the visitor's email app */
  const form = $('#contactForm');
  const note = $('#formNote');
  const RECIPIENT = 'fathimasima2004@gmail.com';
  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Enter your name (at least 2 characters).'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address, like name@example.com.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Write a message of at least 10 characters.')
  };
  const check = (field) => {
    const input = form.elements[field];
    const msg = rules[field](input.value);
    $('#' + field + 'Err').textContent = msg;
    input.classList.toggle('invalid', Boolean(msg));
    input.setAttribute('aria-invalid', String(Boolean(msg)));
    return !msg;
  };
  Object.keys(rules).forEach((f) => form.elements[f].addEventListener('blur', () => check(f)));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) {
      note.textContent = 'Fix the highlighted fields and try again.';
      const firstBad = $('.invalid', form);
      if (firstBad) firstBad.focus();
      return;
    }
    const { name, email, message } = form.elements;
    const subject = encodeURIComponent('Portfolio enquiry from ' + name.value.trim());
    const body = encodeURIComponent(message.value.trim() + '\n\nFrom: ' + name.value.trim() + ' (' + email.value.trim() + ')');
    window.location.href = 'mailto:' + RECIPIENT + '?subject=' + subject + '&body=' + body;
    note.textContent = 'Your email app should open with the message ready to send.';
    form.reset();
  });
})();
