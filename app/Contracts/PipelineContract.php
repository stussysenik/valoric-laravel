<?php

declare(strict_types=1);

namespace App\Contracts;

use App\Models\Source;
use App\Services\Compiler\BuildResult;

interface PipelineContract
{
    public static function name(): string;

    public static function description(): string;

    public function execute(Source $source): BuildResult;
}
