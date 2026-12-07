<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

/**
 * Load one named production function without running the HTTP entry point.
 * The source is read from the local checkout. Only the named declaration is loaded.
 */
function loadUnitFunction(string $file, string $name): void
{
    $source = file_get_contents($file);
    if ($source === false) {
        throw new RuntimeException('Cannot read ' . basename($file));
    }

    $tokens = token_get_all($source, TOKEN_PARSE);
    foreach ($tokens as $index => $token) {
        if (!is_array($token) || $token[0] !== T_FUNCTION) {
            continue;
        }

        $next = $index + 1;
        while (is_array($tokens[$next]) && $tokens[$next][0] === T_WHITESPACE) {
            $next++;
        }
        if (!is_array($tokens[$next]) || $tokens[$next][0] !== T_STRING || $tokens[$next][1] !== $name) {
            continue;
        }

        $declaration = '';
        $depth = 0;
        for ($position = $index; $position < count($tokens); $position++) {
            $part = $tokens[$position];
            $declaration .= is_array($part) ? $part[1] : $part;
            if ($part === '{' || (is_array($part) && in_array($part[0], [T_CURLY_OPEN, T_DOLLAR_OPEN_CURLY_BRACES], true))) {
                $depth++;
            }
            if ($part === '}' && --$depth === 0) {
                eval($declaration);
                return;
            }
        }
    }
    throw new RuntimeException('Production function not found: ' . $name);
}

function expectSame(mixed $expected, mixed $actual): void
{
    if ($actual !== $expected) {
        throw new RuntimeException(sprintf('Expected %s; got %s.', var_export($expected, true), var_export($actual, true)));
    }
}

/** PDO test double that never calls PDO's connection constructor. */
final class CheckoutFixturePdo extends PDO
{
    public function __construct(private array $queries)
    {
    }

    public function prepare(string $query, array $options = []): PDOStatement|false
    {
        $fixture = array_shift($this->queries);
        if ($fixture === null || !str_contains($query, $fixture['needle'])) {
            throw new RuntimeException('Unexpected checkout query.');
        }
        return new CheckoutFixtureStatement($fixture['params'], $fixture['rows']);
    }

    public function expectDrained(): void
    {
        expectSame([], $this->queries);
    }
}

final class CheckoutFixtureStatement extends PDOStatement
{
    private bool $executed = false;

    public function __construct(private array $params, private array $rows)
    {
    }

    public function execute(?array $params = null): bool
    {
        expectSame($this->params, $params);
        $this->executed = true;
        return true;
    }

    public function fetch(
        int $mode = PDO::FETCH_DEFAULT,
        int $cursorOrientation = PDO::FETCH_ORI_NEXT,
        int $cursorOffset = 0
    ): mixed {
        return $this->fetchAll()[0] ?? false;
    }

    public function fetchAll(int $mode = PDO::FETCH_DEFAULT, mixed ...$args): array
    {
        expectSame(true, $this->executed);
        return $this->rows;
    }
}

function checkoutFixture(array $roomTotals, array $serviceLines, int $nights): CheckoutFixturePdo
{
    $roomRows = [];
    foreach ($roomTotals as $index => [$unitPrice, $lineTotal]) {
        $roomRows[] = [
            'room_number' => (string) (201 + $index),
            'room_type' => 'Standard',
            'unit_price' => $unitPrice,
            'line_total' => $lineTotal,
            'stay_status' => 'Đang lưu trú',
            'checked_out_at' => null,
        ];
    }

    return new CheckoutFixturePdo([
        ['needle' => 'DATEDIFF(b.check_out_date, b.check_in_date)', 'params' => [41], 'rows' => [['nights' => $nights]]],
        ['needle' => 'br.price_per_night * CAST(? AS UNSIGNED)', 'params' => [$nights, 41], 'rows' => $roomRows],
        ['needle' => 'FROM invoices WHERE booking_id', 'params' => [41], 'rows' => []],
        [
            'needle' => 'SUM(sri.quantity * sri.unit_price)',
            'params' => [41, strtoupper(bin2hex('Hoàn tất'))],
            'rows' => $serviceLines,
        ],
    ]);
}

try {
    $api = dirname(__DIR__) . '/backend/api/';
    loadUnitFunction($api . 'bookings.php', 'validBookingDates');
    loadUnitFunction($api . 'stays.php', 'hotelHex');
    loadUnitFunction($api . 'stays.php', 'checkoutDetails');

    // Isolate the actual inline online-booking predicate, without a booking POST or database.
    $bookingSource = file_get_contents($api . 'bookings.php');
    if (!preg_match('/if\s*\(\s*(\$count\s*>\s*\$capacity\s*\*\s*\$qty)\s*\)/', $bookingSource, $capacityMatch)) {
        throw new RuntimeException('Online booking capacity predicate not found.');
    }
    $exceedsCapacity = eval('return static fn(int $count, int $capacity, int $qty): bool => ' . $capacityMatch[1] . ';');
} catch (Throwable $error) {
    fwrite(STDERR, 'SETUP FAIL: ' . $error->getMessage() . PHP_EOL);
    exit(1);
}

