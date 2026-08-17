<?php

declare(strict_types=1);

namespace App\Enums;

enum PipelineStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';
    case DEPRECATED = 'deprecated';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Draft',
            self::PUBLISHED => 'Published',
            self::DEPRECATED => 'Deprecated',
        };
    }
}
