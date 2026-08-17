<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\GenerationStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Generation extends Model
{
    use HasFactory;

    public $timestamps = false;

    const UPDATED_AT = null;

    protected $fillable = [
        'project_id',
        'prompt',
        'model',
        'tokens_used',
        'status',
        'error_message',
        'completed_at',
    ];

    protected $casts = [
        'tokens_used' => 'integer',
        'status' => GenerationStatus::class,
        'completed_at' => 'datetime',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
