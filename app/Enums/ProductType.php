<?php

declare(strict_types=1);

namespace App\Enums;

enum ProductType: string
{
    case PIPELINE = 'pipeline';
    case TEMPLATE = 'template';
    case CREDIT_PACK = 'credit-pack';

    public function label(): string
    {
        return match ($this) {
            self::PIPELINE => 'Pipeline',
            self::TEMPLATE => 'Template',
            self::CREDIT_PACK => 'Credit Pack',
        };
    }
}
