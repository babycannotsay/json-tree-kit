> Back to [README](../README.en.md) · [Publishing](release.en.md) · [简体中文](development.md)

# Development and Verification

```bash
pnpm install
pnpm run build        # rebuild unminified / minified outputs and sourcemaps in dist
pnpm test             # Node unit / component / contract tests (314)
pnpm run test:browser # Playwright browser smoke, demo and axe accessibility checks (6)
pnpm run test:coverage # coverage thresholds: lines 85 / branches 75 / functions 80
pnpm run lint         # ESLint
pnpm run format:check # Prettier check (pnpm run format applies formatting)
pnpm run pack:smoke   # npm pack artifact entry and type declaration smoke test
pnpm run verify       # build, licenses, docs consistency, lint, format, coverage tests and pack smoke
pnpm run licenses     # regenerate THIRD-PARTY-LICENSES.md after dependency changes
```

After changing `src/` or `plugins/`, rebuild and run `pnpm run verify`; currently 320 tests cover the package (314 Node tests and 6 real-browser smoke / demo checks). npm's published entries are the minified `json-tree-kit.esm.min.js` / `json-tree-kit.min.cjs` / `json-tree-kit.iife.min.js` under `dist/` (with `.map`), alongside unminified debug builds; third-party notices are in [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md), and the `files` whitelist in `package.json` controls what is published.
