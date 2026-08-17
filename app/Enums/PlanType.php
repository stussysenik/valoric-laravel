<?php

declare(strict_types=1);

namespace App\Enums;

enum PlanType: string
{
    case FREE = 'free';
    case PRO = 'pro';
    case TEAM = 'team';
    case AGENCY = 'agency';

    public function label(): string
    {
        return match ($this) {
            self::FREE => 'Free',
            self::PRO => 'Pro',
            self::TEAM => 'Team',
            self::AGENCY => 'Agency',
        };
    }
}
