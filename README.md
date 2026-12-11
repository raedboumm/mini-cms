# Mini CMS

A small content management system that runs entirely in the browser.

**Live app:** https://raedboumm.github.io/mini-cms/

## Features
- Public site that lists published posts, plus a page for each post
- Admin area (`#/admin`) to create, edit, delete and publish or unpublish posts
- Draft and published statuses
- Simple Markdown editor with a live preview (HTML is escaped to block XSS)
- Data saved in `localStorage`, so each browser keeps its own content

## Run locally
Open `index.html` in a browser, or run `npx serve .`.

## Tests
```
node test.js
```

## Deploy
Served by GitHub Pages from the `main` branch.
