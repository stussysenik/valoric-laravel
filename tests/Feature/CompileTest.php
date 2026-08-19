<?php

namespace Tests\Feature;

use App\Models\ActivityLog;
use Tests\TestCase;

final class CompileTest extends TestCase
{
    public function test_compiles_sql_ddl_publicly_without_auth(): void
    {
        $response = $this->postJson('/api/compile', [
            'type' => 'sql-ddl',
            'content' => <<<'SQL'
CREATE TABLE products (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2),
  stock INT DEFAULT 0,
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP
);
SQL,
        ]);

        $response->assertOk()
            ->assertJsonStructure(['code', 'format', 'filename', 'stats'])
            ->assertJsonPath('format', 'php');

        $code = implode('', $response->json('code'));
        $this->assertStringContainsString("Schema::create('products'", $code);
        $this->assertStringContainsString("\$table->string('name')", $code);
        $this->assertStringContainsString("\$table->decimal('price', 10, 2)->nullable()", $code);
        $this->assertStringContainsString("\$table->integer('stock')->nullable()->default(0)", $code);
    }

    public function test_compiles_prisma_publicly(): void
    {
        $response = $this->postJson('/api/compile', [
            'type' => 'prisma',
            'content' => <<<'PRISMA'
model Post {
  id        Int      @id @default(autoincrement())
  title     String
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  Int
  createdAt DateTime @default(now())
}
PRISMA,
        ]);

        $response->assertOk();

        $code = implode('', $response->json('code'));
        $this->assertStringContainsString("Schema::create('posts'", $code);
        $this->assertStringContainsString("\$table->string('title')", $code);
        $this->assertStringContainsString("\$table->boolean('published')->default(false)", $code);
        $this->assertStringContainsString("\$table->integer('author_id')", $code);
        // relation field (author) must not leak into the migration
        $this->assertStringNotContainsString('author', str_replace('author_id', '', $code));
    }

    public function test_compiles_json_schema_to_form_request(): void
    {
        $response = $this->postJson('/api/compile', [
            'type' => 'json-schema',
            'content' => json_encode([
                'title' => 'Store Post',
                'type' => 'object',
                'required' => ['title'],
                'properties' => [
                    'title' => ['type' => 'string', 'minLength' => 3, 'maxLength' => 200],
                    'body' => ['type' => 'string'],
                    'rating' => ['type' => 'integer', 'minimum' => 1, 'maximum' => 5],
                ],
            ]),
        ]);

        $response->assertOk()
            ->assertJsonPath('format', 'php');

        $code = implode('', $response->json('code'));
        $this->assertStringContainsString('class StorePostRequest extends FormRequest', $code);
        $this->assertStringContainsString("'title' => 'required|string|min:3|max:200'", $code);
        $this->assertStringContainsString("'body' => 'nullable|string'", $code);
        $this->assertStringContainsString("'rating' => 'nullable|integer|min:1|max:5'", $code);
    }

    public function test_auto_detects_type_from_content_when_type_omitted(): void
    {
        $response = $this->postJson('/api/compile', [
            'content' => "CREATE TABLE orders (id INT PRIMARY KEY, total DECIMAL(10,2));\n",
        ]);

        $response->assertOk();
        $this->assertStringContainsString("Schema::create('orders'", implode('', $response->json('code')));
    }

    public function test_auto_detects_type_from_filename(): void
    {
        $response = $this->postJson('/api/compile', [
            'filename' => 'schema.prisma',
            'content' => "model Order { id Int @id @default(autoincrement()) total Float }\n",
        ]);

        $response->assertOk();
        $this->assertStringContainsString("Schema::create('orders'", implode('', $response->json('code')));
    }

    public function test_rejects_unsupported_type(): void
    {
        $this->postJson('/api/compile', [
            'type' => 'openapi',
            'content' => 'some spec that is long enough to pass the min rule',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['type']);
    }

    public function test_rejects_content_below_minimum_length(): void
    {
        $this->postJson('/api/compile', [
            'type' => 'sql-ddl',
            'content' => 'CREATE',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['content']);
    }

    public function test_compile_is_deterministic(): void
    {
        $content = "CREATE TABLE logs (id INT PRIMARY KEY, name VARCHAR(100));\n";

        $first = implode('', $this->postJson('/api/compile', ['type' => 'sql-ddl', 'content' => $content])->json('code'));
        $second = implode('', $this->postJson('/api/compile', ['type' => 'sql-ddl', 'content' => $content])->json('code'));

        // Same input must produce byte-identical output (no randomness, no timestamps in body).
        $this->assertSame($first, $second);
    }
}
