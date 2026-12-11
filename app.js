const store = createStore(localStorage);
store.seedIfEmpty([
  { title: 'Welcome to Mini CMS', status: 'published', body: '# Hello!\n\nThis is a **small content management system**. Open the *Admin* page to create, edit, publish or delete posts.\n\n- Write in simple Markdown\n- Save as draft or publish\n- Changes appear on the site instantly' },
  { title: 'A draft post', status: 'draft', body: 'Drafts are only visible in the admin area.' },
]);

const app = document.getElementById('app');
const fmt = (iso) => new Date(iso).toLocaleString();

const views = {
  home() {
    const posts = store.published();
    app.innerHTML = '<h1>Latest posts</h1>' + (posts.length
      ? posts.map((p) => `<article class="card"><h2><a href="#/post/${p.id}">${escapeHtml(p.title)}</a></h2><small>${fmt(p.updatedAt)}</small></article>`).join('')
      : '<p>No published posts yet.</p>');
  },
  post(id) {
    const p = store.get(id);
    if (!p || p.status !== 'published') return (app.innerHTML = '<p>Post not found.</p><a href="#/">Back</a>');
    app.innerHTML = `<article><h1>${escapeHtml(p.title)}</h1><small>${fmt(p.updatedAt)}</small><div class="body">${renderMarkdown(p.body)}</div></article><a href="#/">← Back</a>`;
  },
  admin() {
    const rows = store.all().map((p) => `<tr><td>${escapeHtml(p.title)}</td><td><span class="badge ${p.status}">${p.status}</span></td><td>${fmt(p.updatedAt)}</td>
      <td><a href="#/edit/${p.id}">Edit</a> <button data-del="${p.id}">Delete</button></td></tr>`).join('');
    app.innerHTML = `<h1>Admin</h1><a class="btn" href="#/edit/new">+ New post</a>
      <table><thead><tr><th>Title</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="4">No posts.</td></tr>'}</tbody></table>`;
    app.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => {
      if (confirm('Delete this post?')) { store.remove(b.dataset.del); views.admin(); }
    }));
  },
  edit(id) {
    const p = id === 'new' ? { title: '', body: '', status: 'draft' } : store.get(id);
    if (!p) return (app.innerHTML = '<p>Post not found.</p>');
    app.innerHTML = `<h1>${id === 'new' ? 'New post' : 'Edit post'}</h1>
      <form id="f">
        <label>Title <input name="title" required value="${escapeHtml(p.title)}"></label>
        <label>Body (Markdown) <textarea name="body" rows="12">${escapeHtml(p.body)}</textarea></label>
        <label>Status <select name="status"><option value="draft">Draft</option><option value="published">Published</option></select></label>
        <h3>Preview</h3><div id="preview" class="body"></div>
        <button type="submit" class="btn">Save</button> <a href="#/admin">Cancel</a>
      </form>`;
    const f = app.querySelector('#f');
    f.status.value = p.status;
    const preview = () => (app.querySelector('#preview').innerHTML = renderMarkdown(f.body.value));
    f.body.oninput = preview; preview();
    f.onsubmit = (e) => {
      e.preventDefault();
      try { store.upsert({ id: p.id, title: f.title.value, body: f.body.value, status: f.status.value }); location.hash = '#/admin'; }
      catch (err) { alert(err.message); }
    };
  },
};

function route() {
  const [, view, arg] = location.hash.replace(/^#/, '').split('/');
  (views[view === 'post' || view === 'admin' || view === 'edit' ? view : 'home'])(arg);
}
window.addEventListener('hashchange', route);
route();
