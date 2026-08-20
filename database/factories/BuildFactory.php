<?php

namespace Database\Factories;

use App\Models\Build;
use App\Models\Project;
use App\Models\Source;
use Illuminate\Database\Eloquent\Factories\Factory;

class BuildFactory extends Factory
{
    protected $model = Build::class;

    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'pipeline_id' => null,
            'source_id' => Source::factory(),
            'kind' => 'deterministic',
            'code' => [
                '2025_01_15_000000_create_users_table.php' => <<<'PHP'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
PHP,
            ],
            'format' => 'php',
            'filename' => '2025_01_15_000000_create_users_table.php',
            'stats' => [
                'files' => 1,
                'tables' => 1,
                'lines' => 24,
            ],
            'created_at' => now(),
        ];
    }
}
