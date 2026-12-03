/* Ythera Beauty Atelier — site script
   Prices, services, videos and FAQ live in data/*.json and are edited at /admin.
   This file loads them, then builds every page from them. */

const WA_NUMBER = '254740131544';
let GROUPS = [], REELS = [], FAQ = [];

const PERKS = [
  ['<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>','Quality service','Professional touch and unmatched elegance, every visit.'],
  ['<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>','Easy to find','Nyingi House, Shop G5B, opposite Mark Hotel, Kihunguro.'],
  ['<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>','Male manicure & pedicure','Grooming for gentlemen too, from KSh 500.'],
  ['<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>','Aftercare on WhatsApp','Tips for your lashes, nails and piercings whenever you need them.']
];

/* ---------- helpers ---------- */
const $ = id => document.getElementById(id);
const fmt = n => 'KSh ' + n.toLocaleString('en-KE');
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICON = {
  plus:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
  tick:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  x:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  heart:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
  muted:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>',
  sound:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  play:'<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
};

/* ---------- load content, then build the page ---------- */
function loadContent() {
  if (window.SITE_DATA) return Promise.resolve(window.SITE_DATA);   // single-file review copy
  const get = name => fetch('data/' + name + '.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(name + '.json ' + r.status); return r.json(); });
  return Promise.all(['services', 'videos', 'faq'].map(get))
    .then(([services, videos, faq]) => ({ services, videos, faq }));
}

loadContent().then(d => {
  GROUPS = (d.services.groups || []).map(g => ({ ...g, cat: g.slug }));
  REELS = d.videos.reels || [];
  FAQ = d.faq.faq || [];
  start();
}).catch(err => {
  console.error('Could not load site content', err);
  document.body.insertAdjacentHTML('afterbegin', '<p style="padding:14px;text-align:center;background:#fff">Sorry, part of the page did not load. Please refresh.</p>');
});

function start() {
GROUPS.forEach(g => g.items = (g.items || []).map(it => ({
  id: g.slug + ':' + it.name, name: it.name, price: Number(it.price) || 0, unit: it.unit || '', group: g.title, img: g.img })));
const ITEMS = Object.fromEntries(GROUPS.flatMap(g => g.items).map(i => [i.id, i]));
const BY_SLUG = Object.fromEntries(GROUPS.map(g => [g.slug, g]));
const minPrice = g => g.items.length ? Math.min(...g.items.map(i => i.price)) : 0;

/* ---------- static parts built from data ---------- */
$('cats').innerHTML = GROUPS.map(g => `
  <a class="cat" href="#${g.slug}">
    <div class="ph"><img src="${g.card}" alt="" loading="lazy"></div>
    <div class="body"><div><h3>${g.short === 'Brows' ? 'Eyebrows' : g.short}</h3><p>${g.blurb}</p></div><div class="from">FROM<b>${fmt(minPrice(g))}</b></div></div>
  </a>`).join('');

$('ddMenu').innerHTML = GROUPS.map(g => `<a href="#${g.slug}">${g.title}<small>from ${fmt(minPrice(g))}</small></a>`).join('');
$('mlinks').innerHTML = '<a href="#home">Home</a><a href="#services">Services &amp; prices</a>' +
  GROUPS.map(g => `<a class="sub" href="#${g.slug}">${g.title}</a>`).join('') +
  '<a href="#videos">Videos</a><a href="#studio">The studio</a><a href="#faq">Care &amp; FAQ</a><a href="#contact">Contact</a><a href="https://www.tiktok.com/@ytherabeautyatelier" target="_blank" rel="noopener">TikTok</a>';
$('fServices').innerHTML = GROUPS.map(g => `<li><a href="#${g.slug}">${g.title}</a></li>`).join('');

const perksHTML = PERKS.map(([p,h,t]) => `<div class="perk"><div class="ico"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${p}</svg></div><h4>${h}</h4><p>${t}</p></div>`).join('');
$('perksHome').innerHTML = perksHTML;
$('perksStudio').innerHTML = perksHTML;

$('faqList').innerHTML = FAQ.map(({ topic: k, q, a }) => `<details><summary><span><small>${k}</small>${q}</span><i>${ICON.plus}</i></summary><p>${a}</p></details>`).join('');
$('yr').textContent = new Date().getFullYear();

/* ---------- rate card ---------- */
let cat = 'All';
let cart = [];
try { const s = JSON.parse(localStorage.getItem('ythera-booking') || '[]'); if (Array.isArray(s)) cart = s.filter(id => ITEMS[id]); } catch (e) {}
const saveCart = () => { try { localStorage.setItem('ythera-booking', JSON.stringify(cart)); } catch (e) {} };

function renderChips() {
  $('chips').innerHTML = GROUPS.map(g =>
    `<a class="chip ${g.cat === cat ? 'on' : ''}" href="#${g.slug}">${g.short}</a>`
  ).join('');
}

function renderGrid() {
  const q = $('q').value.trim().toLowerCase();
  const sort = $('sort').value;
  const cards = GROUPS.filter(g => cat === 'All' || g.cat === cat).map(g => {
    let items = g.items.filter(i => !q || (i.name + ' ' + g.title).toLowerCase().includes(q));
    if (sort === 'lo') items = [...items].sort((a,b) => a.price - b.price);
    if (sort === 'hi') items = [...items].sort((a,b) => b.price - a.price);
    if (!items.length) return '';
    return `<article class="mcard">
      <div class="pill"><h3>${g.title}</h3>${ICON.heart}</div>
      <img class="ph" src="${g.img}" alt="" loading="lazy">
      ${items.map(i => {
        const on = cart.includes(i.id);
        return `<div class="mrow"><span class="nm">${esc(i.name)}${i.unit ? `<small>${i.unit}</small>` : ''}</span><span class="dots"></span><span class="pr">${fmt(i.price)}</span><button class="addb ${on ? 'on' : ''}" type="button" data-add="${esc(i.id)}" aria-pressed="${on}" aria-label="${on ? 'Remove' : 'Add'} ${esc(i.name)}">${on ? ICON.tick : ICON.plus}</button></div>`;
      }).join('')}
      ${g.note ? `<div class="mnote ${g.plain ? 'plain' : ''}">${g.note}</div>` : ''}
    </article>`;
  }).filter(Boolean);
  $('grid').classList.toggle('single', cards.length === 1);
  $('grid').innerHTML = cards.join('') || '<div class="empty">No services match your search. Try “gel”, “lashes” or “glam”.</div>';
}

function setCat(c) {
  cat = c;
  const g = GROUPS.find(x => x.cat === c);
  $('shopTitle').textContent = g ? g.title : 'Our services & rate card';
  $('shopSub').textContent = g ? g.sub : 'Everything we offer at the atelier.';
  renderChips();
  renderGrid();
}
$('q').addEventListener('input', renderGrid);
$('sort').addEventListener('change', renderGrid);

/* ---------- booking ---------- */
function toggleItem(id) {
  const k = cart.indexOf(id);
  if (k > -1) { cart.splice(k, 1); toast('Removed from booking'); }
  else { cart.push(id); toast(ITEMS[id].name + ' added to booking'); bump(); }
  sync();
}
function bump() { const n = $('count'); n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }

function sync() {
  saveCart();
  renderGrid();
  const rows = cart.map(id => ITEMS[id]);
  const total = rows.reduce((a, r) => a + r.price, 0);
  $('count').textContent = rows.length;
  $('items').innerHTML = rows.length
    ? rows.map(r => `<div class="li"><img src="${r.img}" alt=""><div><b>${esc(r.name)}</b><small>${r.group}${r.unit === 'per person' ? ' · per person' : ''}</small></div><span class="pr">${fmt(r.price)}</span><button class="rm" type="button" data-rm="${esc(r.id)}" aria-label="Remove ${esc(r.name)}">${ICON.x}</button></div>`).join('')
    : `<div class="dempty"><span class="script">Nothing yet</span>Tap + next to a service on the rate card to start your booking.<br><a class="btn btn-ghost" href="#services">Browse services</a></div>`;
  $('tot').textContent = fmt(total);
  $('mbarN').textContent = rows.length + (rows.length === 1 ? ' service selected' : ' services selected');
  $('mbarT').textContent = fmt(total);
  $('mbar').classList.toggle('show', rows.length > 0);
  updateWhatsApp(rows, total);
}

function updateWhatsApp(rows, total) {
  rows = rows || cart.map(id => ITEMS[id]);
  total = total ?? rows.reduce((a, r) => a + r.price, 0);
  const name = $('nm').value.trim(), when = $('dt').value.trim();
  let msg = "Hello Ythera Beauty Atelier, I'd like to book:\n" +
    (rows.length ? rows.map(r => `• ${r.name} – ${fmt(r.price)}${r.unit === 'per person' ? ' per person' : ''}`).join('\n') : '• (service to discuss)') +
    `\nEstimated total: ${fmt(total)}`;
  if (name) msg += `\nName: ${name}`;
  if (when) msg += `\nPreferred time: ${when}`;
  $('waBtn').href = `https://wa.me/${WA_NUMBER}?text=` + encodeURIComponent(msg);
}
['nm','dt'].forEach(id => $(id).addEventListener('input', () => updateWhatsApp()));

function openCart(open) {
  document.body.classList.toggle('cart-open', open);
  $('drawer').setAttribute('aria-hidden', String(!open));
  if (open) setTimeout(() => $('closeCart').focus(), 60);
}
$('openCart').onclick = () => openCart(true);
$('mbarBtn').onclick = () => openCart(true);
$('closeCart').onclick = () => openCart(false);
$('scrim').onclick = () => openCart(false);

document.addEventListener('click', e => {
  const add = e.target.closest('[data-add]');
  if (add) { toggleItem(add.dataset.add); return; }
  const rm = e.target.closest('[data-rm]');
  if (rm) { cart = cart.filter(x => x !== rm.dataset.rm); sync(); return; }
  if (e.target.closest('.drawer a[href^="#"]')) openCart(false);
});

/* ---------- printed rate card lightbox ---------- */
$('openCardImg').onclick = () => $('lightbox').classList.add('on');
$('closeLb').onclick = () => $('lightbox').classList.remove('on');
$('lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') $('lightbox').classList.remove('on'); });

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { openCart(false); $('lightbox').classList.remove('on'); closeNav(); }
});

