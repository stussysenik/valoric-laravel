<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class MarketplaceController extends Controller
{
    public function index(Request $request): Response
    {
        $products = Product::whereHas('pipeline', fn ($q) => $q->where('status', 'published'))
            ->orWhereIn('type', ['template', 'credit-pack'])
            ->with('pipeline')
            ->get();

        return Inertia::render('Marketplace/Index', [
            'products' => $products->map(fn ($p) => [
                'id' => $p->id,
                'type' => $p->type->value,
                'name' => $p->name,
                'description' => $p->description,
                'price_cents' => $p->price_cents,
                'credits' => $p->credits,
                'pipeline' => $p->pipeline ? [
                    'name' => $p->pipeline->name,
                    'description' => $p->pipeline->description,
                    'free' => $p->pipeline->free,
                ] : null,
            ]),
        ]);
    }
}
