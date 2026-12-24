# Formats

Six output formats, one API. Set the format with the `ExportFormat` enum:

```php
use Anil\FileExport\Enums\ExportFormat;

->format(ExportFormat::XLSX)   // Excel (default)
->format(ExportFormat::CSV)    // CSV          - no row limit, best for huge exports
->format(ExportFormat::TSV)    // Tab-separated - no row limit
->format(ExportFormat::ODS)    // OpenDocument
->format(ExportFormat::HTML)   // HTML table   - no row limit
->format(ExportFormat::PDF)    // PDF (requires a PDF driver)
```

## Format matrix

| Format | Extension | Row limit | Writer | MIME type |
| --- | --- | --- | --- | --- |
| `XLSX` | `.xlsx` | 1,048,576 / sheet | PhpSpreadsheet | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| `CSV` | `.csv` | **none** (streamed) | Package streaming writer | `text/csv` |
| `TSV` | `.tsv` | **none** (streamed) | Package streaming writer | `text/tab-separated-values` |
| `ODS` | `.ods` | 1,048,576 / sheet | PhpSpreadsheet | `application/vnd.oasis.opendocument.spreadsheet` |
| `HTML` | `.html` | **none** | PhpSpreadsheet | `text/html` |
| `PDF` | `.pdf` | practical limit | PhpSpreadsheet + driver | `application/pdf` |

::: tip Two rendering paths
CSV and TSV are written by the package's own **O(1)-memory streaming writer** - they never build an
in-memory workbook, so they scale to unbounded row counts. Every other format is rendered through a
PhpSpreadsheet writer.
:::

## XLSX

The default. Fully styled - header formatting, frozen header, auto-filter, column formats/widths,
charts, and images all apply. Capped at 1,048,576 rows per sheet; beyond that the package
[auto-splits](/export/large-datasets) across sheets.

## CSV / TSV

Delimited-text formats with **no row limit**, streamed row-by-row. Ideal for the largest exports.
Styling, charts, and column widths do not apply (plain text). Control the output with `CsvSettings`:

```php
use Anil\FileExport\DataTransferObjects\CsvSettings;

$exporter->fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])
    ->format(ExportFormat::CSV)
    ->withCsvSettings(new CsvSettings(
        delimiter: ';',
        useBom: true,
    ))
    ->store();
```

### CsvSettings options

| Property | Default | Description |
| --- | --- | --- |
| `delimiter` | `,` | Field separator. Use `;` for many European Excel locales. |
| `enclosure` | `"` | Quote character; escaped by doubling. |
| `lineEnding` | `\n` | Line-ending sequence. |
| `useBom` | `false` | Prepend a UTF-8 BOM so Excel opens accented characters correctly. |
| `includeSeparatorLine` | `false` | Emit a leading `sep=<delim>` hint line for Excel. |
| `excelCompatibility` | `false` | Reserved for Excel-compatibility mode. |
| `outputEncoding` | `''` | Convert output to this encoding; empty leaves UTF-8. |

Defaults come from the `csv` config section. TSV always uses a tab delimiter regardless of
`delimiter`. These settings are ignored by non-delimited formats.

::: tip UTF-8 in Excel
The BOM (`useBom: true`) is the usual fix for spreadsheet apps that otherwise garble accented
characters. A `;` delimiter is what Excel expects in many locales.
:::

## ODS

OpenDocument Spreadsheet - the LibreOffice/OpenOffice native format. Behaves like XLSX (styling,
row limit, auto-split all apply).

## HTML

Renders an HTML `<table>` document. No row limit. Useful for previews or embedding. See
[Data Sources → From a Blade view](/export/data-sources#from-a-blade-view) to drive the layout from
your own Blade markup instead.

## PDF

Requires a PDF driver. Install one of:

```bash
composer require mpdf/mpdf        # preferred
composer require dompdf/dompdf    # alternative
composer require tecnickcom/tcpdf # alternative
```

The package resolves the available driver automatically in that order. Without any driver, exporting
to PDF throws `FileExportException::pdfDriverMissing()`.

```php
$exporter->fromQuery(Invoice::query())
    ->withHeaders(['No.', 'Total'])
    ->withMapping(fn ($i) => [$i->number, $i->total])
    ->format(ExportFormat::PDF)
    ->download();
```

::: warning
PDF is impractical for very large datasets. Auto-split is **not** supported for PDF
(`FileExportException::autoSplitUnsupported()`); use XLSX/ODS or CSV for large exports.
:::

## Default format

The `default_format` config key (default `xlsx`) sets the format when you don't call `format()`.
Override it globally in config or per-export at runtime.
