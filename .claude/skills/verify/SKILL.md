---
name: verify
description: Check that a change to decks works by driving the React UI in a headless browser with made-up tracks and running the same checks as CI, without touching a Rekordbox library. Use before finishing any change to apps/ or crates/. Skip for docs-only changes.
---

# Verify decks

Run from the repo root (a worktree is fine). Needs Node 20 or 22, pnpm, Rust
stable and a Playwright headless Chromium. No account, API key or library.

## Run

1. Once per checkout: `pnpm install --frozen-lockfile`.
2. Use Node 20 (what CI runs) or 22. Under Node 26, 22 vitest tests in
   `src/lib/actions.test.ts` fail on `localStorage`.

   ```bash
   export PATH="/opt/homebrew/opt/node@20/bin:$PATH"
   ```

3. Drive the UI. This starts Vite on port 4440 (`VERIFY_PORT` to change), fails
   if something already listens there, runs every spec in `apps/desktop/e2e`
   with the browser cut off from the internet, and stops the server:

   ```bash
   cd apps/desktop && pnpm exec playwright test -c playwright.verify.config.ts
   ```

   If Playwright says its browser is missing, point `CHROME_BIN` at a
   `chrome-headless-shell` under `~/Library/Caches/ms-playwright/`, or run
   `pnpm exec playwright install chromium`.

4. Look at the screenshots in `apps/desktop/test-results/verify/`, one per spec,
   for the screens you touched. A passing count does not mean the screen looks
   right.
5. `pnpm test && pnpm typecheck && pnpm lint`
6. If you changed Rust (`crates/`, `apps/cli`, `src-tauri`):

   ```bash
   cargo fmt --all -- --check
   cargo test --workspace
   cargo clippy --workspace --all-targets -- -D warnings
   ```

   `Cargo.lock` is not committed, so cargo may pick a crate that needs a newer
   rustc than you have. Then run
   `CARGO_RESOLVER_INCOMPATIBLE_RUST_VERSIONS=fallback cargo generate-lockfile`
   and repeat. A first build is slow; give it a time limit. The build rewrites
   tracked files in `apps/desktop/src-tauri/gen/schemas/`; restore them unless
   you changed Tauri capabilities or plugins.

If you changed something no spec exercises, add a spec or a step. Each spec
installs its own fake `window.__TAURI_INTERNALS__`, so a new IPC command needs
an answer in the fake of every spec that reaches it.

## What this does not prove

The browser run fakes every Tauri command, so no Rust runs in it and the UI and
backend are never joined. The Tauri window and its system WebView, real
`master.db` reads and writes, Sync and backups, audio decoding, the keychain,
the Claude chat and the packaged app are not exercised. For backend changes rely
on the cargo tests and say that no real library was tried.
`docs/MANUAL_TEST_PLAN.md` is the manual pass for Cole.

## Never

- Read or write a real Rekordbox library or anything under a Pioneer folder, and
  do not run the real-library smoke script in `scripts/`.
- Move, delete or retag files under a music folder or an external volume.
- Start the desktop app (`pnpm dev`, `scripts/dev.sh`) as a check: it opens a
  window on the screen of whoever is at the machine.
- Enter an API key, send a chat message to Claude or call an enrichment service.
- Run `scripts/release.sh` or publish a build.

Report the exact commands, what you saw and what was not tested.
