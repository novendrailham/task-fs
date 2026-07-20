<?php

use Illuminate\Support\Facades\Route;

// This service is API-only; the root returns a short description so the
// browser shows something useful instead of the default welcome page.
Route::get('/', function () {
    return response()->json([
        'service' => 'Support Ticket Stats Service (Laravel)',
        'endpoints' => [
            'GET /api/stats' => 'Aggregated ticket statistics',
            'GET /api/stats/export?format=csv|json' => 'Export tickets',
            'GET /up' => 'Health check',
        ],
    ]);
});
