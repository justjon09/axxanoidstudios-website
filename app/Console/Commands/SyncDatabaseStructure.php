<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class SyncDatabaseStructure extends Command
{
    protected $signature = 'db:sync-schema {action : "snapshot" (local -> JSON) or "apply" (JSON -> target DB)}';
    protected $description = 'Captures local DB table/column/index structure to database/schema.json and idempotently applies missing structure to staging/production.';

    public function handle(): int
    {
        $action = $this->argument('action');
        $path = database_path('schema.json');

        if ($action === 'snapshot') {
            return $this->snapshot($path);
        }

        if ($action === 'apply') {
            return $this->apply($path);
        }

        $this->error('Invalid action. Use "snapshot" or "apply".');
        return self::FAILURE;
    }

    private function snapshot(string $path): int
    {
        $tables = Schema::getTables();
        $structure = [];

        foreach ($tables as $table) {
            $name = is_array($table) ? $table['name'] : $table->name;
            if ($name === 'migrations') {
                continue;
            }

            $structure[$name] = [
                'columns' => Schema::getColumns($name),
                'indexes' => Schema::getIndexes($name),
            ];
        }

        ksort($structure);
        file_put_contents($path, json_encode($structure, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        $this->info('Snapshot saved: ' . count($structure) . ' tables written to database/schema.json');
        return self::SUCCESS;
    }

    private function ensureAdminUser(): void
    {
        if (User::count() > 0) {
            return;
        }

        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (!$email || !$password) {
            $this->warn('No users found and ADMIN_EMAIL/ADMIN_PASSWORD not set in .env; skipping admin creation.');
            return;
        }

        User::create([
            'name' => env('ADMIN_NAME', 'axxadmin'),
            'email' => $email,
            'password' => Hash::make($password),
        ]);

        $this->line(" + Created initial admin user: {$email}");
    }

    private function apply(string $path): int
    {
        if (!file_exists($path)) {
            $this->warn('database/schema.json not found; skipping schema sync.');
            return self::SUCCESS;
        }

        $targetTables = json_decode(file_get_contents($path), true);
        if (!is_array($targetTables)) {
            $this->error('Invalid database/schema.json format.');
            return self::FAILURE;
        }

        $existingTableNames = array_map(
            fn ($t) => is_array($t) ? $t['name'] : $t->name,
            Schema::getTables()
        );

        foreach ($targetTables as $tableName => $spec) {
            if (!in_array($tableName, $existingTableNames, true)) {
                $this->createTable($tableName, $spec['columns'] ?? [], $spec['indexes'] ?? []);
                continue;
            }

            $this->syncExistingTable($tableName, $spec['columns'] ?? [], $spec['indexes'] ?? []);
        }

        $this->info('Database structure sync complete.');
        $this->ensureAdminUser();
        return self::SUCCESS;
    }

    private function assertSafeIdentifier(string $identifier): string
    {
        if (!preg_match('/^[a-zA-Z0-9_]+$/', $identifier)) {
            throw new \InvalidArgumentException("Unsafe SQL identifier rejected: {$identifier}");
        }
        return $identifier;
    }

    private function createTable(string $tableName, array $columns, array $indexes): void
    {
        $definitions = [];

        $tableName = $this->assertSafeIdentifier($tableName);

        foreach ($columns as $col) {
            $definitions[] = '  ' . $this->buildColumnSql($col);
        }

        foreach ($indexes as $idx) {
            $cols = implode(', ', array_map(fn ($c) => "`{$c}`", $idx['columns'] ?? []));
            if (!$cols) {
                continue;
            }
            $idxName = $this->assertSafeIdentifier($idx['name']);
            if (!empty($idx['primary'])) {
                $definitions[] = "  PRIMARY KEY ({$cols})";
            } elseif (!empty($idx['unique'])) {
                $definitions[] = "  UNIQUE KEY `{$idxName}` ({$cols})";
            } else {
                $definitions[] = "  KEY `{$idxName}` ({$cols})";
            }
        }

        $sql = "CREATE TABLE `{$tableName}` (\n"
            . implode(",\n", $definitions)
            . "\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

        DB::statement($sql);
        $this->line(" + Created table: {$tableName}");
    }

    private function syncExistingTable(string $tableName, array $targetColumns, array $targetIndexes): void
    {
        $tableName = $this->assertSafeIdentifier($tableName);

        $existingCols = array_map(
            fn ($c) => $c['name'],
            Schema::getColumns($tableName)
        );

        $previousCol = null;
        foreach ($targetColumns as $col) {
            $colName = $col['name'];
            if (!in_array($colName, $existingCols, true)) {
                $afterClause = $previousCol ? " AFTER `{$previousCol}`" : ' FIRST';
                $sql = "ALTER TABLE `{$tableName}` ADD COLUMN " . $this->buildColumnSql($col) . $afterClause;
                DB::statement($sql);
                $this->line(" + Added column: {$tableName}.{$colName}");
            }
            $previousCol = $colName;
        }

        $existingIdxNames = array_map(
            fn ($i) => $i['name'],
            Schema::getIndexes($tableName)
        );

        foreach ($targetIndexes as $idx) {
            if (!empty($idx['primary']) || in_array($idx['name'], $existingIdxNames, true)) {
                continue;
            }
            $cols = implode(', ', array_map(fn ($c) => "`{$c}`", $idx['columns'] ?? []));
            if (!$cols) {
                continue;
            }
            $type = !empty($idx['unique']) ? 'UNIQUE INDEX' : 'INDEX';
            $idxName = $this->assertSafeIdentifier($idx['name']);
            DB::statement("ALTER TABLE `{$tableName}` ADD {$type} `{$idxName}` ({$cols})");
            $this->line(" + Added index: {$tableName}.{$idxName}");
        }
    }

    private function buildColumnSql(array $col): string
    {
        $name = $this->assertSafeIdentifier($col['name']);
        $type = $col['type'];
        $nullable = !empty($col['nullable']) ? 'NULL' : 'NOT NULL';
        $autoInc = !empty($col['auto_increment']) ? ' AUTO_INCREMENT' : '';
        $defaultSql = $this->formatDefault($col['default'] ?? null, !empty($col['nullable']), !empty($col['auto_increment']));

        return "`{$name}` {$type} {$nullable}{$autoInc}{$defaultSql}";
    }

    private function formatDefault(mixed $default, bool $nullable, bool $autoIncrement): string
    {
        if ($autoIncrement) {
            return '';
        }
        if ($default === null) {
            return $nullable ? ' DEFAULT NULL' : '';
        }

        $upper = strtoupper(trim((string) $default));
        if (in_array($upper, ['CURRENT_TIMESTAMP', 'CURRENT_TIMESTAMP()'], true)) {
            return ' DEFAULT CURRENT_TIMESTAMP';
        }
        if ($upper === 'NULL') {
            return $nullable ? ' DEFAULT NULL' : '';
        }

        // Strip wrapping quotes if MariaDB/MySQL already quoted the default literal
        $raw = (string) $default;
        if (str_starts_with($raw, "'") && str_ends_with($raw, "'") && strlen($raw) >= 2) {
            $raw = substr($raw, 1, -1);
        }

        if (is_numeric($raw)) {
            return " DEFAULT {$raw}";
        }

        return ' DEFAULT ' . DB::getPdo()->quote($raw);
    }
}