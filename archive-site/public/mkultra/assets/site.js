'use strict';

const wheel = document.querySelector('.source-wheel');
const controls = wheel.querySelector('.wheel-controls');
const rotor = wheel.querySelector('.rotor');
const sourceLink = wheel.querySelector('.wheel-center');
const wheelTitle = wheel.querySelector('.wheel-title');
const caption = wheel.querySelector('.wheel-caption');
const wheelItems = window.wheelSources;
let position = 0;
function stepSource(delta) {
  position += delta;
  const index = (position % wheelItems.length + wheelItems.length) % wheelItems.length;
  const source = wheelItems[index];
  rotor.style.transform = 'rotate('+(-position*360/wheelItems.length)+'deg)';
  wheelTitle.textContent = source.title;
  sourceLink.href = source.url;
  sourceLink.setAttribute('aria-label','Open '+source.title);
  caption.textContent = source.summary;
  wheel.querySelectorAll('.wheel-label').forEach((label,i) => label.classList.toggle('selected',i===index));
}
controls.hidden=false;
stepSource(0);
controls.addEventListener('click',event=>{
  const button=event.target.closest('[data-step]');
  if (button) stepSource(Number(button.dataset.step));
});
wheel.querySelector('.dial').addEventListener('click',event=>{
  const label=event.target.closest('[data-stop]');
  if (!label) return;
  const length=wheelItems.length;
  const current=(position % length+length)%length;
  let delta=(Number(label.dataset.stop)-current+length)%length;
  if (delta>length/2) delta-=length;
  stepSource(delta);
});
wheel.addEventListener('keydown',event=>{
  if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
    event.preventDefault();
    stepSource(event.key==='ArrowRight' ? 1 : -1);
  }
});

const menu=document.querySelector('.mobile-menu');
if (menu) {
  document.addEventListener('click',event=>{if (menu.open && !menu.contains(event.target)) menu.open=false;});
  document.addEventListener('keydown',event=>{
    if (menu.open && event.key==='Escape') {menu.open=false;menu.querySelector('summary').focus();}
  });
  menu.addEventListener('focusout',event=>{if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open=false;});
}

const returnLink=document.querySelector('[data-return]');
if (returnLink) {
  const params = new URLSearchParams(location.hash.slice(1));
  const from = params.get('from');
  if (['finds','leads','search'].includes(from)) {
    const saved = new URLSearchParams();
    for (const key of ['q','sort','type']) if (params.get(key)) saved.set(key,params.get(key));
    const separator = location.protocol === 'file:' ? '#' : '?';
    returnLink.href = '../'+from+'.html'+(saved.size ? separator+saved : '');
    returnLink.textContent = from==='search' ? 'Back to search results' : from==='leads' ? 'Back to open leads' : 'Back to finds';
  }
}

if (document.querySelector('.front-search')) {
  const frontInput=document.getElementById('front-query');
  document.addEventListener('keydown',event=>{
    if (event.key==='/' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.target.closest('input,textarea,select,[contenteditable="true"]')) {
      event.preventDefault();
      frontInput.focus();
    }
  });
}

// Source links in the captions also work without the enlarged view.
const scanLinks = document.querySelectorAll('.scan-link, .enlarge-scan');
if (scanLinks.length && typeof HTMLDialogElement !== 'undefined') {
  const dialog = document.createElement('dialog');
  dialog.className = 'scan-dialog';
  dialog.setAttribute('aria-labelledby', 'excerpt-title');
  dialog.innerHTML = '<header><h2 id="excerpt-title"></h2><button type="button" class="close-excerpt" autofocus>Close</button></header><div class="scan-scroll" tabindex="0" aria-label="Enlarged document image"></div><div class="dialog-actions"><button type="button" class="zoom-excerpt" aria-pressed="false">Actual size</button><label class="highlight-switch"><input type="checkbox" checked> Show highlights</label><a>Full document</a></div>';
  const surface = dialog.querySelector('.scan-scroll');
  const zoom = dialog.querySelector('.zoom-excerpt');
  const highlightControl = dialog.querySelector('.highlight-switch');
  const highlight = highlightControl.querySelector('input');
  let opener, pageHighlights;
  document.body.append(dialog);

  scanLinks.forEach(link => {
    const scan = link.querySelector('.marked-scan') || link.querySelector('img');
    const title = link.dataset.title || 'Document excerpt';
    const source = link.closest('figure').querySelector('figcaption a');
    const comparison = link.closest('.comparison');
    link.setAttribute('aria-haspopup', 'dialog');
    if (!comparison) {
      link.classList.add('expand-excerpt');
      link.setAttribute('aria-label', 'Enlarge document excerpt');
      const hint = document.createElement('span');
      hint.className = 'expand-label';
      hint.textContent = 'Enlarge';
      link.append(hint);
    }
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      pageHighlights = comparison?.querySelector('input');
      highlightControl.hidden = !pageHighlights;
      highlight.checked = pageHighlights?.checked ?? true;
      surface.replaceChildren(scan.cloneNode(true));
      dialog.querySelector('h2').textContent = title;
      dialog.querySelector('.dialog-actions a').href = source.href;
      dialog.showModal();
      document.documentElement.classList.add('modal-open');
      const image = surface.querySelector('img');
      const sizeControls = () => {
        surface.style.setProperty('--scan-width', image.naturalWidth + 'px');
        zoom.hidden = image.naturalWidth <= surface.clientWidth;
      };
      if (image.complete) sizeControls();
      else image.addEventListener('load', sizeControls, {once:true});
    });
  });
  highlight.addEventListener('change', () => { if (pageHighlights) pageHighlights.checked = highlight.checked; });
  zoom.addEventListener('click', () => {
    const enlarged = surface.classList.toggle('actual-size');
    zoom.setAttribute('aria-pressed', String(enlarged));
    zoom.textContent = enlarged ? 'Fit to width' : 'Actual size';
  });
  dialog.querySelector('.close-excerpt').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('modal-open');
    surface.classList.remove('actual-size');
    surface.scrollTo(0,0);
    zoom.textContent = 'Actual size';
    zoom.setAttribute('aria-pressed', 'false');
    opener.focus({preventScroll:true});
  });
}