$cases = [];
foreach ([
    ['AUTH-01', 'correct password', 'HotelUP-Fixture-42', true],
    ['AUTH-02', 'incorrect password', 'hotelup-fixture-42', false],
    ['AUTH-03', 'empty password', '', false],
] as $case) {
    $cases[$case[0] . ' ' . $case[1]] = static function () use ($case): void {
        // Arrange
        [, , $candidate, $expected] = $case;
        $hash = password_hash('HotelUP-Fixture-42', PASSWORD_BCRYPT, ['cost' => 4]);

        // Act
        $verified = password_verify($candidate, $hash);

        // Assert
        expectSame($expected, $verified);
    };
}
$cases['AUTH-04 malformed hash'] = static function (): void {
    // Arrange
    $candidate = 'HotelUP-Fixture-42';
    $hash = 'not-a-valid-password-hash';

    // Act
    $verified = password_verify($candidate, $hash);

    // Assert
    expectSame(false, $verified);
};

foreach ([
    ['DATE-01', 'one night', '2026-12-06', '2026-12-07', true],
    ['DATE-02', 'zero nights', '2026-12-06', '2026-12-06', false],
    ['DATE-03', 'reversed dates', '2026-12-06', '2026-12-05', false],
    ['DATE-04', 'minimum accepted year', '1000-01-01', '1000-01-02', true],
    ['DATE-05', 'one day below minimum', '0999-12-31', '1000-01-01', false],
    ['DATE-06', 'leap day accepted', '2028-02-29', '2028-03-01', true],
    ['DATE-07', 'non-leap day rejected', '2027-02-29', '2027-03-01', false],
    ['DATE-08', 'noncanonical date rejected', '2026-2-01', '2026-02-02', false],
    ['DATE-09', 'missing departure rejected', '2026-12-06', null, false],
    ['DATE-10', 'year rollover', '2026-12-31', '2027-01-01', true],
] as $case) {
    $cases[$case[0] . ' ' . $case[1]] = static function () use ($case): void {
        // Arrange
        [, , $checkIn, $checkOut, $expected] = $case;

        // Act
        $valid = validBookingDates($checkIn, $checkOut);

        // Assert
        expectSame($expected, $valid);
    };
}

foreach ([
    ['CAP-01', 'one below single-room capacity', 1, 2, 1, false],
    ['CAP-02', 'exact single-room capacity', 2, 2, 1, false],
    ['CAP-03', 'one above single-room capacity', 3, 2, 1, true],
    ['CAP-04', 'exact capacity of two rooms', 6, 3, 2, false],
    ['CAP-05', 'one above capacity of two rooms', 7, 3, 2, true],
    ['CAP-06', 'four guests in a Family room', 4, 4, 1, false],
] as $case) {
    $cases[$case[0] . ' ' . $case[1]] = static function () use ($case, $exceedsCapacity): void {
        // Arrange
        [, , $guests, $capacity, $quantity, $expected] = $case;

        // Act
        $exceeds = $exceedsCapacity($guests, $capacity, $quantity);

        // Assert
        expectSame($expected, $exceeds);
    };
}

foreach ([
    ['TOTAL-01', 'room only', 2, [['850000.00', '1700000.00']], [], '1700000.00'],
    ['TOTAL-02', 'room and completed laundry', 2, [['850000.00', '1700000.00']], [
        ['item_type' => 'Dịch vụ', 'description' => 'Giặt ủi', 'quantity' => '2', 'unit_price' => '80000.00', 'line_total' => '160000.00'],
    ], '1860000.00'],
    ['TOTAL-03', 'two rooms with an exact cent carry', 1, [['100.25', '100.25'], ['200.65', '200.65']], [
        ['item_type' => 'Dịch vụ', 'description' => 'Phí mẫu', 'quantity' => '1', 'unit_price' => '0.10', 'line_total' => '0.10'],
    ], '301.00'],
    ['TOTAL-04', 'free completed service', 1, [['850000.00', '850000.00']], [
        ['item_type' => 'Dịch vụ', 'description' => 'Dọn phòng', 'quantity' => '1', 'unit_price' => '0.00', 'line_total' => '0.00'],
    ], '850000.00'],
] as $case) {
    $cases[$case[0] . ' ' . $case[1]] = static function () use ($case): void {
        // Arrange
        [, , $nights, $roomTotals, $serviceLines, $expected] = $case;
        $pdo = checkoutFixture($roomTotals, $serviceLines, $nights);

        // Act
        $summary = checkoutDetails($pdo, 41);

        // Assert
        $pdo->expectDrained();
        expectSame($expected, $summary['total_amount']);
        expectSame(count($roomTotals) + count($serviceLines), count($summary['items']));
    };
}

echo 'HotelUP | Unit Test (Arrange - Act - Assert)' . PHP_EOL;
echo 'CLI only | local fixtures | no database connection' . PHP_EOL . PHP_EOL;

$passed = 0;
foreach ($cases as $label => $test) {
    try {
        $test();
        $passed++;
        echo '[PASS] ' . $label . PHP_EOL;
    } catch (Throwable $error) {
        echo '[FAIL] ' . $label . ' | ' . $error->getMessage() . PHP_EOL;
    }
}

$failed = count($cases) - $passed;
echo PHP_EOL;
printf("Total: %d | PASS: %d | FAIL: %d | Pass rate: %.0f%%%s", count($cases), $passed, $failed, 100 * $passed / count($cases), PHP_EOL);
exit($failed === 0 ? 0 : 1);
