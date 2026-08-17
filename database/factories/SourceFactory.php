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
        return [
            'project_id' => Project::factory(),
            'type' => 'sql-ddl',
            'name' => fake()->word(),
            'content' => 'CREATE TABLE example (id INT);',
        ];
    }
}
