# Static Server

A tiny Node.js server that serves static HTML (plus CSS, JS, images) from the `public/` folder. No dependencies.

## Structure

```
static-server/
├── package.json
├── server.js          # the server
└── public/            # put your files here
    ├── index.html
    ├── about.html
    ├── 404.html       # shown for missing pages
    └── css/
        └── style.css
```

## Run

Requires Node.js 18+.

```bash
npm start
# or: node server.js
```

Open http://localhost:3000. Use a different port with `PORT=8080 npm start`.

## Behavior

- `/` serves `public/index.html`; any folder serves its `index.html`
- Clean URLs: `/about` serves `public/about.html`
- Missing files return `public/404.html` with a 404 status
- Requests outside `public/` (e.g. `/../server.js`) are blocked
- Only GET and HEAD are allowed
