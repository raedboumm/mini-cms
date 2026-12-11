// Pure CMS logic: storage-agnostic, so it runs in the browser and in Node tests.
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Tiny Markdown subset: # headings, **bold**, *italic*, [links](http..), - lists, paragraphs. HTML is escaped first.
function renderMarkdown(src) {
  const inline = (t) =>
    escapeHtml(t)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  return String(src)
    .split(/\n{2,}/)
    .map((block) => {
      const b = block.trim();
      if (!b) return '';
      const h = b.match(/^(#{1,3})\s+(.*)$/);
      if (h) return `<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`;
      if (b.split('\n').every((l) => /^-\s+/.test(l)))
        return '<ul>' + b.split('\n').map((l) => `<li>${inline(l.replace(/^-\s+/, ''))}</li>`).join('') + '</ul>';
      return `<p>${inline(b).replace(/\n/g, '<br>')}</p>`;
    })
    .join('\n');
}

const slugify = (t) =>
  String(t).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'post';

function createStore(storage, key = 'mini-cms-posts') {
  const load = () => JSON.parse(storage.getItem(key) || '[]');
  const save = (posts) => storage.setItem(key, JSON.stringify(posts));
  return {
    all: () => load().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    published: () => load().filter((p) => p.status === 'published').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    get: (id) => load().find((p) => p.id === id),
    upsert({ id, title, body, status }) {
      if (!String(title || '').trim()) throw new Error('Title is required');
      if (!['draft', 'published'].includes(status)) throw new Error('Invalid status');
      const posts = load();
      const now = new Date().toISOString();
      let post = posts.find((p) => p.id === id);
      if (post) Object.assign(post, { title: title.trim(), body, status, updatedAt: now });
      else {
        post = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: title.trim(), body, status, createdAt: now, updatedAt: now };
        posts.push(post);
      }
      post.slug = slugify(post.title);
      save(posts);
      return post;
    },
    remove(id) { save(load().filter((p) => p.id !== id)); },
    seedIfEmpty(seed) { if (!storage.getItem(key)) seed.forEach((p) => this.upsert(p)); },
  };
}

if (typeof module !== 'undefined') module.exports = { escapeHtml, renderMarkdown, slugify, createStore };
