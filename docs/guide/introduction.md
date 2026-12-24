# Introduction

**Laravel File Export** is a Laravel package for exporting and importing files. It uses
[PhpSpreadsheet](https://phpspreadsheet.readthedocs.io/) to render spreadsheet formats and has
its own writer for CSV and TSV.

Exports can be downloaded, saved to a Laravel disk, queued, emailed, or returned as raw bytes.
The import API reads spreadsheet data into arrays or collections, and can map rows to models,
validate them, and batch database writes.

## Highlights

- **Chainable API** - configure an export by calling methods on the exporter.
- **Six formats** - `xlsx`, `csv`, `tsv`, `ods`, `html`, `pdf` (PDF via `mpdf`, `dompdf`, or `tcpdf`).
- **Replaceable components** - the export engine, filename strategy, and URL resolver are bound to contracts.
- Query exports are chunked. CSV and TSV are written row by row, and large XLSX or ODS query exports can be split across sheets.

## How it is built

```
Your code  →  FileExporter (fluent API)  →  ExportEngine  →  PhpSpreadsheet / StreamingCsvWriter  →  file
```

The package handles export setup, temporary files, events, delivery, queueing, and email. It uses
PhpSpreadsheet to write XLSX, ODS, HTML, and PDF files. CSV and TSV use the package's own
row-by-row writer.

::: tip Why not `maatwebsite/excel`?
`maatwebsite/excel` also uses PhpSpreadsheet. This package takes a different approach, with a
chainable builder, CSV and TSV streaming, multi-sheet splitting, email delivery, and completion
hooks. See the [comparison](/comparison) for details.
:::

## Requirements

| Requirement | Version |
| --- | --- |
| PHP | 8.2+ |
| Laravel | 11, 12, or 13 |
| PhpSpreadsheet | 1.30+ / 2.x / 3.x (installed automatically) |
| PDF driver | `mpdf/mpdf`, `dompdf/dompdf`, or `tecnickcom/tcpdf` (only for PDF export) |

## Three ways to use it

You can use the package through a controller trait, a facade, or dependency injection:

```php
// 1. Controller trait
use Anil\FileExport\Traits\CanExport;

// 2. Facade - convenient static access
use Anil\FileExport\Facades\FileExport;

// 3. Dependency injection - recommended for testability
use Anil\FileExport\Services\FileExporter;
```

Continue to [Installation](/guide/installation).
