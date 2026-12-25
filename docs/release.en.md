> Back to [README](../README.en.md) · [Development](development.en.md) · [简体中文](release.md)

# Publishing to npm

The release command only previews by default: it does not edit files, use the network or require a token.

```bash
pnpm run release -- patch --summary "fix query focus"
pnpm run release -- minor --summary "add merged result export"
pnpm run release -- 1.0.0 --summary "stable public API"
```

After reviewing the preview, run it from a clean `main` checkout (it may be ahead of `origin/main`, never behind; `--summary` must be one line and the complete commit subject must fit in 72 characters):

```bash
# macOS / Linux
NPM_TOKEN=npm_xxx pnpm run release -- patch --summary "fix query focus" --execute

# Windows PowerShell
$env:NPM_TOKEN = 'npm_xxx'; pnpm run release -- patch --summary "fix query focus" --execute
```

`NPM_TOKEN` must have write access to `json-tree-kit`; never commit it. The script updates the version references in `package.json`, both READMEs and the type declarations, rebuilds `dist`, runs `pnpm run verify` and `pnpm run test:browser`, commits as `chore(release): <version> <summary>`, creates tag `v<version>`, atomically pushes `main` and the tag, then publishes explicitly to the official npm registry. It polls the registry for up to 5 minutes and checks the published version, `latest`, `shasum`, `integrity` and `gitHead`; adjust the wait with `--verify-timeout <seconds>`. The token is passed only to `npm publish` through a temporary npm config that references the environment variable. It is never written to the repository or logs, and build / test commands do not receive it. If npm asks for an OTP, complete the prompt in the terminal.

If the build or browser tests fail, version files are restored before any commit. If Git has been pushed but npm publish fails or metadata is late, fix authentication or networking and run:

```bash
NPM_TOKEN=npm_xxx pnpm run release -- --publish-only --execute
```

This mode never bumps, commits or pushes again; when the version already exists, it only verifies metadata.
