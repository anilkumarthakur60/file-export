# Queueing

Any export or import can run in the background. This keeps slow renders and large files off the
request cycle.

## Queue an export

```php
$result = $exporter->fromQuery(fn () => User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])
    ->queue();
```

`queue()` dispatches a single `PerformExport` job and returns an `ExportResult` immediately with the
expected filename (its `url` is `null` because the file may not exist yet). The worker renders the
file, writes it to disk, and runs any [completion actions](/delivery/completion-hooks).

### Serializable sources only

The job must be serializable onto the queue, so:

- **`fromQuery()`** — pass a **factory closure** (`fn () => User::query()`), not a live builder. A live
  Eloquent builder holds a DB connection that can't serialize; `queue()` throws
  `FileExportException::queueRequiresSerializableQuery()`.
- **`fromArray()` / `fromCollection()`** — fine as-is.
- **`fromGenerator()` / `fromIterator()`** — **not** serializable; use them only for synchronous
  exports.

Mapping closures, style callbacks, and (for view sheets) the view closure are wrapped in a
`SerializableClosure` automatically.

## Queue targeting

Choose the connection and queue. Defaults come from the `queue` config section:

```php
$exporter->fromQuery(fn () => User::query())
    ->withHeaders(['Name'])
    ->withMapping(fn ($u) => [$u->name])
    ->onConnection('redis')
    ->onQueue('exports')
    ->queue();
```

| Method | Overrides config key |
| --- | --- |
| `onConnection(?string)` | `queue.connection` |
| `onQueue(?string)` | `queue.queue` |

Passing `null` falls back to your application's default connection/queue.

## Queue an import

```php
use Anil\FileExport\Facades\FileImport;

FileImport::from('users.xlsx')->queue(new UserImport);
```

Dispatches an `ImportFile` job — or one `ReadImportChunk` job per window when the importable
implements `ReadsChunked`. See [Large & Queued Imports](/import/large-imports).

## The jobs

| Job | Purpose |
| --- | --- |
| `PerformExport` | Render an export, store it, then run completion actions inline. |
| `ImportFile` | Run a full (non-chunked) import. |
| `ReadImportChunk` | Read and import one row window (one job per chunk). |

All implement `ShouldQueue` and carry only serializable state. See the
[Jobs reference](/reference/jobs) for constructor signatures.

## Testing queued work

```php
use Anil\FileExport\Jobs\PerformExport;
use Illuminate\Support\Facades\Queue;

Queue::fake();

$exporter->fromQuery(fn () => User::query())
    ->withHeaders(['Name'])
    ->withMapping(fn ($u) => [$u->name])
    ->queue();

Queue::assertPushed(PerformExport::class);
```

See [Testing](/advanced/testing) for more.
