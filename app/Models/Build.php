<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\BuildKind;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Build extends Model
{
    use HasFactory;

    public $timestamps = false;

    const UPDATED_AT = null;

    protected $fillable = [
        'project_id',
        'pipeline_id',
        'source_id',
        'kind',
        'code',
        'format',
        'filename',
        'stats',
    ];

    protected $casts = [
        'code' => 'array',
        'stats' => 'array',
        'kind' => BuildKind::class,
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function pipeline(): BelongsTo
    {
        return $this->belongsTo(Pipeline::class);
    }

    public function source(): BelongsTo
    {
        return $this->belongsTo(Source::class);
    }
}
