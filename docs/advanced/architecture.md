# Architecture

The package is deliberately layered: a fluent API on top, engine-agnostic value objects in the
middle, and a swappable rendering engine at the bottom. Every dependency is constructor-injected
behind a contract.

## The pipeline

```
FileExporter (fluent API)
   │  builds
   ▼
SheetBuilder ──► ExportSheet[]   (QueryExport / CollectionExport / IterableSheet / ViewSheet)
   │  wrapped in
   ▼
ExportDocument (sheets + properties + doc options)
   │  rendered by
   ▼
ExportEngine ──► SpreadsheetEngine
                   ├─ StreamingCsvWriter   (CSV / TSV - O(1) memory)
                   └─ PhpSpreadsheet        (XLSX / ODS / HTML / PDF)
   │  delivered as
   ▼
store() ─► disk + UrlResolver     download() ─► BinaryFileResponse     raw() ─► bytes
                                  queue() ─► PerformExport job
```

## Directory map

```
src/
├── Builders/
│   └── SheetBuilder.php                   # Configures a single sheet (+ auto-split, max_rows)
├── Contracts/
│   ├── Exportable.php                     # User export definition contract
│   ├── FilenameGenerator.php              # Swappable filename strategy
│   └── UrlResolver.php                    # Swappable URL resolution
├── DataTransferObjects/
│   ├── CompletionConfig.php               # Completion options (event/notify/callback/email)
│   ├── CsvSettings.php                    # CSV/TSV writer settings (delimiter/BOM/…)
│   ├── ExportConfig.php                   # Full config as a typed readonly DTO (singleton)
│   ├── ExportResult.php                   # Result of store()/queue() (filename/url/format/…)
│   └── StyleConfig.php                    # Styling config readonly DTO
├── Engine/
│   ├── Contracts/
│   │   ├── ExportEngine.php               # Rendering-engine contract (store/download/raw)
│   │   ├── ExportSheet.php                # A renderable sheet (headings + streaming rows + style)
│   │   └── RendersHtml.php                # Marks a sheet rendered from HTML
│   ├── ExportDocument.php                 # Sheets + document properties (engine input)
│   ├── SheetStyler.php                    # Applies PhpSpreadsheet styling to a worksheet
│   ├── SpreadsheetEngine.php              # Default engine (PhpSpreadsheet + temp files)
│   └── StreamingCsvWriter.php             # O(1)-memory CSV/TSV streaming writer
├── Enums/
│   └── ExportFormat.php                   # XLSX, CSV, TSV, ODS, HTML, PDF (+ makeWriter/PDF driver)
├── Events/                                # WritingExport/Sheet, Sheet/ExportWritten, ExportCompleted,
│   └── …                                  # ReadingImport, SheetRead, ImportRead, ImportFailed
├── Exceptions/
│   ├── FileExportException.php            # Named constructors for each export error
│   └── FileImportException.php            # Named constructors for each import error
├── Exports/
│   ├── Concerns/HasSheetFormatting.php    # Shared sheet metadata (zero duplication)
│   ├── BaseQueryExport.php                # Shared streaming-query sheet (+ serialization)
│   ├── CollectionExport.php               # In-memory collection sheet
│   ├── IterableSheet.php                  # Array / generator / iterator sheet
│   ├── LargeQueryExport.php               # Query sheet without auto-sizing (split/large)
│   ├── QueryExport.php                    # Auto-sized query sheet
│   └── ViewSheet.php                      # Blade-view-rendered sheet
├── Facades/
│   ├── FileExport.php                     # @mixin FileExporter
│   └── FileImport.php                     # @mixin FileImporter
├── Import/
│   ├── Contracts/                         # ~21 import concern interfaces
│   ├── ChunkReadFilter.php                # Loads only a row window (chunked reads)
│   ├── Failure.php                        # A single validation failure
│   ├── HeadingFormatter.php               # Slugs heading labels into keys
│   ├── ImportRow.php                      # One read row (toArray/index/isEmpty)
│   ├── LocalFile.php                      # Resolves remote files to a local temp path
│   ├── ModelImporter.php                  # Persists mapped models (batch/upsert/dedupe)
│   ├── RowValidator.php                   # Validates rows against rules()
│   └── SpreadsheetReader.php              # Core read engine (drives all contracts)
├── Jobs/
│   ├── ImportFile.php                     # Queued full import
│   ├── PerformExport.php                  # Queued render + store + completion (one job)
│   └── ReadImportChunk.php                # Queued single-chunk import
├── Mail/
│   └── ExportReadyMail.php                # Attach-or-link email of the export
├── Providers/
│   └── FileExportServiceProvider.php      # Container bindings + views + publish tags
├── Services/
│   ├── ExportCompletionHandler.php        # Runs completion actions (sync + queued)
│   ├── FileExporter.php                   # Main fluent export API
│   ├── FileImporter.php                   # Main fluent import API
│   ├── TemporaryUrlResolver.php           # Try signed URL, fall back to public
│   └── TimestampedFilenameGenerator.php   # prefix-random_timestamp.ext
└── Traits/
    ├── CanExport.php                      # Controller export helpers
    └── CanImport.php                      # Controller import helpers

resources/views/emails/export-ready.blade.php   # Publishable, responsive email body
config/file-export.php                            # Publishable configuration
```

## Design principles

- **Dependency inversion everywhere.** `FileExporter` depends on `ExportConfig`, `FilenameGenerator`,
  `UrlResolver`, `ExportEngine`, and `ExportCompletionHandler` - all injected, all swappable. See
  [Swapping Implementations](/advanced/swapping-implementations).
- **Immutable value objects.** `ExportConfig`, `StyleConfig`, `CsvSettings`, `ExportResult`, and
  `CompletionConfig` are `readonly` DTOs - predictable and safe to pass around.
- **Laziness for scale.** `ExportSheet::rows()` is always a generator; query sources stream from an
  unbuffered cursor; CSV writes as it reads. Memory stays flat as row count grows.
- **Serialization for the queue.** Every `ExportSheet` implements `__serialize()`/`__unserialize()`,
  wrapping closures in `SerializableClosure` so exports can cross the queue boundary.
- **One completion path.** `ExportCompletionHandler` runs the same event/notify/callback/email logic
  for both sync and queued exports, so behavior never diverges.
- **Checks.** The project uses PHPStan with Larastan and has a Pest test suite that can run in parallel.

## Extension points

| Want to change… | Do this |
| --- | --- |
| Filenames | Bind `FilenameGenerator` |
| Download URLs | Bind `UrlResolver` |
| The whole renderer | Bind `ExportEngine` ([Custom Engine](/advanced/custom-engine)) |
| App-wide defaults | Rebind/extend the `ExportConfig` singleton |
| Reusable chains | `FileExporter::macro()` |
| React to lifecycle | [Events](/delivery/events) |
