// Helpers
const $  = (s, c=document) => c.querySelector(s);
const $$ = (s, c=document) => [...c.querySelectorAll(s)];

const track = $('#track');
const slides = $$('.slide', track);
const navLinks = $$('.nav-link');
const indicator = $('.nav-indicator');
const dots = $$('.dot');
const prevBtn = $('.prev');
const nextBtn = $('.next');

let index = 0;
const clamp = (n,min,max)=>Math.max(min,Math.min(n,max));

function goTo(i,{announce=true}={}){
  index = clamp(i,0,slides.length-1);
  if (track) track.style.transform = `translateX(${-index*100}%)`;

  // active states
  navLinks.forEach(b=>b.classList.toggle('is-active', +b.dataset.slide===index));
  moveIndicator();

  dots.forEach((d,di)=>{
    d.classList.toggle('is-active', di===index);
    d.setAttribute('aria-selected', di===index?'true':'false');
  });

  if(announce && track){
    track.setAttribute('aria-live','polite');
    setTimeout(()=>track.removeAttribute('aria-live'),300);
  }
}

function moveIndicator(){
  const active = $('.nav-link.is-active');
  if(!active || !indicator) return;
  const {left,width} = active.getBoundingClientRect();
  const parentLeft = active.parentElement.getBoundingClientRect().left;
  indicator.style.left = `${left - parentLeft}px`;
  indicator.style.width = `${width}px`;
}

// nav clicks
navLinks.forEach(btn=>btn.addEventListener('click',()=>goTo(+btn.dataset.slide)));

// dots
dots.forEach(dot=>dot.addEventListener('click',()=>goTo(+dot.dataset.slide)));

// arrows (null-safe)
prevBtn?.addEventListener('click',()=>goTo(index-1));
nextBtn?.addEventListener('click',()=>goTo(index+1));

// keyboard
window.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight') goTo(index+1);
  if(e.key==='ArrowLeft')  goTo(index-1);
});

// keep indicator aligned
window.addEventListener('resize',moveIndicator);
window.addEventListener('load',()=>{ goTo(0,{announce:false}); });

// ---- Swipe / Drag (direction-correct) ----
let startX=0, active=false;
const down = x => { active=true; startX=x; };
const move = x => {
  if(!active || !track) return;
  const dx = x-startX;
  track.style.transition='none';
  track.style.transform = `translateX(calc(${-index*100}% + ${dx/2}px))`; // follow finger
};
const up = x => {
  if(!active) return;
  active=false; if (track) track.style.transition='';
  const dx = x-startX;
  const TH=60; // threshold
  if(dx <= -TH) goTo(index+1);     // swipe left => next
  else if(dx >= TH) goTo(index-1); // swipe right => prev
  else goTo(index);
};

track?.addEventListener('pointerdown',e=>down(e.clientX));
window.addEventListener('pointermove',e=>move(e.clientX));
window.addEventListener('pointerup',  e=>up(e.clientX));
track?.addEventListener('pointercancel',e=>up(e.clientX));
track?.addEventListener('pointerleave', e=>up(e.clientX));
track?.addEventListener('dragstart', e=>e.preventDefault());

// fonts may load later
document.fonts?.ready?.then(moveIndicator);

/* ================= THEME LOGIC ================= */
const themeToggle = $('#themeToggle');
const root = document.documentElement;

function getSystemPreference(){
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function applyTheme(t){
  root.setAttribute('data-theme', t);
  // button icon/text
  if(themeToggle){
    themeToggle.textContent = t === 'light' ? '☀️' : '🌙';
    themeToggle.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
  }
}

function initTheme(){
  const saved = localStorage.getItem('theme');
  const initial = saved || getSystemPreference() || 'dark';
  applyTheme(initial);
}

themeToggle?.addEventListener('click', ()=>{
  const current = root.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('theme', next);
});

// react to system changes too
window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change', e=>{
  const saved = localStorage.getItem('theme');
  if(!saved){ // only auto-switch if user hasn't chosen
    applyTheme(e.matches ? 'light' : 'dark');
  }
});

initTheme();