/* ---------- mobile menu ---------- */
function closeNav() { document.body.classList.remove('nav-open'); $('menuBtn').setAttribute('aria-expanded', 'false'); }
$('menuBtn').onclick = () => { const o = document.body.classList.toggle('nav-open'); $('menuBtn').setAttribute('aria-expanded', String(o)); };
$('mlinks').addEventListener('click', e => { if (e.target.closest('a')) closeNav(); });

/* ---------- videos ---------- */
$('reels').innerHTML = REELS.map(({ video, poster, title: t, sub: s, offer }) => `
  <div class="reel">
    <div class="v" data-reel role="button" tabindex="0" aria-label="Play or pause: ${t}">
      <video src="${video}" poster="${poster || ''}" muted loop playsinline preload="none"></video>
      ${offer ? '<span class="badge">On offer</span>' : ''}
      <div class="play"><i>${ICON.play}</i></div>
      <button class="snd" type="button" aria-label="Turn sound on">${ICON.muted}</button>
    </div>
    <h4>${t}</h4><p>${s}</p>
  </div>`).join('');

const vids = [...document.querySelectorAll('.reel video')];
vids.forEach(v => {
  v.addEventListener('play', () => v.parentElement.classList.add('playing'));
  v.addEventListener('pause', () => v.parentElement.classList.remove('playing'));
});
const reelObserver = new IntersectionObserver(entries => entries.forEach(e => {
  const v = e.target;
  if (e.isIntersecting && !reduceMotion && !v.dataset.user && v.closest('.view.on')) v.play().catch(() => {});
  else if (!e.isIntersecting) v.pause();
}), { threshold: .6 });
vids.forEach(v => reelObserver.observe(v));

