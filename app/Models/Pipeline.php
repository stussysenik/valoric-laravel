<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\PipelineStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pipeline extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'category',
        'graph',
        'free',
        'price_cents',
        'status',
    ];

    protected $casts = [
        'graph' => 'array',
        'free' => 'boolean',
        'price_cents' => 'integer',
        'status' => PipelineStatus::class,
    ];

    public function builds(): HasMany
    {
        return $this->hasMany(Build::class);
    }
}
