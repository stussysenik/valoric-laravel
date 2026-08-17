<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('github_id')->nullable()->unique()->after('id');
            $table->string('avatar_url')->nullable()->after('github_id');
            $table->string('plan')->default('free')->after('avatar_url');
            $table->integer('credits_remaining')->default(50)->after('plan');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['github_id', 'avatar_url', 'plan', 'credits_remaining']);
        });
    }
};
