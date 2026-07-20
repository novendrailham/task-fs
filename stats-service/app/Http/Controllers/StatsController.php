<?php

namespace App\Http\Controllers;

use Illuminate\Database\Connection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

/**
 * Computes ticket statistics over the main API's SQLite database.
 *
 * This is the "second backend technology" deliverable: it demonstrates PHP /
 * Laravel while the main API is Node.js. It reads the shared tickets database
 * read-only and does not own the schema.
 */
class StatsController extends Controller
{
    /** Allowed values, mirrored from the main API so results are always complete. */
    private const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];
    private const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

    private const EXPORT_COLUMNS = [
        'id', 'reference', 'subject', 'status', 'priority',
        'requesterName', 'requesterEmail', 'responseCount', 'createdAt', 'updatedAt',
    ];

    /** GET /api/stats — aggregated statistics. */
    public function index(): JsonResponse
    {
        try {
            $db = $this->tickets();

            $total = $db->table('tickets')->count();
            $totalResponses = $db->table('ticket_responses')->count();
            $ticketsWithResponses = $db->table('ticket_responses')->distinct()->count('ticketId');

            $byStatus = $this->countBy($db, 'status', self::STATUSES);
            $byPriority = $this->countBy($db, 'priority', self::PRIORITIES);

            return response()->json([
                'generatedAt' => now()->toIso8601String(),
                'totals' => [
                    'tickets' => $total,
                    'responses' => $totalResponses,
                    'ticketsWithoutResponse' => max(0, $total - $ticketsWithResponses),
                ],
                'byStatus' => $byStatus,
                'byPriority' => $byPriority,
                'rates' => [
                    'resolvedPct' => $this->percentage($byStatus['RESOLVED'], $total),
                    'avgResponsesPerTicket' => $total > 0 ? round($totalResponses / $total, 2) : 0,
                ],
            ]);
        } catch (Throwable $e) {
            return $this->databaseUnavailable($e);
        }
    }

    /** GET /api/stats/export — export tickets as CSV (default) or JSON. */
    public function export(Request $request): JsonResponse|StreamedResponse
    {
        $format = strtolower((string) $request->query('format', 'csv'));

        try {
            $db = $this->tickets();

            $responseCounts = $db->table('ticket_responses')
                ->select('ticketId', DB::raw('COUNT(*) as total'))
                ->groupBy('ticketId')
                ->pluck('total', 'ticketId');

            $tickets = $db->table('tickets')->orderBy('id')->get()->map(fn ($t) => [
                'id' => (int) $t->id,
                'reference' => 'TKT-'.str_pad((string) $t->id, 4, '0', STR_PAD_LEFT),
                'subject' => $t->subject,
                'status' => $t->status,
                'priority' => $t->priority,
                'requesterName' => $t->requesterName,
                'requesterEmail' => $t->requesterEmail,
                'responseCount' => (int) ($responseCounts[$t->id] ?? 0),
                'createdAt' => $this->toIso($t->createdAt),
                'updatedAt' => $this->toIso($t->updatedAt),
            ])->all();
        } catch (Throwable $e) {
            return $this->databaseUnavailable($e);
        }

        if ($format === 'json') {
            return response()->json(['count' => count($tickets), 'tickets' => $tickets]);
        }

        return $this->streamCsv($tickets);
    }

    /** The read-only connection to the main API database. */
    private function tickets(): Connection
    {
        return DB::connection('tickets');
    }

    /** Count rows grouped by a column, guaranteeing every expected key is present. */
    private function countBy(Connection $db, string $column, array $keys): array
    {
        $counts = $db->table('tickets')
            ->select($column, DB::raw('COUNT(*) as total'))
            ->groupBy($column)
            ->pluck('total', $column);

        $result = [];
        foreach ($keys as $key) {
            $result[$key] = (int) ($counts[$key] ?? 0);
        }

        return $result;
    }

    private function percentage(int $part, int $total): float
    {
        return $total > 0 ? round(($part / $total) * 100, 1) : 0.0;
    }

    /** Prisma stores SQLite DateTime as epoch milliseconds; convert to ISO-8601. */
    private function toIso(mixed $millis): ?string
    {
        if ($millis === null || $millis === '') {
            return null;
        }

        return Carbon::createFromTimestampMs((int) $millis)->toIso8601String();
    }

    private function streamCsv(array $tickets): StreamedResponse
    {
        $callback = function () use ($tickets): void {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, self::EXPORT_COLUMNS);
            foreach ($tickets as $row) {
                fputcsv($handle, array_map(static fn ($col) => $row[$col], self::EXPORT_COLUMNS));
            }
            fclose($handle);
        };

        return response()->stream($callback, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="tickets-export.csv"',
        ]);
    }

    private function databaseUnavailable(Throwable $e): JsonResponse
    {
        return response()->json([
            'error' => [
                'code' => 'TICKETS_DB_UNAVAILABLE',
                'message' => 'Could not read the tickets database. Ensure the main API DB has been '
                    .'migrated and seeded, and that TICKETS_DB_PATH points to it.',
                'detail' => $e->getMessage(),
            ],
        ], 503);
    }
}
