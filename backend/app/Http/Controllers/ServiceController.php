<?php

namespace App\Http\Controllers;

use App\Models\Complaint;
use App\Models\Hamlet;
use App\Models\VillageProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ServiceController extends Controller
{
    public function index(): View
    {
        $profile = VillageProfile::first();
        $hamlets = Hamlet::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return view('services.index', compact('profile', 'hamlets'));
    }

    public function storeComplaint(Request $request): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'reporter_name' => ['required', 'string', 'max:120'],
            'hamlet_name' => ['required', 'string', 'max:120'],
            'category' => ['required', 'string', 'max:100'],
            'subject' => ['required', 'string', 'max:200'],
            'message' => ['required', 'string', 'max:5000'],
            'phone' => ['nullable', 'string', 'max:40'],
        ]);

        $ticketCode = 'PGK-' . date('Y') . '-' . random_int(1000, 9999);
        while (Complaint::where('ticket_code', $ticketCode)->exists()) {
            $ticketCode = 'PGK-' . date('Y') . '-' . random_int(1000, 9999);
        }

        $complaint = Complaint::create([
            ...$validated,
            'ticket_code' => $ticketCode,
            'status' => 'baru',
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'ticket_code' => $complaint->ticket_code,
                'message' => 'Pengaduan berhasil dikirim dan tercatat di sistem Pemerintah Desa.',
            ], 201);
        }

        return redirect()
            ->route('services.index')
            ->with('complaint_ticket', $complaint->ticket_code)
            ->with('complaint_name', $complaint->reporter_name);
    }
}
