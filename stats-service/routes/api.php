<?php

use App\Http\Controllers\StatsController;
use Illuminate\Support\Facades\Route;

/*
| API routes for the stats service. Mounted under the "/api" prefix.
|
|   GET /api/stats          -> aggregated ticket statistics (JSON)
|   GET /api/stats/export   -> export tickets as CSV (default) or JSON (?format=json)
*/
Route::prefix('stats')->group(function () {
    Route::get('/', [StatsController::class, 'index']);
    Route::get('/export', [StatsController::class, 'export']);
});
