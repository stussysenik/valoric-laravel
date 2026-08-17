# Spec: Build Export

> Specification delta for the Build Export change.

---

## ADDED Requirements

### Requirement: ZIP Export
Users SHALL be able to download any completed Build as a ZIP file containing a runnable Laravel project.

#### Scenario: Download ZIP
- **WHEN** a user clicks "Download" on a completed Build
- **THEN** a ZIP file is generated containing all code files from the Build
- **AND** the ZIP includes `composer.json` with required dependencies
- **AND** the ZIP includes `.env.example` with default configuration
- **AND** the ZIP includes a `README.md` with setup instructions
- **AND** the file is served as a browser download

#### Scenario: ZIP structure
- **WHEN** a Build contains multiple files
- **THEN** the ZIP preserves the directory structure
- **AND** files are placed at their correct paths (e.g., `app/Models/Post.php`)

#### Scenario: Empty build
- **WHEN** a user attempts to download a Build with no files
- **THEN** the download is refused
- **AND** the refusal explains the Build has no exportable content

---

### Requirement: Composer.json Generation
The exported ZIP SHALL include a valid `composer.json` with all required packages.

#### Scenario: Composer merge
- **WHEN** a Build is exported
- **THEN** the system merges the generated code's package requirements with a base `composer.json`
- **AND** the result is valid JSON
- **AND** it includes Laravel 11, Inertia.js, and any packages the generated code depends on

#### Scenario: Package detection
- **WHEN** generated code references packages (e.g., `Spatie\Permission`)
- **THEN** those packages are added to the `require` section of `composer.json`

---

### Requirement: GitHub Export
Users SHALL be able to push a Build directly to a GitHub repository.

#### Scenario: New repo creation
- **WHEN** a user selects "Push to GitHub" and provides a repo name
- **THEN** a new GitHub repository is created under their account
- **AND** all Build files are committed to the `main` branch
- **AND** the user sees a link to the new repository

#### Scenario: Existing repo push
- **WHEN** a user selects "Push to GitHub" and provides an existing repo
- **THEN** all Build files are committed to a new branch (`valoric/{build-id}`)
- **AND** a pull request is created against `main`

#### Scenario: GitHub not connected
- **WHEN** a user attempts GitHub export without connecting their GitHub account
- **THEN** the export is refused
- **AND** the refusal prompts them to reconnect GitHub

---

### Requirement: Async Export
Large exports SHALL be processed via queue to avoid HTTP timeouts.

#### Scenario: Small build synchronous
- **WHEN** a Build has fewer than 50 files
- **THEN** the ZIP is generated and served immediately

#### Scenario: Large build queued
- **WHEN** a Build has 50 or more files
- **THEN** an `ExportBuild` job is dispatched to the `builds` queue
- **AND** the user sees a "Preparing download..." indicator
- **AND** when complete, the download link becomes available

#### Scenario: GitHub export always queued
- **WHEN** a user requests GitHub export
- **THEN** the export is always processed via queue
- **AND** the user receives a notification when complete

---

### Requirement: Export History
The system SHALL track when Builds are exported and in what format.

#### Scenario: Export recorded
- **WHEN** a Build is exported (ZIP or GitHub)
- **THEN** an `export_logs` record is created with format, timestamp, and user

#### Scenario: Export list
- **WHEN** a user views a Build detail page
- **THEN** they see a list of previous exports with timestamps
