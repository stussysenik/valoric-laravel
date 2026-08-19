<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

final class ActivityLogger
{
    /**
     * Record a structured, contextual action in the activity stream.
     *
     * @param  string  $action      Short verb phrase, e.g. "generation.completed"
     * @param  string  $description Human-readable one-liner for the feed
     * @param  Model|null  $subject  The entity this action produced or acted upon
     * @param  array  $context      Structured context: tokens, duration, filename, status…
     */
    public static function log(
        string $action,
        string $description,
        ?Model $subject = null,
        array $context = [],
    ): ?ActivityLog {
        try {
            return ActivityLog::create([
                'user_id' => Auth::id(),
                'action' => $action,
                'description' => $description,
                'subject_type' => $subject ? $subject->getMorphClass() : null,
                'subject_id' => $subject?->getKey(),
                'context' => $context ?: null,
            ]);
        } catch (\Throwable $e) {
            // Logging is secondary: a missing/broken log table must never 500 the core request.
            logger()->warning('activity_log.write_failed', ['action' => $action, 'error' => $e->getMessage()]);

            return null;
        }
    }
}
