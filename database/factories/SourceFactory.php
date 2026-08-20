<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\Source;
use Illuminate\Database\Eloquent\Factories\Factory;

class SourceFactory extends Factory
{
    protected $model = Source::class;

    public function definition(): array
    {
        $type = fake()->randomElement(['sql-ddl', 'prisma', 'json-schema']);

        $content = match ($type) {
            'sql-ddl' => $this->fakeSql(),
            'prisma' => $this->fakePrisma(),
            'json-schema' => $this->fakeJsonSchema(),
        };

        return [
            'project_id' => Project::factory(),
            'type' => $type,
            'name' => fake()->words(2, true).' schema',
            'content' => $content,
        ];
    }

    private function fakeSql(): string
    {
        return <<<SQL
CREATE TABLE {$this->fakeTableName()} (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
SQL;
    }

    private function fakePrisma(): string
    {
        $model = ucfirst(fake()->word());

        return <<<PRISMA
model {$model} {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
PRISMA;
    }

    private function fakeJsonSchema(): string
    {
        return json_encode([
            'title' => ucfirst(fake()->word()),
            'type' => 'object',
            'properties' => [
                'name' => ['type' => 'string', 'minLength' => 1, 'maxLength' => 255],
                'email' => ['type' => 'string', 'format' => 'email'],
                'age' => ['type' => 'integer', 'minimum' => 0, 'maximum' => 150],
            ],
            'required' => ['name', 'email'],
        ], JSON_PRETTY_PRINT);
    }

    private function fakeTableName(): string
    {
        return fake()->randomElement(['users', 'posts', 'products', 'orders', 'categories', 'comments']);
    }
}
