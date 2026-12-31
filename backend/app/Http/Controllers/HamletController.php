<?php

namespace App\Http\Controllers;

use App\Models\Hamlet;
use App\Models\VillageProfile;
use Illuminate\View\View;

class HamletController extends Controller
{
    public function index(): View
    {
        $profile = VillageProfile::first();
        $hamlets = Hamlet::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return view('hamlets.index', compact('profile', 'hamlets'));
    }
}
