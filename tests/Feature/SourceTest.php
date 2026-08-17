<?php

use App\Models\Project;
use App\Models\Source;
use App\Models\User;

test('user can create a sql source', function () {
    $user = User::factory()->create();
    $project = Project::factory()->for($user)->create();

    $response = $this->actingAs($user)
        ->post(route('sources.store', $project), [
            'type' => 'sql-ddl',
            'name' => 'Schema',
            'content' => 'CREATE TABLE posts (id INT);',
        ]);

    $response->assertRedirect();
    expect(Source::where('name', 'Schema')->exists())->toBeTrue();
});
