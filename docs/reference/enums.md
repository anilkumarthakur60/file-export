# Enums

## ExportFormat

`Anil\FileExport\Enums\ExportFormat: string` — the supported export formats.

### Cases

| Case | Value |
| --- | --- |
| `ExportFormat::XLSX` | `xlsx` |
| `ExportFormat::CSV` | `csv` |
| `ExportFormat::TSV` | `tsv` |
| `ExportFormat::ODS` | `ods` |
| `ExportFormat::HTML` | `html` |
| `ExportFormat::PDF` | `pdf` |

### Methods

| Method | Returns | Description |
| --- | --- | --- |
| `extension()` | `string` | File extension (the enum's backing value). |
| `hasRowLimit()` | `bool` | `true` for XLSX, ODS, PDF (per-sheet cap ~1,048,576); `false` for CSV, TSV, HTML. |
| `isDelimitedText()` | `bool` | `true` for CSV and TSV. |
| `usesStreamingWriter()` | `bool` | Whether the package's own streaming writer handles it (alias of `isDelimitedText()`). |
| `mimeType()` | `string` | MIME type (see table below). |
| `makeWriter(Spreadsheet $spreadsheet)` | `IWriter` | Create the PhpSpreadsheet writer. Throws `FileExportException::streamingFormatHasNoWriter()` for CSV/TSV. |

### MIME types

| Format | MIME type |
| --- | --- |
| XLSX | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| CSV | `text/csv` |
| TSV | `text/tab-separated-values` |
| ODS | `application/vnd.oasis.opendocument.spreadsheet` |
| HTML | `text/html` |
| PDF | `application/pdf` |

### PDF driver resolution

`makeWriter()` for PDF resolves the first installed driver in this order:

1. `mpdf/mpdf`
2. `dompdf/dompdf`
3. `tecnickcom/tcpdf`

If none is installed, it throws `FileExportException::pdfDriverMissing()`.

### Usage

```php
use Anil\FileExport\Enums\ExportFormat;

$exporter->format(ExportFormat::CSV);

// From a string (e.g. request input):
$format = ExportFormat::from($request->string('format'));      // throws on invalid
$format = ExportFormat::tryFrom($request->string('format'));   // null on invalid
```

`ExportFormat` is the enum type accepted by `FileExporter::format()`, `FilenameGenerator::generate()`,
and returned by `ExportConfig::defaultFormat`.
