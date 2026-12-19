# Jobs

All jobs live under `Anil\FileExport\Jobs`, implement `ShouldQueue`, and use `Dispatchable`,
`InteractsWithQueue`, `Queueable`, and `SerializesModels`. Every constructor carries only
queue-serializable state.

## PerformExport

Renders an export, writes it to disk on the queue, then runs completion actions **inline** (no
follow-up job). Dispatched by `FileExporter::queue()`.

```php
public function __construct(
    public readonly ExportDocument $document,
    public readonly string $disk,
    public readonly string $path,
    public readonly string $filename,
    public readonly ExportFormat $format,
    public readonly bool $fireEvent,
    public readonly ?object $notifiable,
    public readonly ?Notification $notification,
    public readonly ?SerializableClosure $callback,
    public readonly array $mailRecipients,
    public readonly ?string $mailSubject = null,
    public readonly ?int $mailAttachThreshold = null,
    public readonly ?int $expiresInDays = null,
) {}
```

`handle(ExportEngine $engine, ExportCompletionHandler $handler, UrlResolver $urlResolver)`:

1. `$engine->store(...)` — throws `FileExportException::storageFailed()` on `false`.
2. Builds an `ExportResult` (URL from `$urlResolver->resolve()`).
3. Unwraps the `SerializableClosure` callback.
4. Delegates to `$handler->handle()` with a reconstructed `CompletionConfig`.

## ImportFile

Runs a full (non-chunked) import on the queue. Dispatched by `FileImporter::queue()` when the
importable does **not** implement `ReadsChunked`.

```php
public function __construct(
    public readonly object $importable,
    public readonly string $file,
    public readonly ?string $disk = null,
) {}
```

- `handle(FileImporter $importer)` → `$importer->from($file, $disk)->import($importable)`.
- `failed(Throwable $exception)` → dispatches `ImportFailed($importable, $exception)`.

## ReadImportChunk

Reads and imports one row window — one job per chunk. Dispatched by `FileImporter::queue()` when the
importable implements `ReadsChunked` (one job per window).

```php
public function __construct(
    public readonly object $importable,
    public readonly string $file,
    public readonly ?string $disk,
    public readonly int $startRow,
    public readonly int $endRow,
) {}
```

- `handle(SpreadsheetReader $reader, FilesystemManager $filesystem, ExportConfig $config)` — resolves
  a local path (downloading a remote file to a temp file when needed), calls
  `$reader->importChunk($importable, $path, $startRow, $endRow)`, and unlinks the temp file afterward.
- `failed(Throwable $exception)` → dispatches `ImportFailed($importable, $exception)`.

## Dispatch summary

| Trigger | Job(s) |
| --- | --- |
| `FileExporter::queue()` | one `PerformExport` |
| `FileImporter::queue()` (no `ReadsChunked`) | one `ImportFile` |
| `FileImporter::queue()` (with `ReadsChunked`) | one `ReadImportChunk` per row window |

## Testing

```php
use Anil\FileExport\Jobs\PerformExport;
use Illuminate\Support\Facades\Queue;

Queue::fake();
// ... ->queue();
Queue::assertPushed(PerformExport::class);
```

See [Queueing](/delivery/queueing) and [Testing](/advanced/testing).
