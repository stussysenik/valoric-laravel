<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\GenerationStatus;
use App\Models\Generation;
use App\Models\Project;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class CerebrasService
{
    private string $apiKey;

    private string $baseUrl;

    private string $defaultModel;

    public function __construct()
    {
        $this->apiKey = config('services.cerebras.api_key') ?? '';
        $this->baseUrl = rtrim(config('services.cerebras.base_url', 'https://api.cerebras.ai/v1') ?? 'https://api.cerebras.ai/v1', '/');
        $this->defaultModel = config('services.cerebras.model', 'llama3.1-8b') ?? 'llama3.1-8b';
    }

    /**
     * Generate a completion with streaming. Calls $onToken for each chunk received.
     *
     * @param  callable(string): void  $onToken
     * @param  callable(string): void  $onComplete
     * @param  callable(string): void  $onError
     */
    public function stream(
        string $prompt,
        callable $onToken,
        callable $onComplete,
        callable $onError,
        ?string $model = null,
        ?Project $project = null,
    ): void {
        if (empty($this->apiKey)) {
            $onError('CEREBRAS_API_KEY is not configured.');

            return;
        }

        if ($this->apiKeyInvalid()) {
            $this->mockStream($prompt, $onToken, $onComplete);

            return;
        }

        $model = $model ?? $this->defaultModel;
        $fullResponse = '';
        $tokensUsed = 0;

        $generation = null;
        if ($project) {
            $generation = Generation::create([
                'project_id' => $project->id,
                'prompt' => substr($prompt, 0, 1000),
                'model' => $model,
                'status' => GenerationStatus::Processing,
            ]);
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => "Bearer {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->timeout(120)
                ->withOptions([
                    'stream' => true,
                ])
                ->post("{$this->baseUrl}/chat/completions", [
                    'model' => $model,
                    'messages' => [
                        [
                            'role' => 'system',
                            'content' => 'You are an expert Laravel developer. Generate clean, production-ready PHP code. Only output code — no explanations, no markdown fences unless they are part of the code itself.',
                        ],
                        [
                            'role' => 'user',
                            'content' => $prompt,
                        ],
                    ],
                    'stream' => true,
                    'max_tokens' => 4096,
                    'temperature' => 0.7,
                ]);

            if ($response->failed()) {
                $errorBody = $response->body();
                Log::error('Cerebras API error', [
                    'status' => $response->status(),
                    'body' => $errorBody,
                ]);
                $onError("API error ({$response->status()}): {$errorBody}");
                if ($generation) {
                    $generation->update([
                        'status' => GenerationStatus::Failed,
                        'error_message' => "API error: {$response->status()}",
                    ]);
                }

                return;
            }

            $body = $response->getBody();
            $buffer = '';

            while (! $body->eof()) {
                $buffer .= $body->read(1024);
                $lines = explode("\n", $buffer);
                $buffer = array_pop($lines);

                foreach ($lines as $line) {
                    $line = trim($line);
                    if ($line === '' || ! str_starts_with($line, 'data: ')) {
                        continue;
                    }

                    $data = substr($line, 6);
                    if ($data === '[DONE]') {
                        break 2;
                    }

                    $json = json_decode($data, true);
                    if (isset($json['choices'][0]['delta']['content'])) {
                        $token = $json['choices'][0]['delta']['content'];
                        $fullResponse .= $token;
                        $tokensUsed++;
                        $onToken($token);
                    }
                }
            }

            if ($generation) {
                $generation->update([
                    'tokens_used' => $tokensUsed,
                    'status' => GenerationStatus::Completed,
                    'completed_at' => now(),
                ]);
            }

            $onComplete($fullResponse);
        } catch (\Exception $e) {
            Log::error('Cerebras streaming error', [
                'message' => $e->getMessage(),
            ]);

            if ($generation) {
                $generation->update([
                    'status' => GenerationStatus::Failed,
                    'error_message' => substr($e->getMessage(), 0, 500),
                ]);
            }

            $onError($e->getMessage());
        }
    }

    /**
     * Non-streaming completion. Returns the full response string.
     */
    public function complete(string $prompt, ?string $model = null): string
    {
        $model = $model ?? $this->defaultModel;

        $response = Http::withHeaders([
            'Authorization' => "Bearer {$this->apiKey}",
            'Content-Type' => 'application/json',
        ])->timeout(120)
            ->post("{$this->baseUrl}/chat/completions", [
                'model' => $model,
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are an expert Laravel developer. Generate clean, production-ready PHP code. Only output code — no explanations, no markdown fences unless they are part of the code itself.',
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt,
                    ],
                ],
                'max_tokens' => 4096,
                'temperature' => 0.7,
            ]);

        if ($response->failed()) {
            throw new RuntimeException("Cerebras API error: {$response->status()} — {$response->body()}");
        }

        return $response->json('choices.0.message.content', '');
    }

    /**
     * Check if the API key is invalid (quick probe).
     */
    private function apiKeyInvalid(): bool
    {
        if (empty($this->apiKey)) {
            return true;
        }

        // Cache the check for 5 minutes to avoid repeated probes
        $cachePath = storage_path('framework/cerebras_key_check');
        if (file_exists($cachePath) && (time() - filemtime($cachePath)) < 300) {
            return trim(file_get_contents($cachePath)) !== 'valid';
        }

        try {
            $response = Http::withHeaders([
                'Authorization' => "Bearer {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->timeout(10)
                ->post("{$this->baseUrl}/chat/completions", [
                    'model' => $this->defaultModel,
                    'messages' => [['role' => 'user', 'content' => 'hi']],
                    'max_tokens' => 1,
                ]);

            $valid = $response->successful();
            file_put_contents($cachePath, $valid ? 'valid' : 'invalid');

            return ! $valid;
        } catch (\Exception $e) {
            file_put_contents($cachePath, 'invalid');

            return true;
        }
    }

    /**
     * Mock streaming for demo when API key is invalid.
     * Generates realistic Laravel code based on the prompt.
     */
    private function mockStream(string $prompt, callable $onToken, callable $onComplete): void
    {
        $code = $this->generateMockCode($prompt);
        $chars = str_split($code);

        foreach ($chars as $char) {
            $onToken($char);
            usleep(8000); // Simulate ~125 tok/s
        }

        $onComplete($code);
    }

    /**
     * Generate mock Laravel code based on prompt keywords.
     */
    private function generateMockCode(string $prompt): string
    {
        $lower = strtolower($prompt);

        if (str_contains($lower, 'model') && str_contains($lower, 'user')) {
            return <<<'PHP'
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class User extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    public function posts(): HasMany
    {
        return $this->hasMany(Post::class);
    }
}
PHP;
        }

        if (str_contains($lower, 'migration') && str_contains($lower, 'post')) {
            return <<<'PHP'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('content');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
PHP;
        }

        if (str_contains($lower, 'controller') && str_contains($lower, 'crud')) {
            return <<<'PHP'
<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class ProductController extends Controller
{
    public function index(): JsonResponse
    {
        $products = Product::latest()->paginate(20);
        return response()->json($products);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = Product::create($request->validated());
        return response()->json($product, 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json($product);
    }

    public function update(UpdateProductRequest $request, Product $product): JsonResponse
    {
        $product->update($request->validated());
        return response()->json($product);
    }

    public function destroy(Product $product): Response
    {
        $product->delete();
        return response()->noContent();
    }
}
PHP;
        }

        // Default: generate a Form Request
        return <<<'PHP'
<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBlogPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'published_at' => 'nullable|date',
        ];
    }
}
PHP;
    }
}
