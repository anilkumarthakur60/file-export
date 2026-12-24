# Exceptions

Both exception classes are `final` and extend `RuntimeException`, with named static constructors so
each failure has a clear, greppable origin.

## FileExportException

`Anil\FileExport\Exceptions\FileExportException`

| Factory | Thrown when |
| --- | --- |
| `missingDataSource()` | No data source set - call `fromQuery()`/`fromCollection()`/… before exporting. |
| `missingHeaders()` | No headers set - call `withHeaders()` before exporting. |
| `missingMapping()` | No row mapping set - call `withMapping()` before exporting. |
| `storageFailed(string $filename)` | The file could not be written to disk. |
| `emptySheets()` | A multi-sheet export was triggered with no sheets - call `addSheet()` at least once. |
| `rowLimitExceeded(int $count, int $max)` | Row count exceeds the configured `max_rows`. Suggests raising the guard, using CSV, or enabling auto-split. |
| `queueRequiresSerializableQuery()` | `queue()` was given a live Eloquent builder - pass a factory closure `fn () => User::query()` instead. |
| `pdfDriverMissing()` | PDF requested but no driver installed (`mpdf`/`dompdf`/`tcpdf`). |
| `streamingFormatHasNoWriter(string $format)` | A PhpSpreadsheet writer was requested for a CSV/TSV format (those stream instead). |
| `autoSplitUnsupported(string $format)` | Auto-split requested for a format without multi-sheet support (e.g. PDF) - use XLSX/ODS or CSV. |

### Handling

```php
use Anil\FileExport\Exceptions\FileExportException;

try {
    $exporter->fromQuery(Order::query())
        ->withHeaders(['ID'])
        ->withMapping(fn ($o) => [$o->id])
        ->store();
} catch (FileExportException $e) {
    report($e);
    return back()->withErrors($e->getMessage());
}
```

## FileImportException

`Anil\FileExport\Exceptions\FileImportException`

| Factory | Thrown when |
| --- | --- |
| `missingFile()` | No import file provided - call `from()` before reading/importing. |
| `unreadableFile(string $path)` | The import file could not be read (missing, or unreadable on the disk). |

## Common causes at a glance

- **`queueRequiresSerializableQuery`** - the single most common queue pitfall. Use
  `fromQuery(fn () => ...)`.
- **`rowLimitExceeded`** - a spreadsheet export hit `max_rows`. Enable
  [auto-split](/export/large-datasets) or switch to CSV.
- **`pdfDriverMissing`** - `composer require mpdf/mpdf`.
- **`missingHeaders` / `missingMapping` / `missingDataSource`** - an incomplete builder chain.
