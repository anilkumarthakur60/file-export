# Testing

The package tests use [Pest](https://pestphp.com/) and `orchestra/testbench`. In your app, use
Laravel's storage, queue, mail, notification, and event fakes to test exports without relying on
external services.

## Running the package's tests

```bash
composer test               # vendor/bin/pest
vendor/bin/pest --parallel  # runs in parallel
composer analyse            # Run PHPStan with Larastan
```

## Testing exports in your app

Exports render to a real disk, so assert against `Storage::fake()`:

```php
use Anil\FileExport\Services\FileExporter;
use Illuminate\Support\Facades\Storage;

it('exports users', function () {
    Storage::fake('local');

    app(FileExporter::class)
        ->fromQuery(User::query())
        ->withHeaders(['Name'])
        ->withMapping(fn ($u) => [$u->name])
        ->disk('local')
        ->store();

    Storage::disk('local')->assertExists('exports/users.xlsx');
});
```

Use `raw()` to assert on content without touching disk:

```php
$bytes = app(FileExporter::class)
    ->fromArray([[1, 'Ada']])
    ->withHeaders(['ID', 'Name'])
    ->withMapping(fn ($r) => $r)
    ->format(\Anil\FileExport\Enums\ExportFormat::CSV)
    ->raw();

expect($bytes)->toContain('Ada');
```

## Testing queued exports

Queued exports dispatch a `PerformExport` job - assert with `Queue::fake()`:

```php
use Anil\FileExport\Jobs\PerformExport;
use Illuminate\Support\Facades\Queue;

Queue::fake();

app(FileExporter::class)
    ->fromQuery(fn () => User::query())
    ->withHeaders(['Name'])
    ->withMapping(fn ($u) => [$u->name])
    ->queue();

Queue::assertPushed(PerformExport::class);
```

## Testing completion hooks

The completion handler uses the `Mail` and `Notification` facades deliberately, so the fakes work:

```php
use Anil\FileExport\Mail\ExportReadyMail;
use Illuminate\Support\Facades\Mail;

Mail::fake();

app(FileExporter::class)
    ->fromArray([[1]])->withHeaders(['ID'])->withMapping(fn ($r) => $r)
    ->notifyMail('boss@example.com')
    ->store();

Mail::assertSent(ExportReadyMail::class);
```

For the `ExportCompleted` event, use `Event::fake()` and `Event::assertDispatched()`.

## Mocking the engine

The rendering engine is fully swappable via the `ExportEngine` contract - mock it to test your
controller/service logic without rendering anything:

```php
use Anil\FileExport\Engine\Contracts\ExportEngine;

$engine = Mockery::mock(ExportEngine::class);
$engine->shouldReceive('store')->once()->andReturn(true);

$exporter = new FileExporter(
    $config,
    $filenameGenerator,
    $urlResolver,
    $engine,
    $completionHandler,
);
```

## Testing imports

```php
use Anil\FileExport\Services\FileImporter;

it('imports users', function () {
    // arrange a fixture file, then:
    app(FileImporter::class)
        ->from(base_path('tests/fixtures/users.xlsx'))
        ->import(new UserImport);

    expect(User::count())->toBe(3);
});
```

Queued imports dispatch `ImportFile` (or `ReadImportChunk` when chunked) - assert with `Queue::fake()`
exactly as with exports.
