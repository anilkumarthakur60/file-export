# Events Reference

All events live under `Anil\FileExport\Events` and use Laravel's `Dispatchable`. Listen with
`Event::listen()`, a listener class, or `#[AsListener]`.

## Export events

### `WritingExport`
Fired after the workbook is created, before any sheet is written.

```php
public function __construct(
    public readonly Spreadsheet $spreadsheet,
    public readonly ExportDocument $document,
) {}
```

### `WritingSheet`
Fired before a sheet's data is written.

```php
public function __construct(
    public readonly Worksheet $worksheet,
    public readonly ExportSheet $sheet,
) {}
```

### `SheetWritten`
Fired after a sheet's data and styling are written.

```php
public function __construct(
    public readonly Worksheet $worksheet,
    public readonly ExportSheet $sheet,
) {}
```

### `ExportWritten`
Fired after all sheets are written, just before the workbook is saved.

```php
public function __construct(
    public readonly Spreadsheet $spreadsheet,
    public readonly ExportDocument $document,
) {}
```

### `ExportCompleted`
Fired after an export finishes writing to disk — on both the synchronous `store()` path and the
queued path. Also uses `SerializesModels`.

```php
public function __construct(
    public readonly ExportResult $result,
) {}
```

## Import events

### `ReadingImport`
Fired before an import begins reading.

```php
public function __construct(
    public readonly object $importable,
) {}
```

### `SheetRead`
Fired after a worksheet has been read by an importable.

```php
public function __construct(
    public readonly object $importable,
    public readonly Worksheet $worksheet,
) {}
```

### `ImportRead`
Fired after an import finishes reading.

```php
public function __construct(
    public readonly object $importable,
) {}
```

### `ImportFailed`
Fired when a queued import job (`ImportFile` or `ReadImportChunk`) throws.

```php
public function __construct(
    public readonly object $importable,
    public readonly Throwable $exception,
) {}
```

## Payload types

- `Spreadsheet`, `Worksheet` — `PhpOffice\PhpSpreadsheet`.
- `ExportDocument` — `Anil\FileExport\Engine\ExportDocument`.
- `ExportSheet` — `Anil\FileExport\Engine\Contracts\ExportSheet`.
- `ExportResult` — `Anil\FileExport\DataTransferObjects\ExportResult`.

See [Events](/delivery/events) for lifecycle order and usage examples.
