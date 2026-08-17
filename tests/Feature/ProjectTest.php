<?php

use App\Models\Project;
use App\Models\User;

test('user can create a project', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)
        ->post(route('projects.store'), [
            'name' => 'My App',
            'description' => 'A test project',
        ]);

    $response->assertRedirect();
    expect(Project::where('name', 'My App')->exists())->toBeTrue();
});

test('user can view their project', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user)->create();

    $response = $this->actingAs($user)
        ->get(route('projects.show', $project));

    $response->assertOk();
});

test('user cannot view another users project', function () {
    $user = User::factory()->create();
    $other = User::factory()->create();
    $project = Project::factory()->for($other)->create();

    $response = $this->actingAs($user)
        ->get(route('projects.show', $project));

    $response->assertForbidden();
});

test('unauthenticated user cannot access projects', function () {
    $response = $this->get(route('projects.index'));
    $response->assertRedirect();
});
