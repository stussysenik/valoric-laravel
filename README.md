# valoric-laravel

Laravel streams Cerebras output beside deterministic SQL-to-migration compilation.

**Reviewed 2026-11-27** · 2026-08-17 → 2026-08-20 · 17 commits

- **What it is** — Laravel 12 backend, React 19 Inertia editor, compiler services, and Pest tests
- **Focus** — Puts generated code in an editable pane instead of a black box
- **Learning outcome** — Paste a schema, watch SSE output, compile migrations, then copy the files
- **Innovation** — Deterministic DDL compilation sits next to the model path, so migrations carry no AI variance
- **Build** — 3 days, 17 commits

## Screenshots / evidence

`php artisan --version`, run 2026-11-27:

```
Laravel Framework 12.66.0
```

## Run

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
npm run dev
php artisan test
npm run typecheck
npm run lint
```

## Details

- GitHub OAuth is pre-wired through Socialite; SQLite is the default store; the compile endpoint logs every request
