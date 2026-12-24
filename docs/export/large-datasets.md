# Large Datasets (1M – 10M+ rows)

The package is built to scale. It streams query rows through a database cursor, splits oversized
spreadsheets across sheets, and streams delimited text with constant memory. This page covers the
three mechanisms and when each applies.

## The 1,048,576-row wall

XLSX and ODS are hard-capped at **1,048,576 rows per sheet**. PDF is impractical well before that.
CSV, TSV, and HTML have no inherent limit.

| Format | Per-sheet limit | Strategy for huge data |
| --- | --- | --- |
| XLSX / ODS | 1,048,576 | Auto-split across sheets |
| PDF | practical | Not suitable - use CSV |
| CSV / TSV | none | Streamed - the default choice |
| HTML | none | Streamed |

## Auto-split (XLSX / ODS)

When a single-sheet **query** export exceeds the configured threshold, the package transparently
splits it across multiple sheets (`Sheet1`, `Sheet2`, …) in one workbook - with serial numbers
continuing across sheets:

```php
$exporter->fromQuery(fn () => Order::query())
    ->withHeaders(['ID', 'Total'])
    ->withMapping(fn ($o) => [$o->id, $o->total])
    ->autoSplit(true, 1_000_000)   // optional per-export override of the config threshold
    ->store();
```

`autoSplit(?bool $enabled = true, ?int $rowsPerSheet = null)`:

- `autoSplit()` - enable with the config threshold.
- `autoSplit(true, 500_000)` - enable, 500k rows per sheet.
- `autoSplit(false)` - disable (a query over the limit then throws `rowLimitExceeded`).

Auto-split is **enabled by default** (`auto_split.enabled`). For split/large sheets, the package
automatically skips the expensive auto-column-sizing and full-range styling - governed by
`auto_split.disable_autosize` and `auto_split.disable_styling_on_large_sheets` - because they are
impractical at that scale. Use explicit [`withColumnWidths()`](/export/columns-and-sheets#column-widths)
if you need precise widths there.

::: warning
Auto-split applies only to a **single-sheet query export** in a format with a per-sheet row limit
(XLSX/ODS). It does not apply to collections, generators, multi-sheet workbooks, or PDF (which throws
`autoSplitUnsupported`).
:::

## Prefer CSV for 10M+ rows

For truly huge exports, CSV is the right tool - it streams in a single pass with **no row limit and
no splitting**, using O(1) memory:

```php
$exporter->fromQuery(fn () => Order::query())
    ->withHeaders(['ID', 'Total'])
    ->withMapping(fn ($o) => [$o->id, $o->total])
    ->format(ExportFormat::CSV)
    ->queue();                      // background it - see Queueing
```

The streaming CSV writer never materializes the full dataset: each row is written as the query cursor
yields it, then discarded.

## Row guard (`max_rows`)

`max_rows` (default 1,000,000) is a **safety guard** that caps a single physical sheet/file for
spreadsheet formats and throws `FileExportException::rowLimitExceeded()` if exceeded. Auto-split is
one way to continue beyond that limit is to enable auto-splitting. For CSV, set it to `null` to
remove the limit:

```php
->maxRows(2_000_000)   // raise the guard
->maxRows(null)        // no guard (e.g. for CSV)
```

The exception message suggests the three ways forward: raise `max_rows`, switch to CSV, or enable
auto-split.

::: tip `withLimit()` vs `maxRows()`
`withLimit(N)` intentionally **truncates** the export to N rows. `maxRows(N)` is a guard that
**throws** when the data exceeds N - it protects against accidentally dumping an entire table into a
format that can't hold it.
:::

## Chunk size

Query exports read in chunks (`chunk_size`, default 1000). Larger chunks mean fewer database
round-trips but more memory per batch. Tune per export:

```php
->withChunkSize(5000)
```

## Recommended recipe for the biggest exports

1. Source: `fromQuery(fn () => ...)` - a factory closure, streamed.
2. Format: `ExportFormat::CSV` - no limit, O(1) memory.
3. Delivery: `queue()` - don't block the request.
4. Notify: a [completion hook](/delivery/completion-hooks) or [email](/delivery/email) when it's done.

```php
$exporter->fromQuery(fn () => Event::query())
    ->withHeaders(['ID', 'Type', 'At'])
    ->withMapping(fn ($e) => [$e->id, $e->type, $e->created_at])
    ->format(ExportFormat::CSV)
    ->maxRows(null)
    ->notifyMail('ops@acme.test')
    ->queue();
```
