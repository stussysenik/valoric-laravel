# OpenSpec Change: Build Export

> Download and deploy generated Laravel applications.

---

## What

Enable users to export their generated Builds as downloadable ZIP files containing a complete, runnable Laravel project. Also support pushing builds directly to GitHub repositories.

## Why

A Build is only valuable if the user can use it. The primary use case: download the code, run `composer install`, and have a working Laravel application. ZIP export is the simplest path from generation to usable code.

## Scope

### In Scope
- ZIP export of any Build (complete Laravel project structure)
- ZIP includes: generated code files, composer.json (merged), .env.example, README
- Download via browser (streamed response)
- GitHub export: push build to a new or existing repo
- Export queued for large builds (async via queue)
- Export history (track what was exported when)

### Out Scope
- Docker container export — Phase 4
- One-click deploy to Vercel/Railway — Phase 3
- Incremental updates to existing repos — Phase 3
- GitLab/Bitbucket support — Phase 4

## Success Criteria

- [ ] User can download any completed Build as a ZIP file
- [ ] ZIP contains a runnable Laravel project structure
- [ ] ZIP download works for both deterministic and AI-generated builds
- [ ] User can push a Build to a GitHub repository
- [ ] Large exports (>50 files) are processed via queue
- [ ] All tests pass