function tapReel(box) {
  const v = box.querySelector('video');
  v.dataset.user = '1';
  if (v.paused) v.play().catch(() => {}); else v.pause();
}
$('reels').addEventListener('click', e => {
  const s = e.target.closest('.snd');
  if (s) {
    const v = s.parentElement.querySelector('video'), turnOn = v.muted;
    vids.forEach(x => x.muted = true);
    document.querySelectorAll('.snd').forEach(b => { b.innerHTML = ICON.muted; b.setAttribute('aria-label', 'Turn sound on'); });
    if (turnOn) { v.muted = false; s.innerHTML = ICON.sound; s.setAttribute('aria-label', 'Mute'); v.play().catch(() => {}); }
    return;
  }
  const box = e.target.closest('[data-reel]');
  if (box) tapReel(box);
});
$('reels').addEventListener('keydown', e => {
  const box = e.target.closest('[data-reel]');
  if (box && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tapReel(box); }
});

/* ---------- copy number ---------- */
$('copyBtn').onclick = () => {
  const done = () => toast('Number copied: 0740 131 544');
  if (navigator.clipboard) navigator.clipboard.writeText('0740131544').then(done, () => toast('Our number: 0740 131 544'));
  else toast('Our number: 0740 131 544');
};

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- pages (hash routing) ---------- */
const VIEWS = ['home','services','videos','studio','faq','contact'];
const PAGE_TITLES = { services:'Services & prices', videos:'Videos', studio:'The studio', faq:'Care & FAQ', contact:'Contact' };

function route() {
  let v = (location.hash || '#home').slice(1);
  if (!VIEWS.includes(v) && !BY_SLUG[v]) v = 'home';
  const view = BY_SLUG[v] ? 'services' : v;
  if (view === 'services') setCat(BY_SLUG[v] ? BY_SLUG[v].cat : 'All');

  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.dataset.view === view));
  document.querySelectorAll('.links a, .mlinks a, .ddm a').forEach(a => {
    const href = a.getAttribute('href');
    a.classList.toggle('on', href === '#' + v || (view === 'services' && a.dataset.parent === 'services'));
  });
  document.querySelectorAll('.view:not(.on) video').forEach(x => x.pause());
  if (view === 'videos') setTimeout(() => vids.forEach(x => { reelObserver.unobserve(x); reelObserver.observe(x); }), 50);

  closeNav();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  window.scrollTo({ top: 0, behavior: 'instant' });

  const sub = BY_SLUG[v] ? BY_SLUG[v].title : PAGE_TITLES[view];
  document.title = (sub ? sub + ' · ' : '') + 'Ythera Beauty Atelier';
}
window.addEventListener('hashchange', route);

sync();
route();
}
