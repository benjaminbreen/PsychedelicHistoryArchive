'use strict';
// Resolve links saved from the two single-page prototypes.
{
  const [page, query] = location.hash.slice(1).split('?');
  const sections = {finds:'finds',leads:'leads',guide:'guide',method:'methodology',search:'search'};
  const record = /^(?:find|lead)\/([a-z0-9-]+)$/.exec(page);
  if (Object.hasOwn(sections,page)) location.replace(sections[page]+'.html'+(query ? '#'+query : ''));
  else if (record && ['cornell','voting','notification','martinsburg','consultant','fellow','caseworker','sao-paulo'].includes(record[1])) location.replace('records/'+record[1]+'.html');
}
