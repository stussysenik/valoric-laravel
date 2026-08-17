<?php

declare(strict_types=1);

namespace App\Enums;

enum BuildKind: string
{
    case DETERMINISTIC = 'deterministic';
    case AI = 'ai';

    public function label(): string
    {
        return match ($this) {
            self::DETERMINISTIC => 'Deterministic',
            self::AI => 'AI',
        };
    }
}
