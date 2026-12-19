# Multi-Sheet Workbooks

Build a workbook with several tabs, each with its own data source, headers, mapping, styling, and
options. Call `addSheet()` once per sheet - each closure receives a `SheetBuilder`.

```php
use Anil\FileExport\Builders\SheetBuilder;

$result = $exporter
    ->addSheet('Active Users', fn (SheetBuilder $sheet) => $sheet
        ->fromQuery(User::where('active', true))
        ->withHeaders(['Name', 'Email'])
        ->withMapping(fn (User $u) => [$u->name, $u->email])
    )
    ->addSheet('Inactive Users', fn (SheetBuilder $sheet) => $sheet
        ->fromQuery(User::where('active', false))
        ->withHeaders(['Name', 'Email', 'Deactivated At'])
        ->withMapping(fn (User $u) => [$u->name, $u->email, $u->deactivated_at])
    )
    ->withProperties(['title' => 'User Report'])
    ->filename('user-report')
    ->store();
```

## What each sheet can configure

Inside an `addSheet()` closure, the `SheetBuilder` exposes the same configuration as a single-sheet
export:

- **Sources** - `fromQuery()`, `fromCollection()`, `fromArray()`, `fromIterator()`,
  `fromGenerator()`, `fromView()`, `fromExportable()`.
- **Columns** - `withHeaders()`, `withMapping()`, `withSerialNumber()`, `withLimit()`,
  `withChunkSize()`, `withColumnFormats()`, `withColumnWidths()`.
- **Styling** - `withStyling()`, `styleUsing()`, `startCell()`, `strictNulls()`, `bindValuesUsing()`.
- **Extras** - `withCharts()`, `withImages()`, `withCsvSettings()`, `withTitle()`.

The sheet tab title is the first argument to `addSheet()` (or `withTitle()` inside the closure).

::: tip
Document-level options - `withProperties()`, `filename()`, `disk()`, `format()`,
`defaultStyleUsing()`, `background()` - are set on the **exporter**, not per sheet, because they
apply to the whole workbook.
:::

## Titles are sanitized

Worksheet titles are constrained by the spreadsheet format: max 31 characters, and the characters
`\ / ? * : [ ]` are not allowed. The engine sanitizes titles automatically (replacing illegal
characters with spaces and truncating), so you can pass any human-readable string. An empty result
falls back to `Sheet1`, `Sheet2`, …

## Notes & limits

- **Multi-sheet applies to workbook formats** - XLSX and ODS. CSV/TSV are single-sheet by nature
  (only the first sheet is written). HTML and PDF render the first sheet.
- **No auto-split in multi-sheet mode.** [Auto-split](/export/large-datasets) is for a single oversized
  query export. In an explicit multi-sheet workbook you control the sheets yourself; a sheet that
  exceeds `max_rows` throws `FileExportException::rowLimitExceeded()`.
- **Empty workbook throws.** Calling a terminal method with no sheets added throws
  `FileExportException::emptySheets()`.

## Queueing a multi-sheet export

Every sheet must have a serializable source. Use factory closures for query sheets:

```php
$exporter
    ->addSheet('Orders', fn (SheetBuilder $s) => $s
        ->fromQuery(fn () => Order::query())          // closure, not a live builder
        ->withHeaders(['ID', 'Total'])
        ->withMapping(fn ($o) => [$o->id, $o->total])
    )
    ->queue();
```
