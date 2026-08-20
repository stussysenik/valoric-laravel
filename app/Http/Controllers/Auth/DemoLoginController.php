<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

final class DemoLoginController extends Controller
{
    public function __invoke(): RedirectResponse
    {
        $user = User::firstOrCreate(
            ['email' => 'demo@valoric.dev'],
            [
                'name' => 'Demo User',
                'github_id' => 'demo_12345',
                'avatar_url' => 'https://avatars.githubusercontent.com/u/1?v=4',
                'plan' => 'pro',
                'credits_remaining' => 847,
            ],
        );

        Auth::login($user, true);

        return redirect()->route('dashboard');
    }
}
