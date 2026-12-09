'use strict';

const directory = document.querySelector('[data-list]');
const section = directory.dataset.list;
const input = document.getElementById('record-query');
const order = document.getElementById('order');
const scope = document.getElementById('scope');
const list = document.getElementById('matches');
const count = document.getElementById('count');
const reset = document.getElementById('reset');
const defaultSort = order.value;
const collator = new Intl.Collator('en', {sensitivity:'base', numeric:true});

function normalize(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/ø/g,'o').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();
}

const candidates = window.registerRecords.filter(record => {
  return section === 'search' || record.type === (section === 'finds' ? 'Find' : 'Open lead');
}).map(record => ({
  ...record,
  numbers:(record.file || '').match(/\d+/g) || [],
  name:normalize(record.title),
  topic:normalize(record.summary + ' ' + record.keywords),
  text:normalize([record.title,record.summary,record.keywords,record.extra,record.type,record.date || ''].join(' '))
}));

function queryParts(text) {
  const projects = [];
  const rest = text.replace(/\b(?:sp|sub[\s-]*project)\s*[-#:]?\s*0*(\d+)\b/gi, (_,id) => {
    projects.push(String(Number(id)));
    return ' ';
  });
  const words = normalize(rest).split(' ').filter(Boolean);
  if (words.length === 1 && !projects.length && /^\d{1,3}$/.test(words[0])) {
    projects.push(String(Number(words.pop())));
  }
  return {projects, words};
}

function relevance(record, query) {
  if (!query.projects.every(id=>record.numbers.includes(id))) return -1;
  if (!query.words.every(word=>record.text.includes(word))) return -1;
  let score = query.projects.length ? 20 : 0;
  const phrase = query.words.join(' ');
  if (phrase && record.name.includes(phrase)) score += 12;
  for (const word of query.words) {
    if (record.name.includes(word)) score += 6;
    if (record.topic.includes(word)) score += 2;
  }
  return score;
}

function compareEntries(a,b) {
  const x=a.record, y=b.record;
  let primary=0;
  switch (order.value) {
    case 'newest': primary=y.date.localeCompare(x.date); break;
    case 'oldest': primary=x.date.localeCompare(y.date); break;
    case 'number': primary=Number(x.numbers[0] ?? Number.MAX_SAFE_INTEGER) - Number(y.numbers[0] ?? Number.MAX_SAFE_INTEGER); break;
    case 'title': primary=collator.compare(x.title,y.title); break;
    case 'match': primary=b.score-a.score; break;
  }
  return primary || (x.rank ?? Number.MAX_SAFE_INTEGER) - (y.rank ?? Number.MAX_SAFE_INTEGER) || collator.compare(x.title,y.title);
}

const rows = new Map([...list.querySelectorAll('.result')].map(link=>[link.getAttribute('href'),link.closest('li')]));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let resultAnimations = [];
function render(animate = false) {
  const query=queryParts(input.value);
  const matches = candidates.filter(record=>!scope?.value || scope.value===record.type)
    .map(record=>({record,score:relevance(record,query)})).filter(({score})=>score>=0).sort(compareEntries);
  const positions = new Map();
  for (const animation of resultAnimations) animation.cancel();
  resultAnimations=[];
  if (animate && !reducedMotion.matches) {
    for (const row of list.children) positions.set(row,row.getBoundingClientRect().top);
  }
  const origin = filterParams();
  origin.set('from',section);
  const visible = matches.map(({record})=>{
    const row = rows.get(record.url);
    if (record.file) row.querySelector('a').href = record.url + '#' + origin;
    return row;
  });
  list.replaceChildren(...visible);
  if (positions.size) {
    for (const row of visible) {
      const delta=positions.get(row)-row.getBoundingClientRect().top;
      if (delta) resultAnimations.push(row.animate([{transform:'translateY('+delta+'px)'},{transform:'translateY(0)'}],{duration:230,easing:'cubic-bezier(.2,.7,.25,1)'}));
    }
  }
  const noun=section==='finds' ? 'find' : section==='leads' ? 'lead' : 'result';
  count.textContent = matches.length ? matches.length+' '+noun+(matches.length===1?'':'s') : 'No matches. Try a surname, a place or a different subproject number.';
  reset.hidden = !input.value && !scope?.value && order.value===defaultSort;
}

function applyState() {
  const params=new URLSearchParams(location.hash ? location.hash.slice(1) : location.search);
  input.value=params.get('q') || '';
  for (const [control,key] of [[scope,'type'],[order,'sort']]) {
    if (!control) continue;
    const value=params.get(key);
    control.value=[...control.options].some(option=>option.value===value) ? value : control.options[0].value;
  }
  render();
}

function filterParams() {
  const params = new URLSearchParams();
  if (input.value) params.set('q',input.value);
  if (scope?.value) params.set('type',scope.value);
  if (order.value!==defaultSort) params.set('sort',order.value);
  return params;
}

function updateState(animate=false) {
  const params=filterParams();
  const next=new URL(location.href);
  next.hash='';
  if (next.protocol==='file:') {
    // File URLs can change their fragment without requiring a local server.
    next.hash=params.size ? params.toString() : next.search ? 'q=' : '';
  } else {
    next.search=params.toString();
  }
  history.replaceState(null,'',next.href);
  render(animate);
}

input.addEventListener('input',()=>updateState());
order.addEventListener('change',()=>updateState(true));
scope?.addEventListener('change',()=>updateState());
reset.addEventListener('click',()=>{
  input.value=''; order.value=defaultSort;
  if (scope) scope.value='';
  updateState();
  input.focus();
});
window.addEventListener('hashchange', applyState);
directory.querySelector('.controls').hidden=false;
applyState();
