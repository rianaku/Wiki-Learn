const app = document.getElementById('app');
let showAll = false;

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

function home(topics) {
  const list = el('ul', { className: 'contents' });
  const search = el('input', { type: 'search', placeholder: 'Find a topic' });
  search.setAttribute('aria-label', 'Find a topic');
  const draw = () => {
    const q = search.value.trim().toLowerCase();
    const found = topics.filter(t => (t.title + ' ' + t.summary).toLowerCase().includes(q));
    list.replaceChildren(...found.map(t =>
      el('li', {}, el('a', { href: '#/' + t.id }, el('strong', {}, t.title), t.subject))));
    if (!found.length) list.append(el('li', {}, 'No topic matches that. Try a shorter word.'));
  };
  search.oninput = draw;
  draw();
  document.title = 'Wiki-Learn: how and why things work';
  app.replaceChildren(el('h1', {}, 'How things work, and why'),
    el('p', {}, 'Get the answer first. Then take one idea at a time.'), search, list);
}

function topic(t, titles) {
  // Each page holds one idea.
  const pages = [
    ...t.how.map(s => ({ kind: 'How it works', ...s })),
    ...t.why.map(s => ({ kind: 'Why', ...s })),
  ];
  let at = 0;
  const reader = el('section');

  const card = p => el('article', { className: 'page' },
    el('h2', {}, p.heading), el('p', {}, p.text));
  const button = (label, onclick, extra = {}) =>
    el('button', { type: 'button', textContent: label, onclick, ...extra });

  function draw(focus) {
    const toggle = button(showAll ? 'One at a time' : 'Show all', () => { showAll = !showAll; draw(); });
    if (showAll) {
      reader.replaceChildren(...pages.map(card), toggle);
      return;
    }
    const bar = el('div', { className: 'progress' },
      ...pages.map((_, i) => el('i', { className: i <= at ? 'done' : '' })));
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `Page ${at + 1} of ${pages.length}`);
    const current = card(pages[at]);
    current.tabIndex = -1;
    const next = at < pages.length - 1
      ? button('Next', () => { at++; draw(true); }, { className: 'primary' })
      : button('Start again', () => { at = 0; draw(true); }, { className: 'primary' });
    reader.replaceChildren(bar, el('p', {}, pages[at].kind), current,
      el('div', { className: 'controls' }, button('Back', () => { at--; draw(true); }, { disabled: at === 0 }), next, toggle));
    if (focus) current.focus({ preventScroll: true });
  }
  draw();

  const after = el('footer', { className: 'after' });
  const related = (t.related || []).filter(id => titles[id]);
  if (related.length) after.append(el('h2', {}, 'Read next'),
    el('ul', {}, ...related.map(id => el('li', {}, el('a', { href: '#/' + id }, titles[id])))));
  const sources = (t.sources || []).filter(s => /^https?:\/\//.test(s.url));
  if (sources.length) after.append(el('h2', {}, 'Sources'),
    el('ul', {}, ...sources.map(s => el('li', {}, el('a', { href: s.url }, s.name)))));

  document.title = t.title + ' | Wiki-Learn';
  app.replaceChildren(el('h1', {}, t.title),
    el('p', { className: 'answer' }, el('span', {}, t.summary)), reader, after);
}

let visit = 0;
async function route() {
  const mine = ++visit;
  const id = location.hash.replace(/^#\/?/, '');
  try {
    const topics = await load('topics/index.json');
    const known = topics.some(t => t.id === id);
    const data = known ? await load(`topics/${id}.json`) : null;
    if (mine !== visit) return;
    if (data) topic(data, Object.fromEntries(topics.map(t => [t.id, t.title])));
    else home(topics);
  } catch {
    app.replaceChildren(el('p', {}, 'This page didn’t load. Check your connection, then refresh.'));
  }
}
addEventListener('hashchange', async () => { await route(); scrollTo(0, 0); app.focus(); });
route();
