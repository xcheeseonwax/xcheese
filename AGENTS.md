# Project rules

- Asset base path comes from `VITE_BASE_PATH` (default `/`) and the router basename from `import.meta.env.BASE_URL`; never hard-code a host sub-path. Why: the same code serves the Lovable preview at `/` and GitHub Pages under the repo sub-path.
- In-app links use `<Link>`, never `<a href="/...">`. Why: absolute hrefs escape the GitHub Pages sub-path.
- GitHub Pages deploys from `.github/workflows/deploy.yml` (bun, tests, build, `404.html` SPA fallback). Why: Pages has no rewrite rules for client-side routes.
