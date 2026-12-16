const menu = document.querySelector('aside details');
const compact = matchMedia('(max-width:900px)');
function setMenu() { menu.open = !compact.matches; }
setMenu();
compact.addEventListener('change', setMenu);
const entries = [...menu.querySelectorAll('a')];
const chapters = entries.map(link => document.querySelector(link.hash));
menu.addEventListener('click', event => {
  if (compact.matches && event.target.closest('a')) menu.open = false;
});

let current = -1;
function highlight() {
  const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const index = end ? chapters.length - 1 :
    chapters.reduce((active, chapter, i) => chapter.getBoundingClientRect().top <= 105 ? i : active, 0);
  if (index === current) return;
  entries[current]?.removeAttribute('aria-current');
  entries[index].setAttribute('aria-current','location');
  current = index;
}
window.addEventListener('scroll', highlight, {passive:true});
highlight();

const dialog = document.querySelector('dialog');
const viewer = dialog.querySelector('.viewer');
const photo = viewer.querySelector('img');
const zoom = dialog.querySelector('#zoom');
function toggleZoom() {
  zoom.textContent = viewer.classList.toggle('full') ? '适应屏幕' : '放大';
}
photo.onclick = zoom.onclick = toggleZoom;
dialog.querySelector('#close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
for (const link of document.querySelectorAll('figure a')) {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    photo.src = link.href;
    photo.alt = link.firstElementChild.alt;
    dialog.querySelector('strong').textContent = link.closest('section').querySelector('.tag').textContent + ' · ' + photo.alt;
    viewer.classList.remove('full');
    zoom.textContent = '放大';
    dialog.showModal();
    viewer.scrollTo(0,0);
  });
}
