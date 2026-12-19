# Introduction

**Laravel File Export** is a powerful, fluent file **export and import** package for Laravel,
built directly on [PhpSpreadsheet](https://phpspreadsheet.readthedocs.io/) with its own in-house
engine — with no third-party Laravel-Excel wrapper in between.

Export anything from a 10-row collection to a **10M+ row database table** — to XLSX, CSV, TSV,
ODS, HTML, or PDF — and deliver it however you need: download it, store it on any disk, queue it
in the background, email it, or grab the raw bytes. Read spreadsheets back in with a rich,
interface-driven import layer that maps rows to models, validates, batches, and upserts.

## Highlights

- **Fluent, discoverable API** — build an export by chaining methods on one object; your IDE
  autocompletes every option.
- **Six formats** — `xlsx`, `csv`, `tsv`, `ods`, `html`, `pdf` (PDF via `mpdf`, `dompdf`, or `tcpdf`).
- **SOLID architecture** — every dependency is constructor-injected and swappable behind a contract.
- **PHPStan level max** — 0 errors, with Larastan.
- **Pest test suite** — fully covered, runs in parallel.
- **Scales** — chunked query reads, auto-splitting across sheets past the 1,048,576-row limit, and
  O(1)-memory CSV streaming for unbounded rows.

## How it is built

```
Your code  →  FileExporter (fluent API)  →  ExportEngine  →  PhpSpreadsheet / StreamingCsvWriter  →  file
```

The package owns the orchestration layer — buffering, temp files, events, delivery, queueing,
email — and delegates only the byte-level serialization of binary office formats to PhpSpreadsheet.
Delimited-text formats (CSV/TSV) bypass PhpSpreadsheet entirely and stream row-by-row through the
package's own writer.

::: tip Why not `maatwebsite/excel`?
`maatwebsite/excel` is itself a wrapper on top of PhpSpreadsheet. This package removes that middle
layer: fewer third-party dependencies, a fluent builder instead of marker interfaces, plus features
the wrapper doesn't ship out of the box — unbounded CSV streaming, automatic multi-sheet splitting,
built-in email delivery, and completion hooks. See the full [comparison](/comparison).
:::

## Requirements

| Requirement | Version |
| --- | --- |
| PHP | 8.2+ |
| Laravel | 11, 12, or 13 |
| PhpSpreadsheet | 1.30+ / 2.x / 3.x (installed automatically) |
| PDF driver | `mpdf/mpdf`, `dompdf/dompdf`, or `tecnickcom/tcpdf` (only for PDF export) |

## Three ways to use it

Every example in these docs works through any of the three entry points:

```php
// 1. Controller trait — the fastest path
use Anil\FileExport\Traits\CanExport;

// 2. Facade — convenient static access
use Anil\FileExport\Facades\FileExport;

// 3. Dependency injection — recommended for testability
use Anil\FileExport\Services\FileExporter;
```

Continue to [Installation](/guide/installation).
