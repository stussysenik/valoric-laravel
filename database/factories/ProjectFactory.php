<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProjectFactory extends Factory
{
    protected $model = Project::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->randomElement([
                'E-Commerce Platform',
                'SaaS Dashboard',
                'Blog Engine',
                'API Backend',
                'CRM System',
                'Inventory Manager',
                'Task Tracker',
                'Analytics Platform',
            ]),
            'description' => fake()->sentence(8),
            'status' => fake()->randomElement(['draft', 'active', 'active', 'active', 'archived']),
        ];
    }
}
