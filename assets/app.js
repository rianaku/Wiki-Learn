const app = document.getElementById('app');

// Builds an element. Text is added as text, never as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

async function load(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path);
  return res.json();
}

const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function home(topics) {
  const search = el('input', { type: 'search', placeholder: 'Search topics' });
  search.setAttribute('aria-label', 'Search topics');
  const filters = el('div', { className: 'filters' });
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Filter by subject');
  const results = el('div');
  const count = el('p', { className: 'count' });
  count.setAttribute('aria-live', 'polite');
  const subjects = [...new Set(topics.map(t => t.subject))].sort();
  let chosen = '';

  function draw() {
    filters.replaceChildren(...['', ...subjects].map(name => {
      const b = el('button', { type: 'button', textContent: name || 'All subjects',
        onclick: () => { chosen = name; draw(); filters.querySelector('[aria-pressed="true"]').focus(); } });
      b.setAttribute('aria-pressed', String(name === chosen));
      return b;
    }));
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const found = topics
      .filter(t => !chosen || t.subject === chosen)
      .filter(t => words.every(w => `${t.title} ${t.summary} ${t.subject}`.toLowerCase().includes(w)))
      .sort((x, y) => x.title.localeCompare(y.title));
    count.textContent = found.length === 1 ? '1 topic' : `${found.length} topics`;
    results.replaceChildren(...subjects.map(name => {
      const mine = found.filter(t => t.subject === name);
      if (!mine.length) return '';
      return el('section', { className: 'subject' }, el('h2', {}, name),
        el('ul', { className: 'entries' }, ...mine.map(t => el('li', {},
          el('a', { href: '#/' + t.id }, t.title), el('p', {}, t.summary)))));
    }));
    if (!found.length) results.append(el('p', {}, 'No topic matches. Try a shorter word or choose All subjects.'));
  }
  search.oninput = draw;
  draw();
  document.title = 'Wiki-Learn: how and why things work';
  app.className = 'home';
  app.replaceChildren(el('div', { className: 'cover' }, el('h1', {}, 'How things work, and why'),
    el('p', {}, 'The short answer first. Then only what you need to understand it.'), search),
    filters, count, results);
}

function topic(t, titles, subject) {
  const body = el('article', { className: 'article' });
  const toc = el('ol');
  const link = (id, text) => el('a', { href: `#/${t.id}/${id}`, textContent: text });

  function section(title, items) {
    if (!items.length) return;
    const id = slug(title);
    const sub = el('ol');
    body.append(el('h2', { id, tabIndex: -1 }, title));
    for (const p of items) {
      const pid = slug(p.heading);
      body.append(el('h3', { id: pid, tabIndex: -1 }, p.heading), el('p', {}, p.text));
      sub.append(el('li', {}, link(pid, p.heading)));
    }
    toc.append(el('li', {}, link(id, title), sub));
  }
  function list(title, links) {
    if (!links.length) return;
    const id = slug(title);
    body.append(el('h2', { id, tabIndex: -1 }, title), el('ul', {}, ...links.map(a => el('li', {}, a))));
    toc.append(el('li', {}, link(id, title)));
  }

  section('How it works', t.how);
  section('Why', t.why);
  list('Related topics', (t.related || []).filter(id => titles[id])
    .map(id => el('a', { href: '#/' + id }, titles[id])));
  list('Sources', (t.sources || []).filter(s => /^https?:\/\//.test(s.url))
    .map(s => el('a', { href: s.url }, s.name)));

  const contents = el('details', { className: 'toc', open: matchMedia('(min-width: 60rem)').matches },
    el('summary', {}, 'Contents'), toc);
  document.title = t.title + ' | Wiki-Learn';
  app.className = 'wiki';
  app.replaceChildren(
    el('div', { className: 'title' }, el('p', {}, el('a', { href: '#/' }, 'All topics'), ' / ' + subject),
      el('h1', {}, t.title)),
    el('div', { className: 'answer' }, el('strong', {}, 'Short answer'), el('p', {}, t.summary)),
    contents, body);
}

let visit = 0;
let shown = null;
async function route() {
  const mine = ++visit;
  const [id, part] = location.hash.replace(/^#\/?/, '').split('/');
  try {
    if (id !== shown) {
      const topics = await load('topics/index.json');
      const entry = topics.find(t => t.id === id);
      const data = entry ? await load(`topics/${id}.json`) : null;
      if (mine !== visit) return;
      if (data) topic({ ...data, id }, Object.fromEntries(topics.map(t => [t.id, t.title])), entry.subject);
      else home(topics);
      shown = id;
      scrollTo(0, 0);
      app.focus({ preventScroll: true });
    }
    const target = part && document.getElementById(part);
    if (target) { target.scrollIntoView(); target.focus({ preventScroll: true }); }
  } catch {
    shown = null;
    app.replaceChildren(el('p', {}, 'This page didn’t load. Check your connection, then refresh.'));
  }
}
addEventListener('hashchange', route);
route();
