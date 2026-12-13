const root = document.documentElement;
const menu = document.querySelector('button.menu');
const nav = document.querySelector('#nav');
const theme = document.querySelector('#theme');
const motion = document.querySelector('#motion');
const book = document.querySelector('.book');
const role = document.querySelector('#role');
const sheet = book.querySelector('.sheet');
const roles = ['Full-Stack Developer', 'AI App Builder', 'Python Developer', 'Java Developer'];
let roleIndex = 0;
let roleTimer;
let flipping = false;

function remember(key, value) {
  try {
    localStorage.setItem('sudheesh-' + key, value);
  } catch { /* Storage is optional when opened from disk. */ }
}
function preference(key) {
  try {
    return localStorage.getItem('sudheesh-' + key);
  } catch { return null; }
}
function setTheme(value) {
  root.dataset.theme = value;
  const label = value === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  theme.setAttribute('aria-label', label);
  theme.title = label;
  document.querySelector('meta[name="theme-color"]').content = value === 'dark' ? '#0c0c0d' : '#f6f4ee';
  window.dispatchEvent(new Event('artchange'));
}
setTheme(preference('theme') === 'light' ? 'light' : 'dark');
theme.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  if (root.dataset.motion === 'on') {
    theme.animate([{transform:'translateY(0)'},{transform:'translateY(20px)',offset:.25},{transform:'translateY(-5px)',offset:.7},{transform:'translateY(0)'}],{duration:480});
  }
  setTheme(next);
  remember('theme',next);
});

const poster = document.querySelector('.poster');
const lettering = poster.querySelector('span');
function fitPoster() {
  const width = poster.clientWidth / (lettering.offsetWidth - 5);
  const height = poster.clientHeight / (lettering.offsetHeight - 8);
  lettering.style.transform = 'scale(' + width + ',' + height + ') translate(-2px,-8px)';
  poster.classList.add('ready');
}
document.fonts.ready.then(fitPoster);
new ResizeObserver(fitPoster).observe(poster);

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click',() => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

function restartRoles() {
  clearInterval(roleTimer);
  if (root.dataset.motion === 'on' && !document.hidden) {
    roleTimer = setInterval(() => {
      if (book.getBoundingClientRect().bottom > 0 && !book.matches(':hover, :focus-visible')) flip();
    }, 4600);
  }
}
async function flip() {
  if (flipping) return;
  flipping = true;
  const animate = root.dataset.motion === 'on' && sheet.animate;
  if (animate) {
    await sheet.animate([{transform:'rotateX(0)'},{transform:'rotateX(90deg)'}], {duration:220,easing:'ease-in'}).finished;
  }
  roleIndex = (roleIndex + 1) % roles.length;
  role.textContent = roles[roleIndex];
  book.setAttribute('aria-label', roles[roleIndex] + '. Show next role');
  if (animate) {
    await sheet.animate([{transform:'rotateX(-90deg)'},{transform:'rotateX(4deg)',offset:.75},{transform:'rotateX(0)'}], {duration:365,easing:'ease-out'}).finished;
  }
  flipping = false;
}
book.addEventListener('click',() => { flip(); restartRoles(); });
document.addEventListener('visibilitychange',restartRoles);

function setMotion(on) {
  root.dataset.motion = on ? 'on' : 'off';
  motion.setAttribute('aria-pressed',String(on));
  document.querySelector('#motion-label').textContent = on ? 'Motion on' : 'Motion off';
  restartRoles();
  window.dispatchEvent(new Event('artchange'));
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const savedMotion = preference('motion');
setMotion(savedMotion ? savedMotion === 'on' : !reduced.matches);
reduced.addEventListener('change', () => setMotion(!reduced.matches));
motion.addEventListener('click', () => {
  setMotion(root.dataset.motion !== 'on');
  remember('motion',root.dataset.motion);
});

const dialog = document.querySelector('dialog');
// Re-arm the entrance only after returning above the project section.
const featured = document.querySelector('.featured');
const doors = featured.querySelector('.doors');
if ('IntersectionObserver' in window) {
  const entrance = new IntersectionObserver(([entry]) => {
    if (entry.boundingClientRect.top >= window.innerHeight - 1) {
      doors.classList.remove('open');
      doors.classList.add('ready');
    } else if (entry.intersectionRatio >= .2 || entry.boundingClientRect.top <= 0) {
      doors.classList.add('open');
    }
  }, {threshold:[0,.2]});
  if (featured.getBoundingClientRect().top >= window.innerHeight) doors.classList.add('ready');
  entrance.observe(featured);
}
document.querySelectorAll('.project').forEach(project => {
  project.querySelector('button').addEventListener('click', () => {
    document.querySelector('#case-name').textContent = project.querySelector('h3').textContent;
    document.querySelector('#case-cover').replaceChildren(project.querySelector('.scene').cloneNode(true));
    document.querySelector('#details').replaceChildren(
      project.querySelector('template').content.cloneNode(true),
      project.querySelector('.tags').cloneNode(true)
    );
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});
dialog.querySelector('.close').addEventListener('click',() => dialog.close());
dialog.addEventListener('click',e => {
  if (e.target === dialog) dialog.close();
});

const address = document.querySelector('.email-line a');
const copyStatus = document.querySelector('#copy-status');
let copyTimer;
document.querySelector('#copy').addEventListener('click',async () => {
  try {
    await navigator.clipboard.writeText(address.textContent.trim());
    copyStatus.textContent = 'Email copied';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(address);
    copyStatus.textContent = 'Address selected. Copy it with your device’s copy command.';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => copyStatus.textContent = '',3500);
});
