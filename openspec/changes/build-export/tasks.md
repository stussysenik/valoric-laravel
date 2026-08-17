# Tasks: Build Export

> Implementation tasks for the Build Export change.

---

## Task 1: Exporter Service
- **Acceptance**: Service can generate a ZIP from a Build
- **Verify**: Unit test creates Build, exports ZIP, validates contents
- **Files**: `app/Services/Build/Exporter.php`

### Sub-tasks:
- [ ] Create `Exporter` class with `toZip()` method
- [ ] Implement `buildComposerJson()` (merge base + detected packages)
- [ ] Implement `buildEnvExample()` (standard Laravel env template)
- [ ] Implement `buildReadme()` (setup instructions)
- [ ] Write unit test that validates ZIP structure

---

## Task 2: Build Controller Export Endpoint
- **Acceptance**: User can download a Build as ZIP
- **Verify**: Feature test hits endpoint and validates ZIP download
- **Files**: `app/Http/Controllers/BuildController.php`

### Sub-tasks:
- [ ] Add `export()` method to `BuildController`
- [ ] Stream ZIP download via `response()->download()`
- [ ] Add authorization check (user owns the project)
- [ ] Add route: `GET /builds/{build}/export`

---

## Task 3: GitHub Exporter
- **Acceptance**: User can push a Build to GitHub
- **Verify**: Test mocks GitHub API and validates file creation
- **Files**: `app/Services/Build/GitHubExporter.php`

### Sub-tasks:
- [ ] Create `GitHubExporter` class
- [ ] Implement repo creation (new repos)
- [ ] Implement branch + PR flow (existing repos)
- [ ] Handle GitHub API errors gracefully
- [ ] Write tests with mocked GitHub API

---

## Task 4: Async Export Job
- **Acceptance**: Large exports are queued
- **Verify**: Test dispatches job and validates export completion
- **Files**: `app/Jobs/ExportBuild.php`

### Sub-tasks:
- [ ] Create `ExportBuild` job class
- [ ] Set queue to `builds`
- [ ] Implement `handle()` method (calls Exporter or GitHubExporter)
- [ ] Create `export_logs` migration and model
- [ ] Send notification on completion

---

## Task 5: Export UI
- **Acceptance**: Export buttons visible on Build detail page
- **Verify**: Buttons work, progress shown for queued exports
- **Files**: `resources/js/Components/Builds/ExportButtons.tsx`

### Sub-tasks:
- [ ] Create `ExportButtons` component (ZIP + GitHub buttons)
- [ ] Add GitHub repo name modal for GitHub export
- [ ] Show export progress indicator
- [ ] Display export history list
- [ ] Style with design tokens

---

## Task 6: Export Logs
- **Acceptance**: Export history is tracked and visible
- **Verify**: Test validates log creation on export
- **Files**: `database/migrations/_create_export_logs_table.php`, `app/Models/ExportLog.php`

### Sub-tasks:
- [ ] Create `export_logs` migration
- [ ] Create `ExportLog` model
- [ ] Log every export (format, status, user)
- [ ] Display logs on Build detail page
