# Output Modes

Once a sheet is described, deliver it one of four ways. Each is a terminal method that ends the chain.

| Method | Returns | Use for |
| --- | --- | --- |
| `store()` | `ExportResult` | Save to a disk, get a URL back |
| `download()` | `BinaryFileResponse` | Stream straight to the browser |
| `queue()` | `ExportResult` | Render in the background |
| `raw()` | `string` | Raw bytes for email/API/piping |

## Store to disk

Writes the file to the configured (or overridden) disk and returns an `ExportResult`:

```php
$result = $exporter->fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])
    ->store();

$result->filename;     // "users_2024-01-15_143022.xlsx"
$result->url;          // download URL (signed for cloud disks)
$result->path;         // "exports/users_2024-01-15_143022.xlsx"
$result->disk;         // "public"
$result->format;       // "xlsx"
$result->mimeType;     // "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
$result->toResponse(); // Illuminate\Http\JsonResponse
$result->toArray();    // ['success' => true, 'filename' => ..., 'url' => ..., ...]
```

`toArray()` keys: `success`, `filename`, `url`, `path`, `disk`, `format`, `mime_type`.

Throws `FileExportException::storageFailed()` if the write fails.

## Direct download

Streams the file as a browser attachment (`Symfony\Component\HttpFoundation\BinaryFileResponse`). The
temp file is deleted automatically after the response is sent:

```php
return $exporter->fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])
    ->download();
```

## Queue for background processing

Dispatches a `PerformExport` job and returns immediately with the expected filename. The file is
written by your queue worker:

```php
$result = $exporter->fromQuery(fn () => User::query())   // note: factory closure
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])
    ->queue();

$result->filename;  // known immediately
$result->url;       // null - the file may not exist yet
```

Mapping callbacks are serialized automatically. To be notified when a queued export finishes, use
[Completion Hooks](/delivery/completion-hooks).

::: warning
`queue()` requires a serializable source - pass a **factory closure** to `fromQuery()`, or use
`fromArray()`/`fromCollection()`. A live query builder or generator throws
`FileExportException::queueRequiresSerializableQuery()`.
:::

## Raw binary content

Returns the file bytes as a string without touching disk - ideal for email attachments, API
responses, or piping elsewhere:

```php
$binary = $exporter->fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])
    ->raw();
```

## Choosing a mode

- **Small file, user waiting** → `download()`.
- **Need a persisted file + shareable URL** → `store()`.
- **Large file or slow query** → `queue()` + a [completion hook](/delivery/completion-hooks).
- **Bytes for another system** → `raw()`.
