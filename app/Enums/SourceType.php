<?php

declare(strict_types=1);

namespace App\Enums;

enum SourceType: string
{
    case SQL_DDL = 'sql-ddl';
    case PRISMA = 'prisma';
    case JSON_SCHEMA = 'json-schema';
    case OPENAPI = 'openapi';
    case GRAPHQL = 'graphql';
    case TEXT_PROMPT = 'text-prompt';

    public function label(): string
    {
        return match ($this) {
            self::SQL_DDL => 'SQL DDL',
            self::PRISMA => 'Prisma',
            self::JSON_SCHEMA => 'JSON Schema',
            self::OPENAPI => 'OpenAPI',
            self::GRAPHQL => 'GraphQL',
            self::TEXT_PROMPT => 'Text Prompt',
        };
    }
}
