# Large & Queued Imports

Big files should be imported in the background, and very big files should be read in windows so the
worker never loads the whole sheet into memory.

## Queue an import

`queue()` dispatches the import to the queue and returns immediately:

```php
use Anil\FileExport\Facades\FileImport;

FileImport::from('users.xlsx')->queue(new UserImport);
FileImport::from('users.xlsx', 's3')->queue(new UserImport);
```

- If the importable does **not** implement `ReadsChunked`, a single `ImportFile` job runs the whole
  import on the worker.
- If it **does** implement `ReadsChunked`, the importer computes the row count and dispatches one
  `ReadImportChunk` job per row window.

`queue()` throws `FileImportException::missingFile()` if no file was set.

## Chunked reading — `ReadsChunked`

```php
public function chunkSize(): int;
```

Reads the file in row windows of `chunkSize()`, each dispatched as a separate `ReadImportChunk` job.
Only takes effect through `queue()` — a synchronous `import()` reads the whole sheet:

```php
use Anil\FileExport\Import\Contracts\MapsToModel;
use Anil\FileExport\Import\Contracts\UsesHeadingRow;
use Anil\FileExport\Import\Contracts\BatchesInserts;
use Anil\FileExport\Import\Contracts\ReadsChunked;
use Illuminate\Database\Eloquent\Model;

class UserImport implements MapsToModel, UsesHeadingRow, BatchesInserts, ReadsChunked
{
    public function headingRow(): int { return 1; }
    public function batchSize(): int { return 1000; }
    public function chunkSize(): int { return 5000; }   // 5,000 rows per queued job

    public function model(array $row): Model|array|null
    {
        return new User(['name' => $row['name'], 'email' => $row['email']]);
    }
}

FileImport::from('big-users.xlsx')->queue(new UserImport);
```

Each chunk job uses a PhpSpreadsheet read filter to load **only** its row window (plus the heading
row), so memory stays bounded regardless of file size.

::: tip Always pair with `UsesHeadingRow`
Combine `ReadsChunked` with `UsesHeadingRow` so every chunk job re-reads the heading row and can key
its rows correctly — otherwise only the first chunk would have headings.
:::

## Remote files

When the file lives on a non-local disk (S3, GCS), the worker streams it to a temporary local file
before reading, then deletes the temp file afterward. This is automatic — just pass the disk:

```php
FileImport::from('imports/users.xlsx', 's3')->queue(new UserImport);
```

## Handling failures

Both queued jobs (`ImportFile` and `ReadImportChunk`) dispatch an `ImportFailed` event if they throw,
carrying the importable and the exception. Listen for it to alert or record:

```php
use Anil\FileExport\Events\ImportFailed;
use Illuminate\Support\Facades\Event;

Event::listen(ImportFailed::class, function (ImportFailed $e) {
    report($e->exception);
    // $e->importable is the importable that failed
});
```

For row-level validation failures (as opposed to job failures), use
[`SkipsOnFailure`](/import/validation#collect-failures-skipsonfailure).

## Import events

| Event | When |
| --- | --- |
| `ReadingImport` | Before an import begins reading. |
| `SheetRead` | After a worksheet has been read. |
| `ImportRead` | After the import finishes reading. |
| `ImportFailed` | When a queued import job throws. |

See [Events](/delivery/events) for full payloads.

## Choosing an import strategy

| File size | Strategy |
| --- | --- |
| Small (preview, ad-hoc) | `toArray()` / `toCollection()` |
| Medium | `import()` synchronously with `BatchesInserts` |
| Large | `queue()` with `BatchesInserts` |
| Very large | `queue()` with `ReadsChunked` + `BatchesInserts` + `UsesHeadingRow` |
