# Design: Build Export

> Design decisions for the Build Export change.

---

## 1. Exporter Service

```php
// app/Services/Build/Exporter.php
class Exporter
{
    public function toZip(Build $build): SplFileInfo
    {
        $tempPath = storage_path("app/exports/{$build->id}.zip");
        $zip = new ZipArchive();
        $zip->open($tempPath, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        // Add generated code files
        foreach ($build->code as $filepath => $content) {
            $zip->addFromString($filepath, $content);
        }

        // Add base project files
        $zip->addFromString('composer.json', $this->buildComposerJson($build));
        $zip->addFromString('.env.example', $this->buildEnvExample());
        $zip->addFromString('README.md', $this->buildReadme($build));

        $zip->close();

        return new SplFileInfo($tempPath);
    }

    public function toGitHub(Build $build, User $user, string $repoName): string
    {
        $github = new GitHubClient($user->github_token);
        $repo = $github->createRepo($repoName);

        foreach ($build->code as $filepath => $content) {
            $github->createFile($repo, $filepath, $content, 'Valoric generation');
        }

        return $repo->html_url;
    }
}
```

## 2. ZIP Structure

```
valoric-build-{id}/
├── app/
│   ├── Http/Controllers/Generated/
│   │   └── PostController.php
│   └── Models/Generated/
│       └── Post.php
├── database/
│   └── migrations/
│       └── 2024_01_01_000000_create_posts_table.php
├── resources/
│   └── js/Pages/Generated/
│       └── Posts/
│           ├── Index.tsx
│           └── Create.tsx
├── routes/
│   └── generated.php
├── composer.json
├── .env.example
└── README.md
```

## 3. Composer.json Template

```json
{
    "name": "valoric/generated-app",
    "type": "project",
    "require": {
        "php": "^8.3",
        "laravel/framework": "^11.0",
        "inertiajs/inertia-laravel": "^2.0",
        "tightenco/ziggy": "^2.0"
    },
    "autoload": {
        "psr-4": {
            "App\\": "app/"
        }
    },
    "scripts": {
        "post-autoload-dump": [
            "Illuminate\\Foundation\\ComposerScripts::postAutoloadDump",
            "@php artisan package:discover --ansi"
        ]
    }
}
```

## 4. Export Flow

```
User clicks "Download ZIP"
    → BuildController@export
        → If build->fileCount() < 50:
            → Exporter::toZip(build) → response()->download()
        → Else:
            → ExportBuild::dispatch(build, user)
            → Return JSON { status: 'processing', check_url: '...' }

User clicks "Push to GitHub"
    → BuildController@github
        → ExportBuild::dispatch(build, user, 'github', repoName)
        → Return JSON { status: 'processing' }
        → Notification sent on completion
```

## 5. Database

```sql
-- New table: export_logs
export_logs: id, build_id, user_id, format (enum: zip/github),
             destination (nullable: repo URL), status (enum: pending/completed/failed),
             file_count, created_at
```

## 6. UI

- **Build detail page**: "Download ZIP" button + "Push to GitHub" button
- **Export progress**: Spinner for queued exports
- **Export history**: Small list below the code viewer
