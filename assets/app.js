const app = document.getElementById('app');
const query = document.getElementById('q');
let topics = [];
let shown = null;
let visit = 0;
let lastRandom = '';

// Builds an element. Text is added as text, never as HTML.
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function load(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(path);
  return res.json();
}

// Turns [[article-id]] or [[article-id|label]] into a link to that article.
function rich(text) {
  return text.split(/(\[\[[^\]]+\]\])/).map(part => {
    const match = part.match(/^\[\[([^|\]]+)(?:\|([^\]]+))?\]\]$/);
    if (!match) return part;
    const found = topics.find(t => t.id === match[1]);
    const label = match[2] || (found ? found.title : match[1]);
    return found ? el('a', { href: '#/' + found.id }, label) : label;
  });
}

const articleList = items => el('ul', {}, ...items.map(t =>
  el('li', {}, el('a', { href: '#/' + t.id }, t.title), ': ' + t.summary)));
const byTitle = items => [...items].sort((a, b) => a.title.localeCompare(b.title));
const subjects = () => [...new Set(topics.map(t => t.subject))].sort();

function page(title, ...content) {
  document.title = title + ' | Wiki-Learn';
  app.className = '';
  app.replaceChildren(el('h1', {}, title), ...content);
}

function mainPage() {
  page('Main page',
    el('p', {}, 'An encyclopedia for understanding things. Short sections, plain words and sources.'),
    el('h2', {}, 'Browse by subject'),
    el('div', { className: 'portals' }, ...subjects().map(s =>
      el('section', {}, el('h3', {}, el('a', { href: '#/subject/' + slug(s) }, s)),
        articleList(byTitle(topics.filter(t => t.subject === s)))))));
}

function listPage(title, items) {
  page(title, items.length ? articleList(byTitle(items))
    : el('p', {}, 'No article matches. Try a shorter word, or open All articles.'));
}

function search(text) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  listPage('Search results', topics.filter(t =>
    words.every(w => `${t.title} ${t.subject} ${t.summary}`.toLowerCase().includes(w))));
}

function article(t, entry) {
  const base = '#/' + t.id + '/';
  const refs = t.references.filter(r => /^https?:\/\//.test(r.url));
  const marks = numbers => (numbers || []).filter(n => refs[n - 1]).map(n =>
    el('sup', {}, el('a', { href: base + 'ref-' + n, ariaLabel: 'Reference ' + n }, `[${n}]`)));
  const paragraph = block => {
    const cited = marks(block.refs);
    return el('p', {}, ...rich(block.text),
      ...(cited.length ? cited : [el('sup', { className: 'needed' }, '[citation needed]')]));
  };

  const body = el('article', { className: 'body' });
  const toc = el('ul', {}, el('li', {}, el('a', { href: base + 'top' }, '(Top)')));
  const heading = (tag, text, list) => {
    const id = slug(text);
    // Sub-headings get a prefix so they can share a name with their section.
    const anchor = tag === 'h2' ? id : 'sub-' + id;
    body.append(el(tag, { id: anchor, tabIndex: -1 }, text));
    const item = el('li', {}, el('a', { href: base + anchor }, text));
    list.append(item);
    return item;
  };

  if (t.facts?.length) body.append(el('table', { className: 'infobox' },
    el('caption', {}, t.title),
    el('tbody', {}, ...t.facts.map(f => el('tr', {},
      el('th', { scope: 'row' }, f.label), el('td', {}, ...rich(f.value)))))));
  // On a narrow screen, the intro comes before the fact box.
  const intro = paragraph(t.lead);
  const box = body.querySelector('.infobox');
  if (box && !matchMedia('(min-width: 60rem)').matches) box.before(intro);
  else body.append(intro);

  for (const section of t.sections) {
    const item = heading('h2', section.heading, toc);
    const sub = el('ul');
    item.append(sub);
    for (const part of section.subsections) {
      heading('h3', part.heading, sub);
      body.append(paragraph(part));
    }
  }

  const also = topics.filter(x => (t.seeAlso || []).includes(x.id));
  if (also.length) { heading('h2', 'See also', toc); body.append(articleList(also)); }
  heading('h2', 'References', toc);
  body.append(el('ol', { className: 'references' }, ...refs.map((r, i) =>
    el('li', { id: 'ref-' + (i + 1), tabIndex: -1 }, el('a', { href: r.url }, r.name)))));
  body.append(el('p', { className: 'category' }, 'Subject: ',
    el('a', { href: '#/subject/' + slug(entry.subject) }, entry.subject)));

  page(t.title,
    el('details', { className: 'toc', open: matchMedia('(min-width: 60rem)').matches },
      el('summary', {}, 'Contents'), toc),
    body);
  app.className = 'article';
}

async function route() {
  const mine = ++visit;
  const [first = '', part] = location.hash.replace(/^#\/?/, '').split('/');
  try {
    if (!topics.length) topics = await load('topics/index.json');
    if (mine !== visit) return;

    if (first === 'random') {
      const choices = topics.filter(t => t.id !== lastRandom);
      const pick = choices[Math.floor(Math.random() * choices.length)] || topics[0];
      lastRandom = pick.id;
      location.replace('#/' + pick.id);
      return;
    }
    // Links to an article's old name still work.
    const moved = topics.find(t => t.oldIds?.includes(first));
    if (moved) { location.replace('#/' + moved.id); return; }

    const entry = topics.find(t => t.id === first);
    const key = first === 'subject' || first === 'search' ? first + '/' + part : first;
    if (key !== shown) {
      const data = entry ? await load(`topics/${entry.id}.json`) : null;
      if (mine !== visit) return;
      if (data) article({ ...data, id: entry.id }, entry);
      else if (first === 'all') listPage('All articles', topics);
      else if (first === 'subject') {
        const name = subjects().find(s => slug(s) === part);
        listPage(name || 'Subject not found', topics.filter(t => t.subject === name));
      } else if (first === 'search') search(decodeURIComponent(part || ''));
      else mainPage();
      shown = key;
      scrollTo(0, 0);
      app.focus({ preventScroll: true });
    }
    if (entry && part) {
      if (part === 'top') scrollTo(0, 0);
      const target = document.getElementById(part);
      if (target) { target.scrollIntoView(); target.focus({ preventScroll: true }); }
    }
  } catch {
    shown = null;
    page('Page not loaded', el('p', {}, 'Check your connection, then refresh.'));
  }
}

document.getElementById('search').addEventListener('submit', event => {
  event.preventDefault();
  const text = query.value.trim();
  if (!text) return;
  const exact = topics.find(t => t.title.toLowerCase() === text.toLowerCase());
  location.hash = exact ? '#/' + exact.id : '#/search/' + encodeURIComponent(text);
});
addEventListener('hashchange', route);
route();
