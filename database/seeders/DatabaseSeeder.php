<?php

namespace Database\Seeders;

use App\Models\Build;
use App\Models\Pipeline;
use App\Models\Product;
use App\Models\Project;
use App\Models\Source;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Demo user
        $user = User::firstOrCreate(
            ['email' => 'demo@valoric.dev'],
            [
                'name' => 'Demo User',
                'password' => Hash::make('password'),
                'github_id' => 'demo_12345',
                'avatar_url' => 'https://avatars.githubusercontent.com/u/1?v=4',
                'plan' => 'pro',
                'credits_remaining' => 847,
            ],
        );

        // Personal project with sources and builds
        $project = Project::firstOrCreate(
            ['name' => 'E-Commerce Platform'],
            [
                'user_id' => $user->id,
                'description' => 'Full-stack Laravel + Inertia.js e-commerce application',
                'status' => 'active',
            ],
        );

        $sqlSource = Source::firstOrCreate(
            ['name' => 'Schema v1', 'project_id' => $project->id],
            [
                'type' => 'sql-ddl',
                'content' => <<<'SQL'
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500) NULL,
    role ENUM('admin', 'customer') DEFAULT 'customer',
    email_verified_at TIMESTAMP NULL,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock INT DEFAULT 0,
    is_published TINYINT(1) DEFAULT 0,
    published_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    total DECIMAL(10,2) NOT NULL,
    shipping_address JSON NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
SQL,
            ],
        );

        Build::firstOrCreate(
            ['source_id' => $sqlSource->id],
            [
                'project_id' => $project->id,
                'kind' => 'deterministic',
                'code' => [
                    '2025_01_15_000001_create_users_table.php' => <<<'PHP'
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
            $table->string('password');
            $table->string('avatar_url')->nullable();
            $table->string('role')->default('customer');
            $table->timestamp('email_verified_at')->nullable();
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
                    '2025_01_15_000002_create_products_table.php' => <<<'PHP'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2);
            $table->integer('stock')->default(0);
            $table->boolean('is_published')->default(false);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
PHP,
                    '2025_01_15_000003_create_orders_table.php' => <<<'PHP'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('status')->default('pending');
            $table->decimal('total', 10, 2);
            $table->json('shipping_address')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
PHP,
                    '2025_01_15_000004_create_order_items_table.php' => <<<'PHP'
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->integer('quantity')->default(1);
            $table->decimal('price', 10, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
PHP,
                ],
                'format' => 'php',
                'filename' => '4_tables',
                'stats' => [
                    'files' => 4,
                    'tables' => 4,
                    'lines' => 96,
                ],
                'created_at' => now(),
            ],
        );

        // Second project
        $project2 = Project::firstOrCreate(
            ['name' => 'SaaS Starter Kit'],
            [
                'user_id' => $user->id,
                'description' => 'Multi-tenant SaaS application with billing and teams',
                'status' => 'active',
            ],
        );

        Source::firstOrCreate(
            ['name' => 'Initial Schema', 'project_id' => $project2->id],
            [
                'type' => 'sql-ddl',
                'content' => <<<'SQL'
CREATE TABLE organizations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    plan VARCHAR(50) DEFAULT 'free',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organization_user (
    organization_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    role VARCHAR(50) DEFAULT 'member',
    PRIMARY KEY (organization_id, user_id)
);
SQL,
            ],
        );

        // Marketplace pipelines
        $sqlPipeline = Pipeline::firstOrCreate(
            ['name' => 'sql-to-migration'],
            [
                'description' => 'Convert SQL DDL CREATE TABLE statements into Laravel migration files. Zero AI, 100% deterministic.',
                'category' => 'orm',
                'graph' => null,
                'free' => true,
                'price_cents' => 0,
                'status' => 'published',
            ],
        );

        $prismaPipeline = Pipeline::firstOrCreate(
            ['name' => 'prisma-to-laravel'],
            [
                'description' => 'Convert Prisma schema definitions into full Laravel applications — models, migrations, controllers, and Inertia pages.',
                'category' => 'orm',
                'graph' => null,
                'free' => false,
                'price_cents' => 1900,
                'status' => 'published',
            ],
        );

        $jsonPipeline = Pipeline::firstOrCreate(
            ['name' => 'json-schema-to-laravel'],
            [
                'description' => 'Generate Laravel models, form requests, API resources, and controllers from JSON Schema definitions.',
                'category' => 'api',
                'graph' => null,
                'free' => false,
                'price_cents' => 1900,
                'status' => 'published',
            ],
        );

        $openapiPipeline = Pipeline::firstOrCreate(
            ['name' => 'openapi-to-laravel'],
            [
                'description' => 'Import OpenAPI 3.x specs and generate complete Laravel API backends with validation, resources, and tests.',
                'category' => 'api',
                'graph' => null,
                'free' => false,
                'price_cents' => 2900,
                'status' => 'published',
            ],
        );

        // Products
        Product::firstOrCreate(
            ['name' => 'SQL DDL → Laravel Migration'],
            [
                'type' => 'pipeline',
                'description' => 'Free pipeline. Paste SQL DDL, get Laravel migrations instantly.',
                'price_cents' => 0,
                'pipeline_id' => $sqlPipeline->id,
            ],
        );

        Product::firstOrCreate(
            ['name' => 'Prisma → Laravel'],
            [
                'type' => 'pipeline',
                'description' => 'Full Prisma schema to Laravel app generation.',
                'price_cents' => 1900,
                'pipeline_id' => $prismaPipeline->id,
            ],
        );

        Product::firstOrCreate(
            ['name' => 'JSON Schema → Laravel'],
            [
                'type' => 'pipeline',
                'description' => 'JSON Schema to Laravel models, controllers, and validation.',
                'price_cents' => 1900,
                'pipeline_id' => $jsonPipeline->id,
            ],
        );

        Product::firstOrCreate(
            ['name' => 'OpenAPI → Laravel'],
            [
                'type' => 'pipeline',
                'description' => 'OpenAPI 3.x to complete Laravel API backend.',
                'price_cents' => 2900,
                'pipeline_id' => $openapiPipeline->id,
            ],
        );

        Product::firstOrCreate(
            ['name' => 'SaaS Starter Kit'],
            [
                'type' => 'template',
                'description' => 'Complete SaaS application: auth, billing, teams, dashboard. Laravel + Inertia.js + Tailwind.',
                'price_cents' => 4900,
                'pipeline_id' => null,
            ],
        );

        Product::firstOrCreate(
            ['name' => 'API Boilerplate'],
            [
                'type' => 'template',
                'description' => 'Production-ready API: Sanctum auth, resources, versioning, rate limiting, tests.',
                'price_cents' => 2900,
                'pipeline_id' => null,
            ],
        );

        Product::firstOrCreate(
            ['name' => '5000 Credits Pack'],
            [
                'type' => 'credit-pack',
                'description' => '5,000 AI generation credits. Never expires.',
                'price_cents' => 900,
                'pipeline_id' => null,
                'credits' => 5000,
            ],
        );
    }
}
