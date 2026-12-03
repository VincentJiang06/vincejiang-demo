// Filtering moves the original cards so every project keeps one accessible link.
(() => {
  const grid = document.querySelector('#tool-grid');
  const tools = document.querySelector('.gallery-tools');
  if (!grid || !tools) return;

  const topics = Array.from(document.querySelectorAll('.topic-strip [data-topic]'));
  const scopes = Array.from(tools.querySelectorAll('[data-filter]'));
  const shelves = Array.from(grid.querySelectorAll('[data-shelf]'));
  const query = document.getElementById('gq');
  const order = document.getElementById('gallery-order');
  const flat = document.getElementById('gallery-sorted');
  const empty = document.getElementById('gempty');
  const reset = document.getElementById('gallery-reset');
  const count = document.getElementById('gcount');
  const normalize = s => s.normalize('NFKC').toLocaleLowerCase().trim();
  const cards = shelves.flatMap(shelf => {
    const home = shelf.querySelector('.shelf-grid');
    const label = shelf.querySelector('h2').textContent;
    return Array.from(home.children).map(link => ({
      link, home, topic: shelf.dataset.shelf,
      searchable: normalize(label + ' ' + link.textContent),
      name: link.querySelector('.t').textContent,
      date: link.querySelector('time')?.dateTime || '',
      featured: Boolean(link.querySelector('.star')),
      external: link.target === '_blank',
    }));
  });
  let topic = 'all', scope = 'all';

  function readLocation() {
    const url = new URL(location.href);
    const selected = url.searchParams.get('topic') || url.hash.replace(/^#topic-/, '');
    topic = topics.some(a => a.dataset.topic === selected) ? selected : 'all';
    scope = scopes.some(a => a.dataset.filter === url.searchParams.get('scope')) ? url.searchParams.get('scope') : 'all';
    query.value = url.searchParams.get('q') || '';
    order.value = Array.from(order.options).some(o => o.value === url.searchParams.get('order')) ? url.searchParams.get('order') : 'topic';
  }

  function syncLocation() {
    const url = new URL(location.href);
    for (const [key, value, defaultValue] of [['topic',topic,'all'],['scope',scope,'all'],['order',order.value,'topic'],['q',query.value.trim(),'']]) {
      if (value === defaultValue) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    if (url.hash.startsWith('#topic-') || url.hash === '#tool-grid') url.hash = '';
    history.replaceState(history.state, '', url);
  }

  function render() {
    const terms = normalize(query.value).split(/\s+/).filter(Boolean);
    const sorted = order.value !== 'topic';
    const arrangement = [...cards];
    if (sorted) arrangement.sort((a,b) => {
      if (order.value === 'name') return a.name.localeCompare(b.name, 'zh-Hans-CN');
      return order.value === 'old' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    });
    let visible = 0;
    const sizes = new Map();
    for (const card of arrangement) {
      const withinScope = scope === 'all' || (scope === 'hl' && card.featured) ||
        (scope === 'in' && !card.external) || (scope === 'ext' && card.external);
      const matches = withinScope && (topic === 'all' || card.topic === topic) && terms.every(term => card.searchable.includes(term));
      card.link.hidden = !matches;
      if (matches) {
        visible++;
        sizes.set(card.topic, (sizes.get(card.topic) || 0) + 1);
      }
      (sorted ? flat : card.home).appendChild(card.link);
    }
    for (const shelf of shelves) {
      const size = sizes.get(shelf.dataset.shelf) || 0;
      shelf.hidden = sorted || !size;
      shelf.querySelector('[data-shelf-count]').textContent = size + ' 件作品';
    }
    flat.hidden = !sorted || !visible;
    empty.hidden = visible !== 0;
    count.textContent = visible === cards.length ? cards.length + ' 件作品' : '显示 ' + visible + ' / ' + cards.length + ' 件作品';
    reset.hidden = !query.value && topic === 'all' && scope === 'all' && !sorted;
    topics.forEach(a => {
      if (a.dataset.topic === topic) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    scopes.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.filter === scope)));
  }

  function update() { render(); syncLocation(); }
  topics.forEach(a => a.addEventListener('click',e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault(); topic = a.dataset.topic; update();
  }));
  scopes.forEach(b => b.addEventListener('click',() => { scope = b.dataset.filter; update(); }));
  query.addEventListener('input',update);
  order.addEventListener('change',update);
  reset.addEventListener('click',() => {
    topic = 'all'; scope = 'all'; order.value = 'topic'; query.value = ''; update(); query.focus();
  });
  window.addEventListener('popstate',() => { readLocation(); render(); });
  readLocation(); render(); tools.hidden = false;
})();
