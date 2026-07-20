<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Feature test for the stats service. Builds a throwaway SQLite database that
 * mirrors the main API schema, points the "tickets" connection at it, and
 * exercises the endpoints end-to-end.
 */
class StatsTest extends TestCase
{
    private string $dbPath;

    protected function setUp(): void
    {
        parent::setUp();

        $this->dbPath = tempnam(sys_get_temp_dir(), 'tickets_').'.sqlite';
        touch($this->dbPath);

        Config::set('database.connections.tickets', [
            'driver' => 'sqlite',
            'database' => $this->dbPath,
            'prefix' => '',
            'foreign_key_constraints' => true,
        ]);
        DB::purge('tickets');

        $db = DB::connection('tickets');
        $db->statement(
            'CREATE TABLE tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                subject TEXT, description TEXT, status TEXT, priority TEXT,
                requesterName TEXT, requesterEmail TEXT,
                createdAt INTEGER, updatedAt INTEGER
            )'
        );
        $db->statement(
            'CREATE TABLE ticket_responses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                message TEXT, authorName TEXT, isStaff INTEGER,
                createdAt INTEGER, ticketId INTEGER
            )'
        );

        $now = (int) round(microtime(true) * 1000);
        $db->table('tickets')->insert([
            ['subject' => 'Alpha', 'description' => 'x', 'status' => 'OPEN', 'priority' => 'HIGH', 'requesterName' => 'A', 'requesterEmail' => 'a@example.com', 'createdAt' => $now, 'updatedAt' => $now],
            ['subject' => 'Bravo', 'description' => 'x', 'status' => 'RESOLVED', 'priority' => 'LOW', 'requesterName' => 'B', 'requesterEmail' => 'b@example.com', 'createdAt' => $now, 'updatedAt' => $now],
            ['subject' => 'Charlie', 'description' => 'x', 'status' => 'IN_PROGRESS', 'priority' => 'MEDIUM', 'requesterName' => 'C', 'requesterEmail' => 'c@example.com', 'createdAt' => $now, 'updatedAt' => $now],
        ]);
        $db->table('ticket_responses')->insert([
            ['message' => 'hi', 'authorName' => 'Agent', 'isStaff' => 1, 'createdAt' => $now, 'ticketId' => 1],
        ]);
    }

    protected function tearDown(): void
    {
        DB::purge('tickets');
        @unlink($this->dbPath);
        parent::tearDown();
    }

    public function test_stats_endpoint_returns_aggregated_counts(): void
    {
        $this->getJson('/api/stats')
            ->assertOk()
            ->assertJsonPath('totals.tickets', 3)
            ->assertJsonPath('totals.responses', 1)
            ->assertJsonPath('totals.ticketsWithoutResponse', 2)
            ->assertJsonPath('byStatus.OPEN', 1)
            ->assertJsonPath('byStatus.IN_PROGRESS', 1)
            ->assertJsonPath('byStatus.RESOLVED', 1)
            ->assertJsonPath('byPriority.HIGH', 1)
            ->assertJsonPath('rates.resolvedPct', 33.3);
    }

    public function test_export_returns_csv_by_default(): void
    {
        $response = $this->get('/api/stats/export');

        $response->assertOk();
        $this->assertStringContainsString('text/csv', (string) $response->headers->get('Content-Type'));

        $content = $response->streamedContent();
        $this->assertStringContainsString('reference', $content);
        $this->assertStringContainsString('TKT-0001', $content);
    }

    public function test_export_returns_json_when_requested(): void
    {
        $this->getJson('/api/stats/export?format=json')
            ->assertOk()
            ->assertJsonPath('count', 3)
            ->assertJsonPath('tickets.0.reference', 'TKT-0001');
    }
}
