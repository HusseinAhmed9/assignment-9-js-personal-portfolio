var root = document.documentElement;
function $(s) { return document.querySelector(s); }
function $$(s) { return Array.from(document.querySelectorAll(s)); }

// 1) Active navbar link follows the scroll position
var links = $$('.nav-links a[href^="#"]');
var sections = links.map(function (a) { return $(a.getAttribute('href')); });
function onScroll() {
  var current = 0;
  sections.forEach(function (s, i) {
    if (s && s.getBoundingClientRect().top <= 120) current = i;
  });
  if (innerHeight + scrollY >= root.scrollHeight - 5) current = links.length - 1;
  links.forEach(function (a, i) { a.classList.toggle('active', i === current); });

  // 6) Show the scroll-to-top button
  var hide = scrollY < 400;
  $('#scroll-to-top').classList.toggle('opacity-0', hide);
  $('#scroll-to-top').classList.toggle('invisible', hide);
}
addEventListener('scroll', onScroll);
$('#scroll-to-top').addEventListener('click', function () {
  scrollTo({ top: 0, behavior: 'smooth' });
});

// 2) Dark / light mode
if (localStorage.getItem('theme') === 'light') root.classList.remove('dark');
$('#theme-toggle-button').addEventListener('click', function () {
  var dark = root.classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
});

// 3) Portfolio tabs
var tabs = $$('.portfolio-filter');
var onClasses = ['active', 'bg-linear-to-r', 'from-primary', 'to-secondary', 'text-white'];
var offClasses = ['bg-white', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300', 'border', 'border-slate-300', 'dark:border-slate-700'];
tabs.forEach(function (tab) {
  tab.addEventListener('click', function () {
    tabs.forEach(function (t) {
      var active = t === tab;
      onClasses.forEach(function (c) { t.classList.toggle(c, active); });
      offClasses.forEach(function (c) { t.classList.toggle(c, !active); });
      t.setAttribute('aria-pressed', active);
    });
    var filter = tab.dataset.filter;
    $$('.portfolio-item').forEach(function (item) {
      item.style.display = filter === 'all' || item.dataset.category === filter ? '' : 'none';
    });
  });
});

// 4) Testimonials carousel (RTL: moving forward means a positive translate)
var track = $('#testimonials-carousel');
var cards = $$('.testimonial-card');
var dots = $$('.carousel-indicator');
var index = 0;
function perView() { return innerWidth >= 1024 ? 3 : innerWidth >= 640 ? 2 : 1; }
function goTo(i) {
  var max = cards.length - perView();
  index = i > max ? 0 : i < 0 ? max : i;
  track.style.transform = 'translateX(' + index * cards[0].offsetWidth + 'px)';
  dots.forEach(function (dot, n) {
    dot.style.display = n <= max ? '' : 'none';
    dot.style.backgroundColor = n === index ? 'var(--color-accent)' : '';
    dot.setAttribute('aria-selected', n === index);
  });
}
// phones need more dots than the desktop layout has
while (dots.length < cards.length) {
  var dot = dots[1].cloneNode();
  dot.dataset.index = dots.length;
  dots[0].parentElement.appendChild(dot);
  dots.push(dot);
}
dots[0].classList.remove('bg-accent');
dots[0].classList.add('dark:bg-slate-600');
dots.forEach(function (d, n) { d.addEventListener('click', function () { goTo(n); }); });
$('#next-testimonial').addEventListener('click', function () { goTo(index + 1); });
$('#prev-testimonial').addEventListener('click', function () { goTo(index - 1); });
addEventListener('resize', function () { goTo(0); });

// 5) Settings sidebar: fonts and colors
var sidebar = $('#settings-sidebar');
function openSidebar(open) {
  sidebar.classList.toggle('translate-x-full', !open);
  sidebar.setAttribute('aria-hidden', !open);
  $('#settings-toggle').setAttribute('aria-expanded', open);
}
$('#settings-toggle').addEventListener('click', function (e) {
  e.stopPropagation();
  openSidebar(sidebar.classList.contains('translate-x-full'));
});
$('#close-settings').addEventListener('click', function () { openSidebar(false); });
document.addEventListener('click', function (e) {
  if (!sidebar.contains(e.target)) openSidebar(false);
});

function setFont(name) {
  document.body.classList.remove('font-alexandria', 'font-tajawal', 'font-cairo');
  document.body.classList.add('font-' + name);
  $$('.font-option').forEach(function (b) {
    var active = b.dataset.font === name;
    b.classList.toggle('active', active);
    b.classList.toggle('border-primary', active);
    b.setAttribute('aria-checked', active);
  });
  localStorage.setItem('font', name);
}
$$('.font-option').forEach(function (b) {
  b.addEventListener('click', function () { setFont(b.dataset.font); });
});

var palettes = [
  ['#6366f1', '#8b5cf6', '#ec4899'], ['#ec4899', '#f43f5e', '#f97316'],
  ['#10b981', '#14b8a6', '#06b6d4'], ['#3b82f6', '#06b6d4', '#8b5cf6'],
  ['#f97316', '#f59e0b', '#ef4444'], ['#ef4444', '#f43f5e', '#ec4899'],
  ['#8b5cf6', '#a855f7', '#d946ef'], ['#0ea5e9', '#6366f1', '#14b8a6']
];
var names = ['primary', 'secondary', 'accent'];
function setColors(i) {
  names.forEach(function (n, k) { root.style.setProperty('--color-' + n, palettes[i][k]); });
  $$('#theme-colors-grid button').forEach(function (b, n) {
    b.classList.toggle('selected', n === i);
  });
  localStorage.setItem('palette', i);
}
palettes.forEach(function (p, i) {
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'color-option';
  b.setAttribute('aria-label', 'لون ' + (i + 1));
  b.style.background = 'linear-gradient(135deg,' + p[0] + ',' + p[1] + ')';
  b.addEventListener('click', function () { setColors(i); });
  $('#theme-colors-grid').appendChild(b);
});
$('#reset-settings').addEventListener('click', function () {
  setFont('tajawal');
  setColors(0);
});

setFont(localStorage.getItem('font') || 'tajawal');
setColors(Number(localStorage.getItem('palette')) || 0);
goTo(0);
onScroll();
