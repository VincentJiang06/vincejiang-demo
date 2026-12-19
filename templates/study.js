const mobile = matchMedia('(max-width: 760px)');
const compact = matchMedia('(max-width: 1200px)');
function navigationLayout() {
 document.querySelectorAll('.course-nav').forEach(el => el.open = !mobile.matches);
 document.querySelectorAll('.toc').forEach(el => el.open = !compact.matches);
}
navigationLayout();
mobile.addEventListener('change', navigationLayout);
compact.addEventListener('change', navigationLayout);
const search = document.querySelector('.search input');
if (search) {
 const normalize = value => value.normalize('NFKC').toLowerCase().replace(/([a-z])\s+(?=[a-z])/g,'$1|').replace(/[\s·.，、()_–—-]+/gu,'');
 const items = Array.from(document.querySelectorAll('.note-list li'), el => ({
  el, detail:el.hasAttribute('data-tags'),
  title:normalize(el.textContent+' '+(el.dataset.tags||el.dataset.subject||''))
 }));
 const groups = Array.from(document.querySelectorAll('.note-group'));
 const filter = () => {
  const query = search.value.normalize('NFKC').trim().replace(/^(?:ai\s*)?(?:模拟卷?|mock)\s*([ab])$/i,'exam-Mock$1');
  const tokens = query.split(/\s+/u).map(normalize).filter(Boolean);
  let count = 0;
  for (const {el,detail,title} of items) {
   el.hidden = detail && !tokens.length || !tokens.every(word=>title.includes(word));
   if (!el.hidden) count++;
  }
  for(const group of groups) group.hidden=!group.querySelector('li:not([hidden])');
  document.querySelector('#filter-status').textContent = !tokens.length ? '' :
   count ? count+' 项匹配，点标题直达对应位置。' : '没有匹配项，试试讲次、题号或更短的关键词。';
 };
 search.addEventListener('input', filter);
 search.addEventListener('keydown', e => {
   if (e.key!=='Enter'||e.isComposing||e.keyCode===229) return;
   e.preventDefault();
   document.querySelector('.note-list li:not([hidden]) a')?.click();
 });
 addEventListener('pageshow', filter);
 filter();
}
