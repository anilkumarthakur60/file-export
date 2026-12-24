# Custom Engine

The rendering backend is abstracted behind the `ExportEngine` contract. The default implementation,
`SpreadsheetEngine`, renders through PhpSpreadsheet (and the package's own streaming CSV writer). You
can replace it wholesale - to use a different rendering library, add caching/metrics, or stub it out
in tests.

## The contract

```php
namespace Anil\FileExport\Engine\Contracts;

use Anil\FileExport\Engine\ExportDocument;
use Anil\FileExport\Enums\ExportFormat;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

interface ExportEngine
{
    public function store(ExportDocument $document, string $disk, string $path, ExportFormat $format): bool;

    public function download(ExportDocument $document, string $filename, ExportFormat $format): BinaryFileResponse;

    public function raw(ExportDocument $document, ExportFormat $format): string;
}
```

The three methods correspond to the three [output modes](/export/output-modes). Each receives an
`ExportDocument` - the fully-built, engine-agnostic representation of the export.

## What an `ExportDocument` gives you

`ExportDocument` is the single input the engine renders:

| Property | Type | Meaning |
| --- | --- | --- |
| `sheets` | `ExportSheet[]` | Sheets to render, in order. |
| `properties` | `array<string, string>` | Document metadata. |
| `defaultStyleCallback` | `?Closure` | Applied to the workbook default style. |
| `background` | `string\|array\|null` | Default cell background. |
| `precalculateFormulas` | `bool` | Pre-calculate formulas before saving. |

`firstSheet()` returns the first sheet (used by single-sheet formats like CSV); it throws
`emptySheets()` if there are none.

Each `ExportSheet` exposes `title()`, `headings()`, a lazy `rows()` generator, `styling()`,
`columnFormats()`, `columnWidths()`, `autoSize()`, `csvSettings()`, `startCellCoordinate()`, and the
chart/drawing/value-binder hooks. Keep `rows()` consumption lazy so large exports stay
memory-bounded.

## Bind your implementation

```php
use Anil\FileExport\Engine\Contracts\ExportEngine;

class MyEngine implements ExportEngine
{
    public function store(ExportDocument $document, string $disk, string $path, ExportFormat $format): bool
    {
        // render $document → write to Storage::disk($disk)->put($path, ...)
        return true;
    }

    public function download(ExportDocument $document, string $filename, ExportFormat $format): BinaryFileResponse
    {
        // render to a temp file → return new BinaryFileResponse(...)
    }

    public function raw(ExportDocument $document, ExportFormat $format): string
    {
        // render → return bytes
    }
}

// In a service provider:
$this->app->bind(ExportEngine::class, MyEngine::class);
```

## The default engine's approach

`SpreadsheetEngine` is worth studying as a reference:

- **Render to a temp file first, then deliver.** All three output modes render to a temp file, then
  copy to a disk (`store`), stream it (`download`), or read the bytes (`raw`). The temp file is always
  cleaned up in a `finally` block.
- **Two rendering paths.** CSV/TSV go to the `StreamingCsvWriter` (O(1) memory, unbounded rows).
  Everything else builds a PhpSpreadsheet `Spreadsheet` and uses the format's writer.
- **Events around the build.** It dispatches `WritingExport`, `WritingSheet`, `SheetWritten`, and
  `ExportWritten` so listeners can observe/mutate the workbook.
- **Styling via `SheetStyler`.** Header formatting, freeze panes, auto-filter, column formats/widths.

## When to write your own

- Rendering with a different library (e.g. a native streaming XLSX writer).
- Adding cross-cutting concerns: metrics, tracing, per-tenant temp storage.
- Test doubles - though for tests you usually just mock the interface (see [Testing](/advanced/testing)).
