// Run: node test.js
const assert = require('assert');
const { renderMarkdown, slugify, createStore } = require('./cms.js');

const mem = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => (m[k] = v) }; };

assert.ok(!renderMarkdown('<script>alert(1)</script>').includes('<script>'), 'HTML is escaped');
assert.strictEqual(renderMarkdown('# Hi'), '<h2>Hi</h2>');
assert.ok(renderMarkdown('**b**').includes('<strong>b</strong>'));
assert.ok(!renderMarkdown('[x](javascript:alert(1))').includes('<a'), 'no javascript: links');
assert.strictEqual(slugify('Hello, World!'), 'hello-world');

const s = createStore(mem());
const p = s.upsert({ title: 'One', body: 'x', status: 'draft' });
assert.strictEqual(s.published().length, 0);
s.upsert({ ...p, status: 'published' });
assert.strictEqual(s.published().length, 1);
assert.throws(() => s.upsert({ title: ' ', body: '', status: 'draft' }));
assert.throws(() => s.upsert({ title: 'a', body: '', status: 'bogus' }));
s.remove(p.id);
assert.strictEqual(s.all().length, 0);
console.log('All tests passed');
