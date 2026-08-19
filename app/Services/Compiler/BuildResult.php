<?php

declare(strict_types=1);

namespace App\Services\Compiler;

final readonly class BuildResult
{
    public function __construct(
        public array $code,
        public string $format,
        public string $filename,
        public array $stats = [],
    ) {}

    public static function create(array $data): self
    {
        return new self(
            code: $data['code'],
            format: $data['format'],
            filename: $data['filename'],
            stats: $data['stats'] ?? [],
        );
    }

    public function toArray(): array
    {
        return [
            'code' => $this->code,
            'format' => $this->format,
            'filename' => $this->filename,
            'stats' => $this->stats,
        ];
    }
}
