<?php

declare(strict_types=1);

return [

    /*
    |--------------------------------------------------------------------------
    | Cerebras AI Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for Cerebras AI inference. The API key should be set
    | in .env.local (gitignored). Uses OpenAI-compatible API format
    | with streaming support.
    |
    */

    'cerebras' => [
        'api_key' => env('CEREBRAS_API_KEY'),
        'base_url' => env('CEREBRAS_BASE_URL', 'https://api.cerebras.ai/v1'),
        'model' => env('CEREBRAS_MODEL', 'llama3.1-8b'),
    ],

];
